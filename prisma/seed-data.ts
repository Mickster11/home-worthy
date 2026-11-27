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
  heightCm: number;
  widthCm: number;
  openingDiameterCm: number;
  material: string;
  finish: string;
  drainageHole: boolean;
  indoorOutdoor: 'INDOOR' | 'OUTDOOR' | 'BOTH';
  careInstructions: string;
};

type AffiliateSeed = {
  code: string;
  discountPercent: number;
  active: boolean;
};

type SeedData = {
  brands: BrandSeed[];
  collections: CollectionSeed[];
  products: ProductSeed[];
  affiliates: AffiliateSeed[];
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
      heightCm: 38,
      widthCm: 22,
      openingDiameterCm: 18,
      material: 'Stoneware',
      finish: 'Fluted, matte glaze',
      drainageHole: true,
      indoorOutdoor: 'BOTH',
      careInstructions: 'Wipe with a damp cloth. Bring indoors during heavy rain if kept outdoors.',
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
      heightCm: 28,
      widthCm: 30,
      openingDiameterCm: 26,
      material: 'Stoneware',
      finish: 'Ribbed, raw clay',
      drainageHole: true,
      indoorOutdoor: 'OUTDOOR',
      careInstructions: 'Rinse with water as needed. Frost can crack unglazed clay; bring in during cold snaps.',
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
      heightCm: 16,
      widthCm: 12,
      openingDiameterCm: 6,
      material: 'Terracotta',
      finish: 'Raw, unglazed',
      drainageHole: false,
      indoorOutdoor: 'INDOOR',
      careInstructions: 'Dust with a dry cloth. Not watertight — use as a dry catch-all, not for live plants.',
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
      heightCm: 24,
      widthCm: 24,
      openingDiameterCm: 20,
      material: 'Stoneware',
      finish: 'Woven texture, satin glaze',
      drainageHole: true,
      indoorOutdoor: 'BOTH',
      careInstructions: 'Wipe with a damp cloth. Use a saucer indoors to protect surfaces.',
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
      heightCm: 34,
      widthCm: 14,
      openingDiameterCm: 8,
      material: 'Stoneware',
      finish: 'Charcoal reactive glaze',
      drainageHole: false,
      indoorOutdoor: 'INDOOR',
      careInstructions: 'Dry display only — not food-safe. Wipe with a dry or barely damp cloth.',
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
      heightCm: 20,
      widthCm: 26,
      openingDiameterCm: 22,
      material: 'Terracotta',
      finish: 'Natural, unglazed',
      drainageHole: true,
      indoorOutdoor: 'BOTH',
      careInstructions: 'Rinse with water as needed. Porous terracotta wicks moisture — water plants a little more often.',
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
      heightCm: 40,
      widthCm: 10,
      openingDiameterCm: 5,
      material: 'Stoneware',
      finish: 'Satin glaze',
      drainageHole: false,
      indoorOutdoor: 'INDOOR',
      careInstructions: 'Dry display or cut flowers only. Wipe with a damp cloth.',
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
      heightCm: 26,
      widthCm: 16,
      openingDiameterCm: 7,
      material: 'Terracotta',
      finish: 'Hand-burnished',
      drainageHole: false,
      indoorOutdoor: 'INDOOR',
      careInstructions: 'Dry display or cut flowers in a glass liner. Wipe with a dry cloth to keep the burnished sheen.',
    },
  ];

  const affiliates: AffiliateSeed[] = [{ code: 'WELCOME5', discountPercent: 5, active: true }];

  return { brands, collections, products, affiliates };
}
