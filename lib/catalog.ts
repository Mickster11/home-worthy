import { Prisma } from '@prisma/client';
import { prisma } from './prisma';

export type ShopQueryParams = {
  collectionSlug?: string;
  availability?: 'available_now' | 'made_to_order';
  sort?: 'featured' | 'newest' | 'price_asc' | 'price_desc';
  search?: string;
};

export type ProductSummary = {
  slug: string;
  name: string;
  availabilityType: 'AVAILABLE_NOW' | 'MADE_TO_ORDER';
  leadTimeDays: number | null;
  images: { url: string; altText: string }[];
  variants: { stock: number; priceCentavos: number }[];
};

export type CollectionSummary = {
  slug: string;
  name: string;
  heroImageUrl: string | null;
};

export type BrandSummary = {
  slug: string;
  name: string;
  accentColor: string;
  logoUrl: string | null;
};

export type ProductDetail = ProductSummary & {
  description: string | null;
  heightCm: number | null;
  widthCm: number | null;
  openingDiameterCm: number | null;
  material: string | null;
  finish: string | null;
  drainageHole: boolean | null;
  indoorOutdoor: 'INDOOR' | 'OUTDOOR' | 'BOTH' | null;
  careInstructions: string | null;
  variants: { stock: number; priceCentavos: number }[];
  brand: { slug: string; name: string };
  collections: { slug: string; name: string }[];
};

const PRODUCT_SUMMARY_SELECT = {
  slug: true,
  name: true,
  availabilityType: true,
  leadTimeDays: true,
  images: { select: { url: true, altText: true }, orderBy: { sortOrder: 'asc' as const } },
  variants: { select: { stock: true, priceCentavos: true } },
} satisfies Prisma.ProductSelect;

/** Pure: builds the Prisma query args for /shop and /collections/[slug]. No DB access. */
export function buildShopQueryArgs(params: ShopQueryParams): Prisma.ProductFindManyArgs {
  const where: Prisma.ProductWhereInput = {
    status: 'ACTIVE',
    deletedAt: null,
  };

  if (params.collectionSlug) {
    where.collections = { some: { collection: { slug: params.collectionSlug } } };
  }

  if (params.availability) {
    where.availabilityType = params.availability === 'available_now' ? 'AVAILABLE_NOW' : 'MADE_TO_ORDER';
  }

  if (params.search) {
    where.name = { contains: params.search, mode: 'insensitive' };
  }

  // Ruling: Prisma's relation-aggregate `orderBy` only supports `_count` for
  // to-many relations, not `_min`/`_max` of a field within them, so price
  // sorting can't happen in the query itself. Every sort orders by
  // createdAt desc at the DB level; listProducts re-sorts by price
  // in-memory afterward for 'price_asc'/'price_desc'.
  const orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };

  return { where, orderBy, select: PRODUCT_SUMMARY_SELECT };
}

function minPriceCentavos(product: ProductSummary): number {
  return Math.min(...product.variants.map((v) => v.priceCentavos));
}

export async function listProducts(params: ShopQueryParams): Promise<ProductSummary[]> {
  const products = (await prisma.product.findMany(
    buildShopQueryArgs(params),
  )) as unknown as ProductSummary[];

  if (params.sort === 'price_asc') {
    return [...products].sort((a, b) => minPriceCentavos(a) - minPriceCentavos(b));
  }
  if (params.sort === 'price_desc') {
    return [...products].sort((a, b) => minPriceCentavos(b) - minPriceCentavos(a));
  }
  return products;
}

export async function getFeaturedProducts(limit: number): Promise<ProductSummary[]> {
  return prisma.product.findMany({
    where: { status: 'ACTIVE', deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: PRODUCT_SUMMARY_SELECT,
  }) as unknown as Promise<ProductSummary[]>;
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const product = await prisma.product.findUnique({
    where: { slug, status: 'ACTIVE', deletedAt: null },
    select: {
      ...PRODUCT_SUMMARY_SELECT,
      description: true,
      heightCm: true,
      widthCm: true,
      openingDiameterCm: true,
      material: true,
      finish: true,
      drainageHole: true,
      indoorOutdoor: true,
      careInstructions: true,
      brand: { select: { slug: true, name: true } },
      collections: { select: { collection: { select: { slug: true, name: true } } } },
    },
  });

  if (!product) return null;

  const { heightCm, widthCm, openingDiameterCm, collections, ...rest } = product;
  return {
    ...rest,
    heightCm: heightCm ? Number(heightCm) : null,
    widthCm: widthCm ? Number(widthCm) : null,
    openingDiameterCm: openingDiameterCm ? Number(openingDiameterCm) : null,
    collections: collections.map((c) => c.collection),
  } as ProductDetail;
}

export async function getCollections(): Promise<CollectionSummary[]> {
  return prisma.collection.findMany({
    orderBy: { sortOrder: 'asc' },
    select: { slug: true, name: true, heroImageUrl: true },
  });
}

export async function getBrandBySlug(slug: string): Promise<BrandSummary | null> {
  return prisma.brand.findUnique({
    where: { slug },
    select: { slug: true, name: true, accentColor: true, logoUrl: true },
  });
}

const FALLBACK_DEFAULT_LEAD_TIME_DAYS = 7;

export async function getDefaultLeadTimeDays(): Promise<number> {
  const setting = await prisma.setting.findUnique({ where: { key: 'default_lead_time_days' } });
  const parsed = setting ? Number(setting.value) : NaN;
  return Number.isFinite(parsed) ? parsed : FALLBACK_DEFAULT_LEAD_TIME_DAYS;
}
