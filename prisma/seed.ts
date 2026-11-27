import { prisma } from '../lib/prisma';
import { buildSeedData } from './seed-data';

async function main() {
  const { brands, collections, products, affiliates } = buildSeedData();

  const brandIdBySlug = new Map<string, string>();
  for (const brand of brands) {
    const row = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name, accentColor: brand.accentColor, logoUrl: brand.logoUrl },
      create: {
        slug: brand.slug,
        name: brand.name,
        accentColor: brand.accentColor,
        logoUrl: brand.logoUrl,
      },
    });
    brandIdBySlug.set(brand.slug, row.id);
  }

  const collectionIdBySlug = new Map<string, string>();
  for (const collection of collections) {
    const row = await prisma.collection.upsert({
      where: { slug: collection.slug },
      update: { name: collection.name, brandId: brandIdBySlug.get(collection.brandSlug)! },
      create: {
        slug: collection.slug,
        name: collection.name,
        brandId: brandIdBySlug.get(collection.brandSlug)!,
      },
    });
    collectionIdBySlug.set(collection.slug, row.id);
  }

  for (const product of products) {
    const productRow = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        brandId: brandIdBySlug.get(product.brandSlug)!,
        availabilityType: product.availabilityType,
        leadTimeDays: product.leadTimeDays,
        status: 'ACTIVE',
        heightCm: product.heightCm,
        widthCm: product.widthCm,
        openingDiameterCm: product.openingDiameterCm,
        material: product.material,
        finish: product.finish,
        drainageHole: product.drainageHole,
        indoorOutdoor: product.indoorOutdoor,
        careInstructions: product.careInstructions,
      },
      create: {
        slug: product.slug,
        name: product.name,
        brandId: brandIdBySlug.get(product.brandSlug)!,
        availabilityType: product.availabilityType,
        leadTimeDays: product.leadTimeDays,
        status: 'ACTIVE',
        heightCm: product.heightCm,
        widthCm: product.widthCm,
        openingDiameterCm: product.openingDiameterCm,
        material: product.material,
        finish: product.finish,
        drainageHole: product.drainageHole,
        indoorOutdoor: product.indoorOutdoor,
        careInstructions: product.careInstructions,
      },
    });

    for (const collectionSlug of product.collectionSlugs) {
      await prisma.productCollection.upsert({
        where: {
          productId_collectionId: {
            productId: productRow.id,
            collectionId: collectionIdBySlug.get(collectionSlug)!,
          },
        },
        update: {},
        create: {
          productId: productRow.id,
          collectionId: collectionIdBySlug.get(collectionSlug)!,
        },
      });
    }

    await prisma.productImage.deleteMany({ where: { productId: productRow.id } });
    for (const [index, image] of product.images.entries()) {
      await prisma.productImage.create({
        data: { productId: productRow.id, url: image.url, altText: image.altText, sortOrder: index },
      });
    }

    for (const variant of product.variants) {
      // Upsert, not delete-then-recreate: once an order references a
      // variant (order_items.variant_id is ON DELETE RESTRICT), deleting it
      // during a re-seed would fail.
      await prisma.productVariant.upsert({
        where: { productId_name: { productId: productRow.id, name: variant.name } },
        update: { stock: variant.stock, priceCentavos: variant.priceCentavos },
        create: {
          productId: productRow.id,
          name: variant.name,
          stock: variant.stock,
          priceCentavos: variant.priceCentavos,
        },
      });
    }
  }

  await prisma.setting.upsert({
    where: { key: 'default_lead_time_days' },
    update: { value: '7' },
    create: { key: 'default_lead_time_days', value: '7' },
  });

  for (const affiliate of affiliates) {
    await prisma.affiliate.upsert({
      where: { code: affiliate.code },
      update: { discountPercent: affiliate.discountPercent, active: affiliate.active },
      create: {
        code: affiliate.code,
        discountPercent: affiliate.discountPercent,
        active: affiliate.active,
      },
    });
  }

  console.log(
    `Seeded ${brands.length} brands, ${collections.length} collections, ${products.length} products, ${affiliates.length} affiliates.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
