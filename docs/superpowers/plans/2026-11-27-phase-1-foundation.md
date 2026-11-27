# Phase 1: Foundation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the Home Worthy Next.js project — scaffold, design tokens, fonts, placeholder logo, header/footer layout with a mobile drawer, the Supabase/Prisma data layer, and seed data — matching Section 15 Phase 1 of the spec.

**Architecture:** Next.js (App Router) + TypeScript + Tailwind CSS, with design tokens mapped into the Tailwind theme. PostgreSQL via Supabase, Prisma as the ORM (schema + generated migration SQL; no live DB connection is available in this session, so the migration is generated but not applied). Pure, unit-testable helper modules (`lib/money.ts`, `lib/lead-time.ts`, `prisma/seed-data.ts`) carry the logic that has exact spec-given values; React components stay thin wrappers around them.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, Prisma, Supabase JS client, Vitest + @testing-library/react.

**Spec:** `Homeworthy Spec.md` (repo root), Sections 1–6, 15.

## Global Constraints

- Currency is PHP only, displayed as `₱1,250.00`. Money is stored as integer centavos (Section 7).
- Lead-time day counts render as: `7` → "1 week", `14` → "2 weeks", `10` → "10 days" (Section 7.1). Global default lead time starts at **7 days**, set in Admin → Settings (not built this phase, but the schema must hold the setting).
- Headings use **Cormorant Garamond**; body/UI uses **Inter**; both loaded with `next/font` (Section 4, 5).
- Border radius is **2px**; shadows are almost none; dividers are 1px borders in `--hw-sand` (Section 4).
- Design token hex values (copy verbatim into the Tailwind theme):
  `--hw-ivory:#FAF8F4 --hw-linen:#F0ECE4 --hw-sand:#DDD6CA --hw-taupe:#8C8478 --hw-ink:#2A2926 --hw-ink-soft:#45433E --hw-bronze:#9A7B4F --cc-forest:#2E4A1F --cc-forest-dark:#1F3A11 --cc-cream:#F1EFE6 --state-success:#3F7D4E --state-warning:#B7862F --state-error:#B3413A --state-sale:#A5553A`.
- Mobile-first: design at 375px first; tap targets ≥44px; WCAG 2.1 AA contrast; keyboard navigable; visible focus states (Section 3).
- `brands` table has `name`, `slug`, `logo`, `accent color` and must support more sub-brands later — never hard-code brand-specific UI (Section 2).
- No real Home Worthy logo yet: one placeholder text wordmark "HOME WORTHY" (uppercase, ~0.2em letter-spacing, `--hw-ink`), held in exactly one component (`<Logo />`) and one SVG file (`/public/brand/home-worthy-logo.svg`) (Section 2).
- **Catalog correction (this conversation):** the shop does not carry Urns. Collections for launch are Pots, Planters, Jars, Vases — no "Urns" collection or product anywhere in seed data.
- UUID primary keys, `created_at`/`updated_at` on every table, soft delete (`deleted_at`) on `products` (Section 15.2, scoped to this phase's tables).
- Product imagery in phases 1–9 is a neutral placeholder (a labelled block, or a credited royalty-free stock photo) — **never scraped or hotlinked from Instagram** (Section 15.1, verbatim). This phase uses labelled placeholder blocks only; no network image fetch.

## Review Focus

- Money formatting must be exactly right at the boundaries (zero, and values needing a thousands separator), since every price on the site derives from it. → tested in Task 2.
- A lead time the admin sets outside the week-multiple cases (e.g. 10 days) must still render in days, not break or round to a week. → tested in Task 2.
- The mobile nav drawer must close on Escape and move focus to something inside it while open, since the spec requires keyboard navigation and visible focus states. → tested in Task 4.
- The seed catalog must contain no "Urns" collection or product and must include both an available-now and a made-to-order item, since the business just corrected the catalog and the UI needs both availability states to look right later. → tested in Task 6.
- The brand model must hold a second real brand (Casa Casera, with its own accent color) with no code change beyond data, proving `brands` isn't hard-coded. → tested in Task 6.

---

### Task 1: Project scaffold, Tailwind design tokens, test runner

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `.gitignore`, `.env.example`, `app/globals.css`
- Test: `tailwind.config.test.ts`

**Interfaces:**
- Produces: `tailwind.config.ts` default export with `theme.extend.colors` keyed exactly `hw-ivory`, `hw-linen`, `hw-sand`, `hw-taupe`, `hw-ink`, `hw-ink-soft`, `hw-bronze`, `cc-forest`, `cc-forest-dark`, `cc-cream`, `state-success`, `state-warning`, `state-error`, `state-sale`; `theme.extend.fontFamily.serif` = Cormorant Garamond stack, `.sans` = Inter stack; `theme.extend.borderRadius.DEFAULT` = `2px`.

- [ ] **Step 1: `git init` and add `.gitignore`**

`.gitignore` excludes `node_modules`, `.next`, `.env*.local`, `*.tsbuildinfo`.

- [ ] **Step 2: Scaffold Next.js (TypeScript, App Router, Tailwind, `src/` off, import alias `@/*`)**

Run: `npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --eslint --use-npm`

- [ ] **Step 3: Install test tooling**

Run: `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`

- [ ] **Step 4: Write `vitest.config.ts`** (jsdom environment, `@/*` alias matching `tsconfig.json`, globals on)

- [ ] **Step 5: Write the failing test for the token mapping**

```ts
// tailwind.config.test.ts
import { describe, it, expect } from 'vitest';
import tailwindConfig from './tailwind.config';

describe('design tokens', () => {
  it('maps every Home Worthy and Casa Casera token to its spec hex value', () => {
    const colors = tailwindConfig.theme?.extend?.colors as Record<string, string>;
    expect(colors['hw-ivory']).toBe('#FAF8F4');
    expect(colors['hw-ink']).toBe('#2A2926');
    expect(colors['hw-bronze']).toBe('#9A7B4F');
    expect(colors['cc-forest']).toBe('#2E4A1F');
    expect(colors['state-error']).toBe('#B3413A');
  });

  it('sets the 2px default radius', () => {
    expect(tailwindConfig.theme?.extend?.borderRadius?.DEFAULT).toBe('2px');
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run tailwind.config.test.ts`
Expected: FAIL (colors undefined / module shape mismatch)

- [ ] **Step 7: Implement `tailwind.config.ts`** with the full token map from Global Constraints, `fontFamily.serif`/`.sans`, `borderRadius.DEFAULT: '2px'`, content globs for `app/**` and `components/**`

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run tailwind.config.test.ts`
Expected: PASS

- [ ] **Step 9: Write `app/globals.css`** with `@tailwind base; @tailwind components; @tailwind utilities;` only (no ad-hoc colors — everything comes from the theme)

- [ ] **Step 10: Add `.env.example`** with `DATABASE_URL=`, `NEXT_PUBLIC_SUPABASE_URL=`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=`, `SUPABASE_SERVICE_ROLE_KEY=` (commented, empty)

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js project and map design tokens into Tailwind"
```

---

### Task 2: Pure formatting helpers — money and lead time

**Files:**
- Create: `lib/money.ts`, `lib/lead-time.ts`
- Test: `lib/money.test.ts`, `lib/lead-time.test.ts`

**Interfaces:**
- Produces: `formatPHP(centavos: number): string`; `leadTimeLabel(days: number): string`. Both are pure and imported by later catalog/checkout work (not in this phase).

- [ ] **Step 1: Write the failing tests**

```ts
// lib/money.test.ts
import { describe, it, expect } from 'vitest';
import { formatPHP } from './money';

describe('formatPHP', () => {
  it('formats a typical price with a thousands separator', () => {
    expect(formatPHP(125000)).toBe('₱1,250.00');
  });
  it('formats zero', () => {
    expect(formatPHP(0)).toBe('₱0.00');
  });
  it('formats a value needing two thousands separators', () => {
    expect(formatPHP(1234500)).toBe('₱12,345.00');
  });
});
```

```ts
// lib/lead-time.test.ts
import { describe, it, expect } from 'vitest';
import { leadTimeLabel } from './lead-time';

describe('leadTimeLabel', () => {
  it('renders exactly one week as "1 week"', () => {
    expect(leadTimeLabel(7)).toBe('1 week');
  });
  it('renders two weeks as "2 weeks"', () => {
    expect(leadTimeLabel(14)).toBe('2 weeks');
  });
  it('renders a non-week day count in days', () => {
    expect(leadTimeLabel(10)).toBe('10 days');
  });
  it('renders a single day as singular', () => {
    expect(leadTimeLabel(1)).toBe('1 day');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/money.test.ts lib/lead-time.test.ts`
Expected: FAIL (modules not found)

- [ ] **Step 3: Implement `formatPHP(centavos: number): string`** in `lib/money.ts` using `Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })` on `centavos / 100`, normalizing the symbol to `₱` if `Intl` emits `PHP`/`₨`-style output on the sandbox's locale data.

- [ ] **Step 4: Implement `leadTimeLabel(days: number): string`** in `lib/lead-time.ts`: if `days % 7 === 0` and `days > 0`, return `${days / 7} week` / `weeks` (pluralized); else return `${days} day` / `days` (pluralized, `1 day` singular).

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run lib/money.test.ts lib/lead-time.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add lib/money.ts lib/money.test.ts lib/lead-time.ts lib/lead-time.test.ts
git commit -m "feat: add money and lead-time formatting helpers"
```

---

### Task 3: Placeholder `<Logo />`

**Files:**
- Create: `public/brand/home-worthy-logo.svg`, `components/Logo.tsx`
- Test: `components/Logo.test.tsx`

**Interfaces:**
- Produces: `<Logo />` (no required props; optional `className?: string`), rendered by Task 4's `Header`/`Footer`.

- [ ] **Step 1: Write the failing test**

```tsx
// components/Logo.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Logo } from './Logo';

describe('Logo', () => {
  it('renders the Home Worthy wordmark with an accessible label', () => {
    render(<Logo />);
    expect(screen.getByRole('img', { name: 'Home Worthy' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/Logo.test.tsx`
Expected: FAIL (module not found)

- [ ] **Step 3: Create `public/brand/home-worthy-logo.svg`**: a single `<svg>` containing one `<text>` reading "HOME WORTHY" in a serif face, letter-spaced, fill `#2A2926` — the whole placeholder identity lives in this one file.

- [ ] **Step 4: Implement `components/Logo.tsx`**: `next/image` (or a plain `<img>`, since the file is a static SVG) pointing at `/brand/home-worthy-logo.svg`, `alt="Home Worthy"`, `role="img"` if needed for the test's query, accepting `className`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run components/Logo.test.tsx`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add public/brand/home-worthy-logo.svg components/Logo.tsx components/Logo.test.tsx
git commit -m "feat: add placeholder Home Worthy wordmark logo"
```

---

### Task 4: Header with mobile drawer, Footer, root layout and fonts

**Files:**
- Create: `components/layout/Header.tsx`, `components/layout/MobileDrawer.tsx`, `components/layout/Footer.tsx`, `app/layout.tsx`, `app/page.tsx`
- Test: `components/layout/Header.test.tsx`, `components/layout/Footer.test.tsx`

**Interfaces:**
- Consumes: `<Logo />` from Task 3.
- Produces: `<Header />`, `<Footer />` (no required props), both used by `app/layout.tsx`. `MobileDrawer` is internal to `Header` (not exported for reuse elsewhere in this phase).

- [ ] **Step 1: Write the failing Header test (nav + drawer open/close/Escape/focus)**

```tsx
// components/layout/Header.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from './Header';

describe('Header', () => {
  it('shows the primary nav links', () => {
    render(<Header />);
    expect(screen.getByRole('link', { name: 'Shop' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Collections' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Casa Casera' })).toBeInTheDocument();
  });

  it('opens the mobile drawer and focuses it, then closes on Escape', async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.click(screen.getByRole('button', { name: /open menu/i }));
    const drawer = screen.getByRole('dialog', { name: /menu/i });
    expect(drawer).toBeInTheDocument();
    expect(drawer.contains(document.activeElement)).toBe(true);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /menu/i })).not.toBeInTheDocument();
  });
});
```

```tsx
// components/layout/Footer.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('shows the pickup location and partner links', () => {
    render(<Footer />);
    expect(screen.getByText(/The Junction at Carmelray/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Become an affiliate' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Carry our products in your store' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run components/layout/Header.test.tsx components/layout/Footer.test.tsx`
Expected: FAIL (modules not found)

- [ ] **Step 3: Implement `MobileDrawer.tsx`**: `{ open: boolean; onClose: () => void; children: React.ReactNode }`. Renders `null` when closed; when open, a `role="dialog" aria-modal="true" aria-label="Menu"` panel, moves focus to its first focusable element on mount (`useEffect` + `ref.current?.focus()`), and an `Escape` keydown listener calls `onClose`.

- [ ] **Step 4: Implement `Header.tsx`**: sticky bar with `<Logo />` centered, desktop nav (`Shop`, `Collections`, `Casa Casera`, `Curation`, `FAQs`) hidden below `md`, a hamburger `<button aria-label="Open menu">` shown below `md`, `useState` for drawer open/close, renders `<MobileDrawer>` with the same links at ≥44px tap targets.

- [ ] **Step 5: Implement `Footer.tsx`**: logo, short blurb, nav links, "Become an affiliate" / "Carry our products in your store" links, pickup block ("The Junction at Carmelray, Calamba, Laguna", "10:00 AM – 8:00 PM"), Privacy/Terms links — static text, no data fetching this phase.

- [ ] **Step 6: Run tests to verify they pass**

Run: `npx vitest run components/layout/Header.test.tsx components/layout/Footer.test.tsx`
Expected: PASS

- [ ] **Step 7: Implement `app/layout.tsx`**: `next/font/google` `Cormorant_Garamond` (weights 500/600/700, `variable: '--font-serif'`) and `Inter` (weights 400/500/600, `variable: '--font-sans'`); apply both variables on `<html>`; render `<Header />`, `{children}`, `<Footer />`.

- [ ] **Step 8: Implement `app/page.tsx`**: minimal home stub (e.g. a centered "Home Worthy" heading) — full catalog sections are Phase 2, not this plan.

- [ ] **Step 9: Verify in the browser** — start the dev server (`npm run dev`), open it in the browser pane at 375px and at desktop width, confirm the drawer opens/closes and nothing is visually broken. This is a manual verification step, not an automated test.

- [ ] **Step 10: Commit**

```bash
git add components/layout app/layout.tsx app/page.tsx
git commit -m "feat: add header with mobile drawer, footer, and root layout"
```

---

### Task 5: Prisma schema for the Phase 1 catalog tables

**Files:**
- Create: `prisma/schema.prisma`
- Create (generated, not hand-written): `prisma/migrations/0001_init/migration.sql`

**Interfaces:**
- Produces: Prisma models `Brand`, `Collection`, `Product`, `ProductVariant`, `ProductImage`, `ProductCollection` (join), `Setting`, matching the field names Task 6's seed data and any later phase will use: `Brand.slug`, `Brand.accentColor`, `Product.availabilityType` (`AVAILABLE_NOW` | `MADE_TO_ORDER`), `Product.leadTimeDays` (nullable), `Product.allowBackorder`, `Product.sizeClass`, `Product.weightKg`, `Product.deletedAt`.

- [ ] **Step 1: Install Prisma**

Run: `npm install -D prisma && npm install @prisma/client`

- [ ] **Step 2: Write `prisma/schema.prisma`**: `datasource db { provider = "postgresql" url = env("DATABASE_URL") }`; `generator client { provider = "prisma-client-js" }`; models:
  - `Brand { id String @id @default(uuid()) name String slug String @unique logoUrl String? accentColor String createdAt DateTime @default(now()) updatedAt DateTime @updatedAt collections Collection[] products Product[] }`
  - `Collection { id, name, slug @unique, brandId -> Brand, heroImageUrl String?, sortOrder Int @default(0), createdAt, updatedAt, products ProductCollection[] }`
  - `Product { id, brandId -> Brand, name, slug @unique, description String?, availabilityType enum AvailabilityType, leadTimeDays Int?, allowBackorder Boolean @default(false), sizeClass String?, weightKg Decimal?, status enum ProductStatus @default(DRAFT), createdAt, updatedAt, deletedAt DateTime?, variants ProductVariant[], images ProductImage[], collections ProductCollection[] }`
  - `ProductVariant { id, productId -> Product, name, stock Int @default(0), priceCentavos Int, availabilityType AvailabilityType?, leadTimeDays Int?, createdAt, updatedAt }`
  - `ProductImage { id, productId -> Product, url String, altText String, sortOrder Int @default(0) }`
  - `ProductCollection { productId -> Product, collectionId -> Collection, @@id([productId, collectionId]) }`
  - `Setting { key String @id, value String }`
  - `enum AvailabilityType { AVAILABLE_NOW MADE_TO_ORDER }`, `enum ProductStatus { DRAFT ACTIVE ARCHIVED }`

- [ ] **Step 3: Validate the schema (no DB connection required)**

Run: `DATABASE_URL="postgresql://placeholder" npx prisma validate`
Expected: "The schema at prisma/schema.prisma is valid 🚀"

- [ ] **Step 4: Generate the initial migration SQL without a live database**

Run: `DATABASE_URL="postgresql://placeholder" npx prisma migrate diff --from-empty --to-schema-datamodel=prisma/schema.prisma --script > prisma/migrations/0001_init/migration.sql`
Expected: the file is created and contains `CREATE TABLE` statements for every model above.

- [ ] **Step 5: Commit**

```bash
git add prisma/schema.prisma prisma/migrations
git commit -m "feat: add Prisma schema and generated migration for Phase 1 catalog tables"
```

**Note for the user:** this migration is generated, not applied — applying it needs your real Supabase `DATABASE_URL` in `.env.local`, which this session doesn't have. Once you add it, run `npx prisma migrate deploy`.

---

### Task 6: Seed data generator, Supabase client, seed script

**Files:**
- Create: `prisma/seed-data.ts`, `lib/prisma.ts`, `lib/supabase/client.ts`, `lib/supabase/server.ts`, `prisma/seed.ts`
- Test: `prisma/seed-data.test.ts`

**Interfaces:**
- Consumes: Prisma model field names from Task 5.
- Produces: `buildSeedData(): { brands: BrandSeed[]; collections: CollectionSeed[]; products: ProductSeed[] }` — a pure function with no DB access, imported by `prisma/seed.ts` (which does the actual DB writes and is not unit tested here).

- [ ] **Step 1: Write the failing test**

```ts
// prisma/seed-data.test.ts
import { describe, it, expect } from 'vitest';
import { buildSeedData } from './seed-data';

describe('buildSeedData', () => {
  it('includes both Home Worthy and Casa Casera as real brand rows', () => {
    const { brands } = buildSeedData();
    expect(brands.map((b) => b.slug)).toEqual(expect.arrayContaining(['home-worthy', 'casa-casera']));
    expect(brands.find((b) => b.slug === 'casa-casera')?.accentColor).toBe('#2E4A1F');
  });

  it('never includes an Urns collection or product', () => {
    const { collections, products } = buildSeedData();
    expect(collections.some((c) => c.slug === 'urns' || /urn/i.test(c.name))).toBe(false);
    expect(products.some((p) => /urn/i.test(p.name))).toBe(false);
  });

  it('includes at least one available-now and one made-to-order product', () => {
    const { products } = buildSeedData();
    expect(products.some((p) => p.availabilityType === 'AVAILABLE_NOW')).toBe(true);
    expect(products.some((p) => p.availabilityType === 'MADE_TO_ORDER')).toBe(true);
  });

  it('lets a made-to-order product fall back to the global default lead time', () => {
    const { products } = buildSeedData();
    const fallback = products.find((p) => p.availabilityType === 'MADE_TO_ORDER' && p.leadTimeDays === null);
    expect(fallback).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run prisma/seed-data.test.ts`
Expected: FAIL (module not found)

- [ ] **Step 3: Implement `buildSeedData()`** in `prisma/seed-data.ts`: two brands (`home-worthy` ink-accented, `casa-casera` `#2E4A1F`-accented); four collections — Pots, Planters, Jars, Vases (slugs `pots`, `planters`, `jars`, `vases`, no Urns); 6–8 products under `casa-casera`, spread across those collections, at least one `AVAILABLE_NOW` and one `MADE_TO_ORDER` with `leadTimeDays: null` (defaults to the global 7) and one `MADE_TO_ORDER` with an explicit `leadTimeDays: 14`; one product with a single `ProductVariant` of `stock: 1` (a "one of a kind" piece); every image a placeholder descriptor (`{ url: '', altText: '<product name>' }` — Task 4/later catalog work renders these as labelled blocks, never a real fetched image).

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run prisma/seed-data.test.ts`
Expected: PASS

- [ ] **Step 5: Implement `lib/prisma.ts`**: the standard Next.js Prisma singleton (`globalThis.prisma ?? new PrismaClient()`, cached in dev).

- [ ] **Step 6: Implement `lib/supabase/client.ts`** (browser client via `createBrowserClient` or `createClient` from `@supabase/supabase-js`, reading `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY`) and `lib/supabase/server.ts` (server client, same env vars — no service-role usage yet, that starts in the admin-auth phase).

- [ ] **Step 7: Implement `prisma/seed.ts`**: imports `buildSeedData()` and `lib/prisma.ts`, upserts brands → collections → products → variants → images in that order. Not run in this session (no live `DATABASE_URL`) and not unit tested — the logic it depends on is already covered by Step 1–4.

- [ ] **Step 8: Add `npm install @supabase/supabase-js` and a `"db:seed": "tsx prisma/seed.ts"` script to `package.json`**

- [ ] **Step 9: Commit**

```bash
git add prisma/seed-data.ts prisma/seed-data.test.ts lib/prisma.ts lib/supabase prisma/seed.ts package.json
git commit -m "feat: add seed data generator, Supabase clients, and seed script"
```

**Note for the user:** once you've created a Supabase project and put its `DATABASE_URL` / Supabase URL and keys in `.env.local`, run `npx prisma migrate deploy` then `npm run db:seed` to actually populate it.

---

## Self-review notes

- **Coverage:** every Phase 1 bullet (scaffold, tokens, fonts, placeholder `<Logo />`, header+drawer+footer layout, Supabase connection, schema+migration, seed data with a mix of availability types) maps to Task 1–6.
- **No live DB in this session:** Tasks 5–6 generate schema/migration/seed-data logic and unit-test everything that doesn't require a live Postgres connection; actually applying the migration and running the seed script is called out as a manual follow-up once the user supplies Supabase credentials.
- **Instagram images:** intentionally excluded from this plan. The spec itself (Section 15.1) forbids scraping or hotlinking Instagram images (blocked by Instagram, expiring CDN links, breaks their terms), so Phase 1 uses labelled placeholder image descriptors instead, same as the spec's own example of "solid block with the product name."
