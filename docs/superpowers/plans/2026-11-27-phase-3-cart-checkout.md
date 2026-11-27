# Phase 3: Cart & Checkout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A buyer can add products to a cart, check out as a guest (contact info, pickup or Lalamove delivery, an optional affiliate code for 5% off), and land on an order confirmation page — with stock correctly reserved and prices computed server-side. No payment UI yet (Section 15 Phase 4).

**Architecture:** Cart state is client-only (React Context + localStorage, per spec 15 item 3) — nothing server-side until checkout. Checkout submits to a Server Action that re-fetches live prices/stock (never trusts the client's cached cart values, spec 15.3), computes totals and the target ship date, validates any affiliate code, and creates the Order/OrderItems/stock-decrement inside one Prisma transaction so a one-of-a-kind item can't be sold twice (spec 15.3). `/order/[publicId]` is a thin read page; Phase 4 extends it with the GCash QR and proof upload — it does not exist yet.

**Tech Stack:** Next.js Server Actions, Prisma (additive migration), React Context + localStorage for cart state, Vitest (pure-function unit tests + live-DB integration tests for the order-creation transaction).

**Spec:** `Homeworthy Spec.md` — Sections 6, 7, 7.1, 7.2, 7.3, 8.1 (order-creation part only, not payment), 10.1–10.3 (affiliate code + discount only, not the dashboard/commission lifecycle), 14 (consent), 15.2, 15.3.
**Prior plans:** `docs/superpowers/plans/2026-11-27-phase-1-foundation.md`, `docs/superpowers/plans/2026-11-27-phase-2-catalog.md` — their Global Constraints still hold.

## Global Constraints

- Money is integer centavos everywhere; every total is computed server-side from live `ProductVariant.priceCentavos`, never from a value the client sent (spec 15.3).
- Order statuses (spec 7, verbatim): `AWAITING_PAYMENT, PAYMENT_SUBMITTED, PAID, PROCESSING, READY, PICKED_UP, COMPLETED, SHIPPED, DELIVERED, PAYMENT_REJECTED, CANCELLED, REFUNDED` (`SHIPPED`/`DELIVERED` are reserved for LBC in Phase 2 of the spec's own roadmap — included in the enum now so a later migration doesn't have to `ALTER TYPE`, but nothing in this phase sets them). Every order starts `AWAITING_PAYMENT`.
- Order numbers are human-friendly (`HW-2026-00042`); the public order page uses a **separate, unguessable** id (spec 7) — never the order number — in its URL.
- No shipping fee in the cart; the order total is products only (spec 7.3). Pickup is at **The Junction at Carmelray, Calamba, Laguna, 10:00 AM – 8:00 PM**; Lalamove is booked and paid by the buyer, who gives only city/province + a contact number at checkout (no full address).
- Mixed-cart ship date uses the **longest** lead time among the items in the cart (spec 7.1), computed with the existing `leadTimeLabel`/default-lead-time-setting logic from Phase 2 — never a second hard-coded default.
- Affiliate discount (spec 10.3, scope note below): a valid, active code gives the buyer **5% off the merchandise subtotal**; the affiliate is recorded on the order. This phase does **not** build the affiliate dashboard, commission lifecycle, or referral-link cookie (spec 15 Phase 7) — only the checkout code field, validation, and discount, which is what spec 15 Phase 3 itself asks for.
- Required privacy consent checkbox at checkout, never pre-ticked, plus a separate **optional** marketing checkbox, also never pre-ticked (spec 14). No `/privacy` page exists yet (Phase 9) — the checkbox links to it anyway, same as the existing `/curation` links that 404 for now.
- Guest checkout only — no `Customer` entity yet. Contact fields live directly on `Order` (`customerName`/`customerEmail`/`customerPhone`); matching orders to a `Customer` record is explicitly an admin feature (spec 15 Phase 6), not this one.
- Stock reservation and release happen inside a database transaction (spec 15.3) so concurrent checkouts on a one-of-a-kind item can't both succeed.
- No Urns anywhere; this phase adds no new seed products, but the one new seed `Affiliate` row follows the same standing correction if its description ever mentions the catalog.

## Review Focus

- Two near-simultaneous checkouts for the same stock-1 variant must not both succeed — only one should get the item, the other must see a clear "no longer available" error with nothing committed. → tested in Task 5.
- A cart containing both an available-now and a made-to-order item must compute the **longest** lead time for the order's target ship date, not the first item's or an average. → tested in Task 5.
- A checkout submitted with an invalid, inactive, or unknown affiliate code must not apply a discount and must not fail the order — it should just checkout at full price (a typo in a promo code shouldn't block a sale). → tested in Task 5.
- The order total the customer sees must come from the server's recomputation, not whatever stale price was cached in the client's cart (e.g. a price changed between add-to-cart and checkout). → tested in Task 5.
- Submitting checkout without checking the required privacy-consent box must be rejected server-side, not just hidden behind a disabled button (a disabled button is not a security boundary). → tested in Task 6.

---

### Task 1: Schema — Order, OrderItem, OrderStatusHistory, Affiliate, OrderSequence

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/0004_cart_checkout/migration.sql`
- Modify: `prisma/seed-data.ts`, `prisma/seed-data.test.ts`, `prisma/seed.ts`

**Interfaces:**
- Produces Prisma models/enums consumed by Task 5: `Order` (`id, orderNumber, publicId, customerName, customerEmail, customerPhone, deliveryMethod: DeliveryMethod, deliveryCity, deliveryProvince, affiliateId?, subtotalCentavos, discountCentavos, totalCentavos, targetShipDate, status: OrderStatus, privacyConsentAt, marketingConsent, marketingConsentAt?`), `OrderItem` (`orderId, productId, variantId, productName, variantName, priceCentavos, quantity`), `OrderStatusHistory` (`orderId, fromStatus?, toStatus, changedBy, changedAt, note?`), `Affiliate` (`id, code (unique), discountPercent, active`), `OrderSequence` (`year (unique), lastNumber`). Enums `DeliveryMethod { PICKUP, LALAMOVE_BUYER_PAYS }`, `OrderStatus` (the 11 values in Global Constraints).

- [ ] **Step 1: Add the models/enums to `prisma/schema.prisma`**, every column `@map`'d to snake_case and `@db.Uuid` for id/FK columns, matching the existing style in the file.

- [ ] **Step 2: Validate**

Run: `npx prisma validate`

- [ ] **Step 3: Generate the incremental migration by diffing schema files** (same technique as migration 0003 — no shadow DB needed):

Run: `git show HEAD:prisma/schema.prisma > /tmp/old-schema-phase3.prisma && npx prisma migrate diff --from-schema-datamodel=/tmp/old-schema-phase3.prisma --to-schema-datamodel=prisma/schema.prisma --script > prisma/migrations/0004_cart_checkout/migration.sql && rm /tmp/old-schema-phase3.prisma`

- [ ] **Step 4: Write the failing seed-data test** for one new seed affiliate:

```ts
it('includes one active demo affiliate code', () => {
  const { affiliates } = buildSeedData();
  const demo = affiliates.find((a) => a.code === 'WELCOME5');
  expect(demo).toMatchObject({ discountPercent: 5, active: true });
});
```

- [ ] **Step 5: Run it, confirm it fails**, then add `AffiliateSeed` to `buildSeedData()`'s return type and one entry (`code: 'WELCOME5', discountPercent: 5, active: true`), and an upsert for it in `prisma/seed.ts`. Run again, confirm it passes.

- [ ] **Step 6: Apply the migration and re-seed**

Run: `npx prisma migrate deploy && npx prisma generate && npm run db:seed`

- [ ] **Step 7: Typecheck and commit**

Run: `npx tsc --noEmit`

```bash
git add prisma/schema.prisma prisma/migrations prisma/seed-data.ts prisma/seed-data.test.ts prisma/seed.ts
git commit -m "feat: add Order/OrderItem/Affiliate schema and a demo affiliate code"
```

---

### Task 2: Expose variant ids from the catalog layer

**Files:**
- Modify: `lib/catalog.ts`, `lib/catalog.test.ts`

**Interfaces:**
- Produces: `ProductSummary.variants` and `ProductDetail.variants` gain an `id: string` field (every other field unchanged) — this is the only way a cart item can unambiguously name a variant, since product names/slugs aren't unique per variant.

- [ ] **Step 1: Update the existing integration tests** that assert on `variants` shape to also check `variants[0].id` is a non-empty string (extend, don't replace, the assertions in `lib/catalog.test.ts` for `listProducts` and `getProductBySlug`).
- [ ] **Step 2: Run, confirm failure** (field doesn't exist yet).
- [ ] **Step 3: Add `id: true` to `PRODUCT_SUMMARY_SELECT`'s `variants.select`**, and add `id: string` to the `ProductSummary`/`ProductDetail` variant type.
- [ ] **Step 4: Run, confirm pass.** Run `npx tsc --noEmit` (the `ProductCard`/`VariantPicker` call sites that build a new object from `variants` will need `id` threaded through — fix each one the compiler flags).
- [ ] **Step 5: Commit**

```bash
git add lib/catalog.ts lib/catalog.test.ts app/products components/catalog
git commit -m "feat: expose variant ids from the catalog layer for the cart"
```

---

### Task 3: Cart state (client-side) and "Add to cart"

**Files:**
- Create: `lib/cart.ts` (pure reducer + localStorage key), `components/cart/CartProvider.tsx`, `components/cart/AddToCartButton.tsx`
- Modify: `app/layout.tsx` (wrap children in `CartProvider`), `app/products/[slug]/page.tsx` (render `AddToCartButton` instead of a static picker-only block), `components/layout/Header.tsx` (cart icon shows live item count, links to `/cart`)
- Test: `lib/cart.test.ts`, `components/cart/AddToCartButton.test.tsx`

**Interfaces:**
- Produces: `CartItem = { variantId: string; productSlug: string; name: string; priceCentavos: number; quantity: number }`. Pure reducer `cartReducer(items: CartItem[], action: {type:'add'|'remove'|'setQuantity'|'clear', ...}): CartItem[]` in `lib/cart.ts` (no React, no localStorage — fully unit-testable). `useCart()` hook (from `CartProvider`'s context) exposing `{ items, addItem, removeItem, setQuantity, clear, totalQuantity }`, backed by the reducer and syncing to `localStorage` under key `"home-worthy-cart"`.

- [ ] **Step 1: Write the failing reducer tests** (add a new item; add an existing variant increments quantity instead of duplicating; remove; setQuantity to 0 removes the line; clear empties the array).
- [ ] **Step 2: Run, confirm failure.**
- [ ] **Step 3: Implement `cartReducer` and the `CartItem` type** in `lib/cart.ts`.
- [ ] **Step 4: Run, confirm pass.**
- [ ] **Step 5: Implement `CartProvider`** (`'use client'`): `useReducer(cartReducer, [], initializer)` where the initializer reads `localStorage` once on mount (guard for SSR — `typeof window === 'undefined'`), and a `useEffect` that writes `items` to `localStorage` on every change. Export `useCart()`.
- [ ] **Step 6: Write the failing `AddToCartButton` test**: clicking it calls the cart context's `addItem` with the product's first variant and quantity 1 (mock `useCart` the same way Phase 2's `ShopFilters.test.tsx` mocked `next/navigation`).
- [ ] **Step 7: Run, confirm failure.**
- [ ] **Step 8: Implement `AddToCartButton`** — a `'use client'` component taking `{ variantId, productSlug, name, priceCentavos }`, disabled with "Sold out" text when the product has no stock (reuse `getBadge`/sold-out logic from `lib/product-display.ts`).
- [ ] **Step 9: Run, confirm pass.** Wire `CartProvider` into `app/layout.tsx` around `{children}` (inside `<body>`, outside `<Header>`/`<Footer>` so both can read cart state), replace the product detail page's static area with `<AddToCartButton>`, and make the Header's cart button show `useCart().totalQuantity` and link to `/cart`.
- [ ] **Step 10: Start the dev server and verify in the browser**: add a product to the cart, confirm the header badge updates, reload the page, confirm the cart persisted (localStorage).
- [ ] **Step 11: Commit**

```bash
git add lib/cart.ts lib/cart.test.ts components/cart app/layout.tsx app/products components/layout/Header.tsx
git commit -m "feat: add client-side cart state and Add to Cart"
```

---

### Task 4: `/cart` page

**Files:**
- Create: `app/cart/page.tsx` (client component — it reads `useCart()`)

**Interfaces:**
- Consumes: `useCart()` (Task 3), `formatPHP` (`lib/money.ts`).

- [ ] **Step 1: Implement `app/cart/page.tsx`**: lists each `CartItem` (name, unit price, a quantity `<input type="number" min="1">` wired to `setQuantity`, a remove button, line total), a subtotal (client-computed display only — re-verified server-side at checkout per Global Constraints), and a "Proceed to checkout" link to `/checkout` (disabled/hidden when the cart is empty, with an empty-cart message and a link back to `/shop`).
- [ ] **Step 2: Start the dev server and verify in the browser**: add two different products, open `/cart`, change a quantity, remove one, confirm the subtotal updates and persists across reload.
- [ ] **Step 3: Commit**

```bash
git add app/cart
git commit -m "feat: add /cart page"
```

---

### Task 5: Checkout computation + order-creation Server Action

**Files:**
- Create: `lib/checkout.ts`, `lib/checkout.test.ts`

**Interfaces:**
- Consumes: `prisma` (`lib/prisma.ts`), `getDefaultLeadTimeDays` (`lib/catalog.ts`).
- Produces:
  - `computeTargetShipDate(items: { availabilityType, leadTimeDays }[], defaultLeadTimeDays: number): Date` — pure, no DB: the longest lead time among made-to-order items (0 for an all-available-now cart, i.e. today/no delay beyond handling time).
  - `type CheckoutInput = { items: { variantId: string; quantity: number }[]; customerName: string; customerEmail: string; customerPhone: string; deliveryMethod: 'PICKUP' | 'LALAMOVE_BUYER_PAYS'; deliveryCity?: string; deliveryProvince?: string; affiliateCode?: string; privacyConsent: boolean; marketingConsent: boolean }`
  - `type CheckoutResult = { ok: true; publicId: string; orderNumber: string } | { ok: false; error: string }`
  - `async function placeOrder(input: CheckoutInput): Promise<CheckoutResult>` — the Server Action: validates `privacyConsent === true` (else `{ok:false}`), re-fetches each variant's live price/stock/product inside a transaction, fails the whole order with a specific `error` message if any line is unavailable or over-ordered (nothing committed), looks up `affiliateCode` case-insensitively (an unknown/inactive code is silently ignored, not an error), computes subtotal/discount/total and `targetShipDate`, decrements stock, generates the order number via `OrderSequence` (per-year, inside the same transaction, using the row's current year), generates a random `publicId` (`crypto.randomUUID()`), creates `Order` + `OrderItem[]` + one `OrderStatusHistory` row (`toStatus: 'AWAITING_PAYMENT', changedBy: 'system'`).

- [ ] **Step 1: Write the failing pure tests for `computeTargetShipDate`** (all available-now → today; one made-to-order with an explicit `leadTimeDays` → that many days out; two made-to-order items with different lead times → the longer one wins; a made-to-order item with `leadTimeDays: null` → falls back to the passed-in default).
- [ ] **Step 2: Run, confirm failure.**
- [ ] **Step 3: Implement `computeTargetShipDate`** (reuse `estimatedShipDate` from `lib/product-display.ts` for the actual date math).
- [ ] **Step 4: Run, confirm pass.**
- [ ] **Step 5: Write the failing integration tests for `placeOrder`** against the live database:
  - Rejects when `privacyConsent` is `false`, with no `Order` row created (query count before/after).
  - Places a real order for one available-now, in-stock variant: returns `ok: true`, decrements that variant's stock by the ordered quantity, creates one `OrderItem`, one `OrderStatusHistory` row with `toStatus: 'AWAITING_PAYMENT'`, an `orderNumber` matching `/^HW-\d{4}-\d{5}$/`.
  - Fails cleanly (`ok: false`) for a quantity greater than available stock, and does not decrement stock or create an order (verify via a fresh `prisma.productVariant.findUnique` and `prisma.order.count()` before/after).
  - **Concurrency:** two concurrent `placeOrder` calls for the same stock-1 variant — exactly one succeeds (`ok: true`), the other fails (`ok: false`), and the variant's final stock is `0`, never negative.
  - Applies the seeded `WELCOME5` affiliate's 5% discount when the code is given (case-insensitive — test with `'welcome5'` too), and ignores an unknown code without failing the order.
  - Uses the longest lead time among a mixed cart's items for `targetShipDate` (assert the stored `Order.targetShipDate`).
  - Every test that creates a real `Order` cleans it up afterward (`afterEach`/explicit delete) and restores any variant stock it decremented, the same pattern `lib/catalog.test.ts` uses for its throwaway DRAFT/deleted products.
- [ ] **Step 6: Run, confirm failure.**
- [ ] **Step 7: Implement `placeOrder`** in `lib/checkout.ts`, `'use server'` at the top of the file. Use `prisma.$transaction` with an interactive transaction callback so the stock check-and-decrement and the `OrderSequence` increment are atomic; for the stock check use a conditional `updateMany` (`where: { id: variantId, stock: { gte: quantity } }`) and check `count === 1` to detect the race safely under Postgres's default isolation, rather than a read-then-write race.
- [ ] **Step 8: Run, confirm all of `lib/checkout.test.ts` passes against the live database, including the concurrency test.**
- [ ] **Step 9: Commit**

```bash
git add lib/checkout.ts lib/checkout.test.ts
git commit -m "feat: add checkout computation and order-creation Server Action with stock reservation"
```

---

### Task 6: `/checkout` page

**Files:**
- Create: `app/checkout/page.tsx` (client component — reads `useCart()` and calls the `placeOrder` Server Action)

**Interfaces:**
- Consumes: `useCart()` (Task 3), `placeOrder` (Task 5), `formatPHP`.

- [ ] **Step 1: Implement `app/checkout/page.tsx`**: a form with contact fields (name/email/phone, all required), a delivery-method radio (Pickup — shows the address/hours from Global Constraints; Lalamove — shows city/province + contact-phone inputs and the "Lalamove only serves certain areas" note from spec 7.3), an affiliate/promo code text input, the required privacy-consent checkbox (unticked by default, submit disabled until checked) linking to `/privacy`, the optional marketing checkbox (unticked by default) linking to nothing extra, an order summary (cart items, subtotal — client-side display from the cart, labelled as an estimate), and a submit button that calls `placeOrder` with the cart's items, then on `{ok:true}` clears the cart and redirects to `/order/[publicId]`, or on `{ok:false}` shows `error` inline without clearing the cart.
- [ ] **Step 2: Redirect to `/cart` if the cart is empty** when this page loads (nothing to check out).
- [ ] **Step 3: Start the dev server and verify in the browser**: full checkout with an available-now item, pickup, no affiliate code; a second checkout with the `WELCOME5` code and confirm the discount shows; an attempt with the consent box unchecked confirms the submit button is disabled AND (via the browser's network tab or by temporarily removing the `disabled` attribute in devtools) that the server still rejects it — Review Focus 5.
- [ ] **Step 4: Commit**

```bash
git add app/checkout
git commit -m "feat: add /checkout page"
```

---

### Task 7: `/order/[publicId]` confirmation page

**Files:**
- Create: `app/order/[publicId]/page.tsx`

**Interfaces:**
- Consumes: `prisma` directly (a new small query, not worth adding to `lib/catalog.ts` which is product-catalog-scoped) — `prisma.order.findUnique({ where: { publicId }, include: { items: true, affiliate: true } })`.

- [ ] **Step 1: Implement `app/order/[publicId]/page.tsx`** (`export const instant = false;`, matching Phase 2's ruling for dynamic data routes): `notFound()` for an unknown `publicId`; otherwise render the order number, status (`Awaiting payment`), each line item, subtotal/discount/total, delivery method and details, target ship date, and a placeholder note: "Payment instructions will be sent to your email shortly" (Phase 4 replaces this with the actual GCash QR and upload form).
- [ ] **Step 2: Start the dev server and verify in the browser**: complete a real checkout from `/cart` through to this page and confirm every field matches what was submitted; visit a random UUID and confirm 404 content (status code may still be 200 per the Phase 2 Cache Components ruling — add the same `noindex` mitigation via `generateMetadata` if `instant = false` alone shows Partial Prerender for this route too).
- [ ] **Step 3: Run the full suite and build**

Run: `npm run test && npx tsc --noEmit && npm run build`

- [ ] **Step 4: Commit**

```bash
git add app/order
git commit -m "feat: add /order/[publicId] confirmation page"
```

---

## Self-review notes

- **Coverage:** cart (Tasks 3–4), checkout form + pickup/Lalamove + affiliate discount + estimated ship date + order creation + stock reservation (Tasks 5–6), confirmation page (Task 7) — all of spec 15 Phase 3's bullet.
- **Scope cuts, stated explicitly:** no `Customer` entity (contact fields live on `Order`; Phase 6 admin work), no affiliate referral-link cookie or dashboard or commission lifecycle (Phase 7; only the checkout code + discount, which is what Phase 3 itself asks for), no discount-code system beyond the affiliate code (spec's own open question A12 — "discount codes needed at launch?" — is unresolved), no GCash/payment UI on the confirmation page (Phase 4), no email sending (Phase 5).
- **Known framework limitation carried over from Phase 2:** `/order/[publicId]`'s unknown-id case will likely have the same Cache-Components soft-404 (200 status, correct content, `noindex` mitigation) documented there — Task 7 Step 2 checks for it and applies the same fix if needed, rather than rediscovering it.
