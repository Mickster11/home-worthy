type BrandSeed = {
  slug: string;
  name: string;
  accentColor: string;
  logoUrl: string | null;
};

type CollectionSeed = {
  slug: string;
  name: string;
  brandSlug: string;
};

type ProductSeed = {
  slug: string;
  name: string;
  brandSlug: string;
  collectionSlugs: string[];
  availabilityType: 'AVAILABLE_NOW' | 'MADE_TO_ORDER';
  leadTimeDays: number | null;
  images: { url: string; altText: string }[];
  variants: { name: string; stock: number; priceCentavos: number }[];
};

type SeedData = {
  brands: BrandSeed[];
  collections: CollectionSeed[];
  products: ProductSeed[];
};

/**
 * The Phase 1 seed catalog. No Urns: the business doesn't carry them.
 * Every product image is a placeholder descriptor (never a fetched image —
 * see Section 15.1 of the spec), rendered as a labelled block by the UI.
 */
export function buildSeedData(): SeedData {
  const brands: BrandSeed[] = [
    { slug: 'home-worthy', name: 'Home Worthy', accentColor: '#9A7B4F', logoUrl: '/brand/home-worthy-logo.svg' },
    { slug: 'casa-casera', name: 'Casa Casera by Home Worthy', accentColor: '#2E4A1F', logoUrl: null },
  ];

  const collections: CollectionSeed[] = [
    { slug: 'pots', name: 'Pots', brandSlug: 'casa-casera' },
    { slug: 'planters', name: 'Planters', brandSlug: 'casa-casera' },
    { slug: 'jars', name: 'Jars', brandSlug: 'casa-casera' },
    { slug: 'vases', name: 'Vases', brandSlug: 'casa-casera' },
  ];

  const placeholderImage = (name: string) => [{ url: '', altText: name }];

  const products: ProductSeed[] = [
    {
      slug: 'fluted-stoneware-pot-tall',
      name: 'Fluted Stoneware Pot, Tall',
      brandSlug: 'casa-casera',
      collectionSlugs: ['pots'],
      availabilityType: 'AVAILABLE_NOW',
      leadTimeDays: null,
      images: placeholderImage('Fluted Stoneware Pot, Tall'),
      variants: [{ name: 'Default', stock: 12, priceCentavos: 245000 }],
    },
    {
      slug: 'ribbed-stoneware-planter',
      name: 'Ribbed Stoneware Planter',
      brandSlug: 'casa-casera',
      collectionSlugs: ['planters'],
      availabilityType: 'MADE_TO_ORDER',
      leadTimeDays: null,
      images: placeholderImage('Ribbed Stoneware Planter'),
      variants: [{ name: 'Default', stock: 0, priceCentavos: 185000 }],
    },
    {
      slug: 'raw-finish-jar-small',
      name: 'Raw-Finish Jar, Small',
      brandSlug: 'casa-casera',
      collectionSlugs: ['jars'],
      availabilityType: 'AVAILABLE_NOW',
      leadTimeDays: null,
      images: placeholderImage('Raw-Finish Jar, Small'),
      variants: [{ name: 'Default', stock: 1, priceCentavos: 98000 }],
    },
    {
      slug: 'woven-texture-pot-medium',
      name: 'Woven-Texture Pot, Medium',
      brandSlug: 'casa-casera',
      collectionSlugs: ['pots'],
      availabilityType: 'AVAILABLE_NOW',
      leadTimeDays: null,
      images: placeholderImage('Woven-Texture Pot, Medium'),
      variants: [{ name: 'Default', stock: 8, priceCentavos: 120000 }],
    },
    {
      slug: 'charcoal-glaze-vase',
      name: 'Charcoal Glaze Vase',
      brandSlug: 'casa-casera',
      collectionSlugs: ['vases'],
      availabilityType: 'MADE_TO_ORDER',
      leadTimeDays: 14,
      images: placeholderImage('Charcoal Glaze Vase'),
      variants: [{ name: 'Default', stock: 0, priceCentavos: 165000 }],
    },
    {
      slug: 'classic-bulb-planter',
      name: 'Classic Bulb Planter',
      brandSlug: 'casa-casera',
      collectionSlugs: ['planters'],
      availabilityType: 'AVAILABLE_NOW',
      leadTimeDays: null,
      images: placeholderImage('Classic Bulb Planter'),
      variants: [{ name: 'Default', stock: 15, priceCentavos: 110000 }],
    },
    {
      slug: 'narrow-hallway-vase',
      name: 'Narrow Hallway Vase',
      brandSlug: 'casa-casera',
      collectionSlugs: ['vases'],
      availabilityType: 'AVAILABLE_NOW',
      leadTimeDays: null,
      images: placeholderImage('Narrow Hallway Vase'),
      variants: [{ name: 'Default', stock: 0, priceCentavos: 89000 }],
    },
    {
      slug: 'burnished-clay-vase',
      name: 'Burnished Clay Vase',
      brandSlug: 'casa-casera',
      collectionSlugs: ['vases'],
      availabilityType: 'AVAILABLE_NOW',
      leadTimeDays: null,
      images: placeholderImage('Burnished Clay Vase'),
      variants: [{ name: 'Default', stock: 6, priceCentavos: 135000 }],
    },
  ];

  return { brands, collections, products };
}
