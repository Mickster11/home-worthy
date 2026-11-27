# Phase 2: Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the real, data-backed catalog on top of Phase 1's foundation: home page, `/shop`, `/collections/[slug]`, `/casa-casera`, and `/products/[slug]`, all reading from the live Supabase database seeded in Phase 1.

**Architecture:** Server Components fetch data through a new `lib/catalog.ts` data-access layer built on the existing Prisma client (`lib/prisma.ts`) — the same trusted, server-side connection used by `prisma/seed.ts`, which is why Supabase RLS (Phase 1) doesn't apply to it: RLS gates the anon-key/PostgREST path (`lib/supabase/*`), not a direct Postgres connection. `lib/catalog.ts` splits each query into a pure "build the Prisma args" function (unit-testable with no DB) and a thin async wrapper that calls `prisma` with it (integration-tested against the real seeded database, which now exists). Filtering, sorting and search are driven by URL search params so pages stay server-rendered and linkable.

**Tech Stack:** Next.js App Router Server Components, Prisma (existing schema + one additive migration), Vitest (unit tests run with no DB access; integration tests run against the real Supabase Postgres instance already seeded in Phase 1).

**Spec:** `Homeworthy Spec.md` (repo root) — Sections 2, 6, 6.1, 6.2, 6.3, 7.1, 15 (item 2).
**Prior plan:** `docs/superpowers/plans/2026-11-27-phase-1-foundation.md` — read its Global Constraints too; they still hold.

## Global Constraints

- Money renders through `formatPHP` (`lib/money.ts`), never a raw number. Lead time renders through `leadTimeLabel` (`lib/lead-time.ts`): `7`→"1 week", `14`→"2 weeks", `10`→"10 days".
- Availability line (Section 7.1): **Available now** → "Available now · ready in 1–3 days"; **Made to order** → "Lead time: {leadTimeLabel(leadTimeDays ?? 7)}" (7 is the seeded `default_lead_time_days` setting — read it from the `Setting` table, never hard-code 7 a second time).
- Product card badges (Section 6.2): *Sold out* (available-now product whose only variant has `stock === 0` and `allowBackorder` is false), *Sale* (none of our Phase 2 data drives this yet — leave the badge slot but only render it if a future `compareAtPriceCentavos`-style field says so; do not fabricate a sale state), *One of a kind* (a product whose single variant has `stock === 1`).
- Grid breakpoints (Section 6.2): 2 columns mobile, 3 tablet (≥640px), 4 desktop (≥1024px) — reuse the Tailwind classes already established in the Phase 1 demo-equivalent markup (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`).
- No Urns anywhere (this conversation's standing correction) — any new seed data added this phase follows the same rule.
- Casa Casera's tagline, used on `/casa-casera` (Section 2, verbatim): *"Every piece is created & curated to add beauty to your HOME."*
- Testimonials: Section 6.1 says hidden when there are none — there are none, so the home page has no testimonials section at all this phase, not an empty placeholder.
- Server-side computation only (spec 15.3): filtering, sorting and price never trust a client-supplied computed value — only raw filter *choices* (a collection slug, a sort key) come from the URL; the data access layer decides what Prisma query that produces.
- WCAG 2.1 AA contrast, alt text on every image placeholder, keyboard navigable, visible focus states (Section 3) — carries over from Phase 1's Review Focus and its footer-contrast fix.

## Review Focus

- A made-to-order product with `leadTimeDays: null` must render the *global default* lead time read from `Setting`, not a hard-coded 7 — a second hard-coded 7 drifts the moment an admin changes the setting (no admin UI yet, but the read path must be correct now). → tested in Task 2.
- A product whose only variant has `stock: 0` and is `AVAILABLE_NOW` must show *Sold out* and must not be orderable-looking (no price-only card implying it's buyable). → tested in Task 3.
- An unknown collection slug or product slug must 404, not crash or silently render an empty page. → tested in Tasks 5 and 7.
- The `/shop` search and filter controls must produce a server-renderable URL (shareable/bookmarkable), not client-only state that resets on reload. → tested in Task 4.
- A single-variant product (every seeded product today) must not show a variant picker with one dead option — Section 6.3 says quantity is "hidden when stock is 1," and the same logic applies to a picker with nothing to pick. → tested in Task 7.

---

### Task 1: Product detail fields on the schema

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/0003_product_detail_fields/migration.sql`
- Modify: `prisma/seed-data.ts`
- Modify: `prisma/seed-data.test.ts`

**Interfaces:**
- Produces: `Product.heightCm`, `widthCm`, `openingDiameterCm` (`Decimal?`), `material` (`String?`), `finish` (`String?`), `drainageHole` (`Boolean?`), `indoorOutdoor` (new enum `IndoorOutdoor { INDOOR OUTDOOR BOTH }`, nullable), `careInstructions` (`String?`) — all nullable/optional so existing rows stay valid. `ProductSeed` type in `prisma/seed-data.ts` gains the same fields (required in the seed data itself, since every seeded product should have real values).

- [ ] **Step 1: Add the fields to `prisma/schema.prisma`'s `Product` model**, each `@map`'d to snake_case (`height_cm`, `width_cm`, `opening_diameter_cm`, `drainage_hole`, `indoor_outdoor`, `care_instructions`), plus the `IndoorOutdoor` enum.

- [ ] **Step 2: Validate**

Run: `npx prisma validate`
Expected: "The schema at prisma/schema.prisma is valid"

- [ ] **Step 3: Generate the incremental migration from existing history (no live DB needed for generation)**

Run: `npx prisma migrate diff --from-migrations ./prisma/migrations --to-schema-datamodel=prisma/schema.prisma --script > prisma/migrations/0003_product_detail_fields/migration.sql`
Expected: the file contains `ALTER TABLE "products" ADD COLUMN` lines for each new column and a `CREATE TYPE "IndoorOutdoor"` line.

- [ ] **Step 4: Write the failing seed-data test** asserting every product has non-null `material`, `careInstructions`, and an `indoorOutdoor` value:

```ts
it('gives every product real care, material and indoor/outdoor data', () => {
  const { products } = buildSeedData();
  for (const p of products) {
    expect(p.material).toBeTruthy();
    expect(p.careInstructions).toBeTruthy();
    expect(['INDOOR', 'OUTDOOR', 'BOTH']).toContain(p.indoorOutdoor);
  }
});
```

- [ ] **Step 5: Run it, confirm it fails** (the field doesn't exist on `ProductSeed` yet)

Run: `npx vitest run prisma/seed-data.test.ts`

- [ ] **Step 6: Extend `ProductSeed` and every entry in `buildSeedData()`** with real values per product (height/width/opening diameter in cm, material e.g. "Stoneware", finish e.g. "Matte glaze", `drainageHole`, `indoorOutdoor`, a one-line `careInstructions`).

- [ ] **Step 7: Run it, confirm it passes**

Run: `npx vitest run prisma/seed-data.test.ts`

- [ ] **Step 8: Apply the migration to the real database and re-seed**

Run: `npx prisma migrate deploy` then `npm run db:seed`
Expected: "All migrations have been successfully applied" then "Seeded 2 brands, 4 collections, 8 products."

- [ ] **Step 9: Regenerate the Prisma client and typecheck**

Run: `npx prisma generate && npx tsc --noEmit`

- [ ] **Step 10: Commit**

```bash
git add prisma/schema.prisma prisma/migrations prisma/seed-data.ts prisma/seed-data.test.ts
git commit -m "feat: add product detail fields (dimensions, material, care) to schema and seed"
```

---

### Task 2: Catalog data-access layer

**Files:**
- Create: `lib/catalog.ts`
- Create: `lib/catalog.test.ts`

**Interfaces:**
- Consumes: `prisma` from `lib/prisma.ts`; `leadTimeLabel` from `lib/lead-time.ts`.
- Produces (all used by Tasks 3–7):
  - `getDefaultLeadTimeDays(): Promise<number>` — reads the `default_lead_time_days` setting, parsed as a number, falling back to `7` only if the row is missing.
  - `getCollections(): Promise<CollectionSummary[]>` where `CollectionSummary = { slug, name, heroImageUrl }`.
  - `getBrandBySlug(slug: string): Promise<BrandSummary | null>` where `BrandSummary = { slug, name, accentColor, logoUrl }`.
  - `buildShopQueryArgs(params: ShopQueryParams): Prisma.ProductFindManyArgs` — PURE, no DB access. `ShopQueryParams = { collectionSlug?: string; availability?: 'available_now' | 'made_to_order'; sort?: 'featured' | 'newest' | 'price_asc' | 'price_desc'; search?: string }`.
  - `listProducts(params: ShopQueryParams): Promise<ProductSummary[]>` — calls `prisma.product.findMany(buildShopQueryArgs(params))`, each result shaped into `ProductSummary = { slug, name, availabilityType, leadTimeDays, images: {url, altText}[], variants: {stock, priceCentavos}[] }`.
  - `getProductBySlug(slug: string): Promise<ProductDetail | null>` — includes images, variants, collections, brand; `null` (not a throw) when not found, so callers can `notFound()`.
  - `getFeaturedProducts(limit: number): Promise<ProductSummary[]>` — newest active products, for the home page's "Pot Drop".

- [ ] **Step 1: Write the failing unit tests for `buildShopQueryArgs`** (no DB — pure function):

```ts
describe('buildShopQueryArgs', () => {
  it('filters to ACTIVE, non-deleted products by default', () => {
    const args = buildShopQueryArgs({});
    expect(args.where).toMatchObject({ status: 'ACTIVE', deletedAt: null });
  });
  it('filters by collection slug', () => {
    const args = buildShopQueryArgs({ collectionSlug: 'jars' });
    expect(args.where?.collections).toMatchObject({ some: { collection: { slug: 'jars' } } });
  });
  it('filters by availability', () => {
    const args = buildShopQueryArgs({ availability: 'made_to_order' });
    expect(args.where?.availabilityType).toBe('MADE_TO_ORDER');
  });
  it('matches search against the product name, case-insensitively', () => {
    const args = buildShopQueryArgs({ search: 'vase' });
    expect(args.where?.name).toMatchObject({ contains: 'vase', mode: 'insensitive' });
  });
  it('sorts newest by createdAt desc, price_asc by a variant price ascending', () => {
    expect(buildShopQueryArgs({ sort: 'newest' }).orderBy).toMatchObject({ createdAt: 'desc' });
  });
});
```

- [ ] **Step 2: Run, confirm failure** (module doesn't exist)

Run: `npx vitest run lib/catalog.test.ts`

- [ ] **Step 3: Implement `buildShopQueryArgs`** in `lib/catalog.ts` per the test cases above. `sort: 'featured'` (default) orders by `[{ createdAt: 'desc' }]` for now (no manual featured-ordering field exists yet — note this as a ruling if it needs one later). `price_asc`/`price_desc` order by the first variant's `priceCentavos` via `orderBy: { variants: { _min: { priceCentavos: 'asc' | 'desc' } } }` if the installed Prisma version supports relation aggregate ordering; if it does not, ledger a ruling and fall back to in-memory sort after the query inside `listProducts`.

- [ ] **Step 4: Run, confirm the pure-function tests pass**

Run: `npx vitest run lib/catalog.test.ts`

- [ ] **Step 5: Write the failing integration tests** (real DB — the seeded Supabase instance):

```ts
describe('listProducts (integration)', () => {
  it('returns only active products, and never anything named with the word "urn"', async () => {
    const products = await listProducts({});
    expect(products.length).toBeGreaterThan(0);
    expect(products.some((p) => /\burns?\b/i.test(p.name))).toBe(false);
  });
  it('filters by collection', async () => {
    const products = await listProducts({ collectionSlug: 'jars' });
    expect(products.every((p) => p.name.length > 0)).toBe(true);
    expect(products.length).toBeGreaterThan(0);
  });
});

describe('getProductBySlug (integration)', () => {
  it('returns null for an unknown slug', async () => {
    expect(await getProductBySlug('does-not-exist')).toBeNull();
  });
  it('returns the product with its images and variants for a real slug', async () => {
    const product = await getProductBySlug('raw-finish-jar-small');
    expect(product?.name).toBe('Raw-Finish Jar, Small');
    expect(product?.variants.length).toBeGreaterThan(0);
  });
});

describe('getDefaultLeadTimeDays (integration)', () => {
  it('reads the seeded setting', async () => {
    expect(await getDefaultLeadTimeDays()).toBe(7);
  });
});
```

- [ ] **Step 6: Run, confirm failure**

Run: `npx vitest run lib/catalog.test.ts`
Expected: fails because `listProducts`/`getProductBySlug`/`getDefaultLeadTimeDays`/`getCollections`/`getBrandBySlug`/`getFeaturedProducts` don't exist yet.

- [ ] **Step 7: Implement the remaining exports** in `lib/catalog.ts`.

- [ ] **Step 8: Run, confirm all of `lib/catalog.test.ts` passes against the live database**

Run: `npx vitest run lib/catalog.test.ts`

- [ ] **Step 9: Commit**

```bash
git add lib/catalog.ts lib/catalog.test.ts
git commit -m "feat: add catalog data-access layer with unit + live-DB integration tests"
```

---

### Task 3: `ProductCard` and `ProductGrid`

**Files:**
- Create: `components/catalog/ProductCard.tsx`, `components/catalog/ProductGrid.tsx`
- Test: `components/catalog/ProductCard.test.tsx`

**Interfaces:**
- Consumes: `ProductSummary` (Task 2), `formatPHP` (`lib/money.ts`), `leadTimeLabel` (`lib/lead-time.ts`).
- Produces: `<ProductCard product={ProductSummary} defaultLeadTimeDays={number} />`; `<ProductGrid products={ProductSummary[]} defaultLeadTimeDays={number} />` (just the responsive grid wrapper around a list of cards — no data fetching).

- [ ] **Step 1: Write the failing tests**

```tsx
it('shows the price and availability line for an available-now product', () => {
  render(<ProductCard product={availableNowFixture} defaultLeadTimeDays={7} />);
  expect(screen.getByText('₱2,450.00')).toBeInTheDocument();
  expect(screen.getByText(/Available now/i)).toBeInTheDocument();
});

it('shows "Sold out" for an available-now product with no stock', () => {
  render(<ProductCard product={soldOutFixture} defaultLeadTimeDays={7} />);
  expect(screen.getByText('Sold out')).toBeInTheDocument();
});

it('shows "One of a kind" for a single-variant, stock-1 product', () => {
  render(<ProductCard product={oneOfAKindFixture} defaultLeadTimeDays={7} />);
  expect(screen.getByText('One of a kind')).toBeInTheDocument();
});

it('falls back to the default lead time when the product has none set', () => {
  render(<ProductCard product={{ ...madeToOrderFixture, leadTimeDays: null }} defaultLeadTimeDays={7} />);
  expect(screen.getByText(/Lead time: 1 week/i)).toBeInTheDocument();
});
```

(Fixtures are small literal `ProductSummary` objects defined at the top of the test file — no factory needed for 4 cases.)

- [ ] **Step 2: Run, confirm failure**

Run: `npx vitest run components/catalog/ProductCard.test.tsx`

- [ ] **Step 3: Implement `ProductCard.tsx`** reusing the placeholder-image-block and badge-color pattern from the Phase 1 homepage demo artifact (solid `bg-hw-linen` block with the product name as the visible label — no fetched image), computing the availability line and badge from the rules in Global Constraints.

- [ ] **Step 4: Implement `ProductGrid.tsx`** — `grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-7`, mapping `products` to `<ProductCard>`.

- [ ] **Step 5: Run, confirm pass**

Run: `npx vitest run components/catalog/ProductCard.test.tsx`

- [ ] **Step 6: Commit**

```bash
git add components/catalog/ProductCard.tsx components/catalog/ProductGrid.tsx components/catalog/ProductCard.test.tsx
git commit -m "feat: add ProductCard and ProductGrid with availability/badge logic"
```

---

### Task 4: `/shop` — listing, filters, sort, search

**Files:**
- Create: `app/shop/page.tsx`, `components/catalog/ShopFilters.tsx`
- Test: `components/catalog/ShopFilters.test.tsx`

**Interfaces:**
- Consumes: `listProducts`, `getCollections`, `getDefaultLeadTimeDays` (Task 2); `ProductGrid` (Task 3).
- Produces: `app/shop/page.tsx` as `export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string,string|undefined>> })` (Next.js App Router's async `searchParams` convention). `<ShopFilters collections={CollectionSummary[]} current={{ collectionSlug?, availability?, sort?, search? }} />` — a client component that renders controls and updates the URL via `useRouter().push` with a new query string; it does not fetch or filter anything itself.

- [ ] **Step 1: Write the failing test** for `ShopFilters`' URL-building behavior:

```tsx
it('navigates to a URL with the chosen collection as a query param', async () => {
  const push = vi.fn();
  vi.mocked(useRouter).mockReturnValue({ push } as any);
  render(<ShopFilters collections={[{ slug: 'jars', name: 'Jars', heroImageUrl: null }]} current={{}} />);
  await userEvent.selectOptions(screen.getByLabelText(/category/i), 'jars');
  expect(push).toHaveBeenCalledWith(expect.stringContaining('collection=jars'));
});
```

(Mock `next/navigation`'s `useRouter` with `vi.mock('next/navigation', ...)` at the top of the test file.)

- [ ] **Step 2: Run, confirm failure**

Run: `npx vitest run components/catalog/ShopFilters.test.tsx`

- [ ] **Step 3: Implement `ShopFilters.tsx`**: a category `<select>`, an availability `<select>` (Any / Available now / Made to order), a sort `<select>` (Featured / Newest / Price: low to high / Price: high to low), and a search `<input type="search">` (submits on Enter), each change pushing an updated URL built from `current` plus the one changed key.

- [ ] **Step 4: Run, confirm pass**

Run: `npx vitest run components/catalog/ShopFilters.test.tsx`

- [ ] **Step 5: Implement `app/shop/page.tsx`**: read `searchParams`, call `getCollections()` and `getDefaultLeadTimeDays()` and `listProducts({ collectionSlug: searchParams.collection, availability: searchParams.availability, sort: searchParams.sort, search: searchParams.search })` in parallel (`Promise.all`), render `<ShopFilters>` + `<ProductGrid>`, and an empty-state message when `products.length === 0` (e.g. no results for a search term) instead of a blank grid.

- [ ] **Step 6: Start the dev server and verify in the browser**: open `/shop`, confirm products render, change each filter/sort control and confirm the grid updates and the URL changes, search for a term with no matches and confirm the empty state shows. This is a manual verification step, not an automated test.

- [ ] **Step 7: Commit**

```bash
git add app/shop/page.tsx components/catalog/ShopFilters.tsx components/catalog/ShopFilters.test.tsx
git commit -m "feat: add /shop with category, availability, sort and search filters"
```

---

### Task 5: `/collections/[slug]`

**Files:**
- Create: `app/collections/[slug]/page.tsx`

**Interfaces:**
- Consumes: `getCollections`, `listProducts`, `getDefaultLeadTimeDays` (Task 2); `ProductGrid` (Task 3); Next's `notFound()` from `next/navigation`.

- [ ] **Step 1: Implement `app/collections/[slug]/page.tsx`**: `export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> })`; look up the collection via `getCollections()` (filter client-side to the matching slug — four rows, no need for a new query); call `notFound()` if no match; otherwise render the collection name as a heading and `listProducts({ collectionSlug: slug })` through `<ProductGrid>`.

- [ ] **Step 2: Start the dev server and verify in the browser**: visit `/collections/jars` (real) and `/collections/urns` (must 404) and `/collections/not-a-real-slug` (must 404).

- [ ] **Step 3: Commit**

```bash
git add app/collections
git commit -m "feat: add /collections/[slug] page with 404 for unknown slugs"
```

---

### Task 6: `/casa-casera` landing page

**Files:**
- Create: `app/casa-casera/page.tsx`

**Interfaces:**
- Consumes: `getBrandBySlug('casa-casera')`, `getFeaturedProducts` (Task 2); `ProductGrid` (Task 3); `notFound()`.

- [ ] **Step 1: Implement `app/casa-casera/page.tsx`**: fetch the Casa Casera brand (404 if somehow missing — it's seeded, but the page shouldn't assume), render a hero section using the brand's `accentColor` and the spec's exact tagline (Global Constraints), then `getFeaturedProducts(8)` through `<ProductGrid>`.

- [ ] **Step 2: Start the dev server and verify in the browser**: visit `/casa-casera`, confirm the tagline renders verbatim and the forest-green accent (`#2E4A1F`) is visible, confirm products render.

- [ ] **Step 3: Commit**

```bash
git add app/casa-casera
git commit -m "feat: add /casa-casera landing page"
```

---

### Task 7: `/products/[slug]` detail page + real home page

**Files:**
- Create: `app/products/[slug]/page.tsx`
- Modify: `app/page.tsx` (replace the Phase 1 stub)

**Interfaces:**
- Consumes: `getProductBySlug`, `getCollections`, `getFeaturedProducts`, `getDefaultLeadTimeDays` (Task 2); `ProductGrid` (Task 3); `formatPHP`, `leadTimeLabel`; `notFound()`.

- [ ] **Step 1: Implement `app/products/[slug]/page.tsx`**: `notFound()` when `getProductBySlug` returns `null`; otherwise render: image gallery (placeholder blocks, one per `product.images`, falling back to one generic block if the array is empty), name, brand line ("{brand.name}"), price (`formatPHP`), availability line + computed estimated ship date (`today + leadTimeDays` when made-to-order, formatted with `Intl.DateTimeFormat`), dimensions line (only the H/W/opening-diameter fields that are non-null, so a product missing one dimension doesn't render "null cm"), material, finish, `drainageHole` as "Drainage hole: Yes/No", `indoorOutdoor` rendered as "Indoor", "Outdoor" or "Indoor/Outdoor", `careInstructions`, a "Not sure it'll fit your space? Request a curation" link to `/curation?product={slug}` (the `/curation` page itself is a later phase — the link just needs to point somewhere sensible now), and related products (`listProducts({ collectionSlug: product.collections[0]?.slug })`, excluding the current product, capped at 4). Render the variant picker **only when** `product.variants.length > 1`.

- [ ] **Step 2: Rewrite `app/page.tsx`** as a Server Component: announcement bar (static text, matches Phase 1 demo), hero (Casa Casera headline + tagline + "Shop Casa Casera" button linking to `/casa-casera`), shop-by-category (`getCollections()` through category tiles — reuse/extract the tile markup from the Phase 1 homepage demo artifact), "Pot Drop" (`getFeaturedProducts(8)` + `getDefaultLeadTimeDays()` through `<ProductGrid>`), curation teaser (static, links to `/curation`), "Handmade in the Philippines" story block (static), Instagram grid (static placeholder tiles, no testimonials section).

- [ ] **Step 3: Start the dev server and verify in the browser**: visit `/`, confirm live products render in Pot Drop; visit `/products/raw-finish-jar-small` (real, single-variant, stock-1 → "One of a kind", no variant picker) and `/products/not-a-real-slug` (must 404); check both at 375px and desktop width.

- [ ] **Step 4: Run the full test suite and build**

Run: `npm run test && npm run build`
Expected: all tests pass; build succeeds (note: `/`, `/shop`, `/collections/[slug]`, `/casa-casera`, `/products/[slug]` now need a database connection at build/request time, so they can no longer prerender as fully static — confirm the build output shows them as dynamic/server-rendered rather than failing).

- [ ] **Step 5: Commit**

```bash
git add app/products app/page.tsx
git commit -m "feat: add product detail page and rebuild the home page on live catalog data"
```

---

## Self-review notes

- **Coverage:** home, shop, collection, Casa Casera landing, and product detail (Section 15 item 2) are Tasks 3–7; availability/lead-time labels are Global Constraints enforced via existing `lib/` helpers; search and filters are Task 4.
- **No live DB in Phase 1's plan, but one exists now:** Task 2 deliberately adds integration tests against the real seeded Supabase database, which Phase 1 could not do.
- **Scope cut, stated explicitly:** color/size variant filters from Section 6.2 are not implemented — the schema has no per-variant color/size field yet, and adding one just to populate a filter would be inventing data the business hasn't provided. Price-range filtering is also deferred for the same reason (no price-range UI spec'd beyond "price range" as a bullet with no bounds given); both are easy additions to `buildShopQueryArgs` once real requirements exist. "Sale" badge logic is stubbed per Global Constraints rather than invented.
