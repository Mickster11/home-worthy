# Home Worthy: Ecommerce Site Spec (v0.3 draft)

> **John, read this block first. Delete it before you paste into Claude Code.**
>
> v0.3 includes your latest answers: 5% affiliate commission with a 5% buyer discount, 10% on referred curation jobs, Lalamove delivery at the buyer's expense (LBC moved to phase 2), and a 25% consignment program for physical stores.
>
> Anything still tagged **[ASSUMPTION A#]** is a guess. Each one maps to a question in Section 17. Change the spec text to your answer, then delete the tag. Delivery is settled. The main open items are the stall number, map pin and days open (A22), the affiliate commission base (A15) and the tax question (A19).
>
> How to use it: create an empty folder, open Claude Code in it, and paste everything from "## 1. Goal" down. Ask it to work phase by phase (Section 15), not all at once.

---

## 1. Goal

Build a **custom** ecommerce website for **Home Worthy** at **homeworthy.ph**. Home Worthy is a Philippine home décor brand. Its first product line is **Casa Casera by Home Worthy**: handmade and curated pots, planters, urns and jars. Casa Casera also offers a **curation service**, where the team picks or designs pieces to fit a specific area of a client's home.

The site must:

1. Sell products online with a cart and checkout in Philippine pesos (₱).
2. Accept **GCash** payment through a **manual QR code + payment screenshot**, verified by admin.
3. Show each product as **available now** or **made to order with a lead time** (default 1 week).
4. Offer **store pickup** and **Lalamove delivery paid by the buyer**. (LBC nationwide shipping is phase 2.)
5. Send **email notifications** to the business and the customer at each order step.
6. Take **curation service requests** and track them through to a booked job.
7. Support **affiliate selling**: each affiliate gets a unique code and link, earns **5%** on online sales and **10%** on curation jobs they refer, and buyers using the code get **5% off**.
8. Support **consignment partners**: physical stores apply on the site to carry Home Worthy products and earn **25%** on what they sell.
9. Give the owner a simple **admin panel** for products, orders, customers, affiliates, consignment partners and curation leads, including a lightweight **CRM pipeline board** (a simpler take on Monday.com).
10. Be mobile-first, fast, and easy on the eyes.

Out of scope for phase 1: email marketing campaigns (stubbed only, see Section 13), LBC shipping and rate tables (phase 2, see 7.3), automatic payment gateway (designed for, not built, see Section 8.3), customer loyalty program, multi-currency, international shipping, marketplace sync (Shopee/Lazada).

---

## 2. Brand and sub-brand structure

- **Master brand:** "Home Worthy". Always written as two words with capital H and W. The domain is `homeworthy.ph`.
- **Home Worthy has no logo yet.** Use a **placeholder text wordmark**: "HOME WORTHY" in the heading serif, uppercase, letter-spaced about 0.2em, in `--hw-ink`. Put it in one component (`<Logo />`) and one SVG file (`/public/brand/home-worthy-logo.svg`) so the real logo can be swapped in one place later.
- **Sub-brand:** "Casa Casera by Home Worthy". It has its own collection and landing page at `/casa-casera`. Casa Casera keeps its existing **forest green** identity (from its Instagram logo) as a sub-brand accent: on its landing page, its product badges, and its collection tile.
- The data model must support **more sub-brands later** (a `brands` table with name, slug, logo, and accent color), not hard-coded.
- Casa Casera's existing tagline (from its Instagram bio): *"Every piece is created & curated to add beauty to your HOME."* Use it on the Casa Casera landing page.

---

## 3. Design direction

**Inspiration:** homeaspectsph.com (a Philippine décor shop on Shopify). Borrow its structure, then make it cleaner and more premium:

| Keep from Home + Aspects | Improve on it |
|---|---|
| Centered logo, simple top nav (Home, Collections, Custom/Styling, FAQs), search, account, cart | Fewer nav items, a sticky slim header, and a proper mobile drawer |
| Full-width hero slideshow | One strong hero image with a single call to action. No auto-rotating carousel (it hurts conversion and accessibility) |
| Product grid with name + ₱ price, sale price, "Sold out" badge | Larger images, 4:5 portrait ratio, a hover second image on desktop, consistent cropping, and an availability label (Section 7.1) |
| "Your Vision, Our Craft" bespoke section | A dedicated curation service page with a clear 4-step process and a request form |
| "Proudly made in the Philippines" story block | Keep it. It's a real selling point for handmade pieces |
| Testimonials | Real reviews only. Never ship placeholder review text (their live site has a leftover "Add customer reviews" placeholder) |
| Showroom/visit block in the footer | Keep it, using the shop's real pickup or bazaar location |

**Tone:** calm, natural, quiet luxury. Lots of white space. Photography does the work; UI stays out of the way.

**Mobile first:** design at 375px wide first, then scale up. Tap targets at least 44px. Sticky "Add to cart" bar on mobile product pages. Checkout fits on one scrolling page on mobile.

**Accessibility:** WCAG 2.1 AA contrast, alt text on every product image, keyboard navigable, visible focus states, no text baked into images.

---

## 4. Design tokens

**Home Worthy (placeholder master palette).** Warm ivory and charcoal with a muted bronze accent. It's neutral enough to sit under any future logo and doesn't clash with Casa Casera's green.

```css
:root {
  /* Home Worthy: master brand (placeholder until a real identity exists) */
  --hw-ivory:     #FAF8F4; /* page background */
  --hw-linen:     #F0ECE4; /* section backgrounds, cards */
  --hw-sand:      #DDD6CA; /* borders, dividers, input outlines */
  --hw-taupe:     #8C8478; /* muted text, captions */
  --hw-ink:       #2A2926; /* body text, logo, primary buttons */
  --hw-ink-soft:  #45433E; /* primary button hover */
  --hw-bronze:    #9A7B4F; /* accent: links on hover, small highlights, active nav underline */

  /* Casa Casera: sub-brand accent (sampled from its Instagram logo; confirm against the original file) */
  --cc-forest:      #2E4A1F;
  --cc-forest-dark: #1F3A11;
  --cc-cream:       #F1EFE6;

  /* States */
  --state-success: #3F7D4E;
  --state-warning: #B7862F; /* lead-time badge */
  --state-error:   #B3413A;
  --state-sale:    #A5553A;
}
```

- **Primary buttons:** `--hw-ink` background, `--hw-ivory` text. On Casa Casera pages, primary buttons use `--cc-forest`.
- **Typography:** headings in *Cormorant Garamond* (elegant serif); body and UI in *Inter*. Both are free on Google Fonts. Small caps letter-spaced labels for categories and badges.
- **Radius:** 2px (crisp, not bubbly). **Shadows:** almost none; use 1px borders in `--hw-sand`.
- Load fonts with `next/font` to avoid layout shift.
- Keep every color in Tailwind theme tokens so the real Home Worthy palette can replace these in one file.

---

## 5. Tech stack

- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS (tokens above mapped into the Tailwind theme).
- **Database:** PostgreSQL via **Supabase** (DB, auth for admin and affiliate logins, and storage for images). Prisma or Drizzle as the ORM.
- **Payments:** manual GCash (Section 8) behind a `PaymentProvider` interface so a gateway (PayMongo or Xendit) can be added later without rewriting checkout.
- **Email:** **Resend** (or Postmark) with React Email templates. Sending domain `homeworthy.ph`, with SPF, DKIM and DMARC set up.
- **Hosting:** **Vercel** for the app, Supabase for data **[ASSUMPTION A7]**.
- **Images:** Supabase Storage + `next/image`. Admin uploads auto-resize to WebP. **Payment screenshots and curation photos go in a private bucket**, served to admins only by signed URLs.
- **Analytics:** Vercel Analytics or Plausible (privacy-friendly, cookieless). No Meta Pixel unless John asks (it triggers consent requirements).
- **Testing:** Playwright for the checkout and payment-verification path; Vitest for pricing, stock, shipping, lead time and affiliate attribution logic.

All secrets in `.env.local` and Vercel env vars. Provide `.env.example`. Never commit keys.

---

## 6. Site map (public)

```
/                         Home
/shop                     All products (filter + sort)
/collections/[slug]       Collection (e.g. pots, planters, urns, jars, vases)
/casa-casera              Casa Casera by Home Worthy landing page
/products/[slug]          Product detail
/curation                 Curation service: process, gallery, request form
/about                    Brand story, made in the Philippines
/faq                      Ordering, payment, lead times, pickup & delivery, care, returns
/contact                  Contact form + location/bazaar schedule
/cart                     Cart
/checkout                 Checkout (guest)
/order/[publicId]         Order status + upload payment proof (link sent by email, no login)
/affiliates               Affiliate program info + application form
/affiliate                Affiliate dashboard (login by magic link)
/consign                  Consignment program info + store application form
/partner                  Consignment partner portal (login by magic link)
/privacy                  Privacy notice (Data Privacy Act)
/terms                    Terms of sale, returns, shipping, affiliate terms
```

### 6.1 Home page sections, in order
1. Slim announcement bar (e.g. "Now at The Junction, Carmelray" or "Pickup or Lalamove delivery available"). Editable in admin.
2. Hero: one large image, headline, one button ("Shop Casa Casera").
3. Shop by category: 4–6 tiles with images.
4. New arrivals / "Pot Drop": 8 products. Casa Casera's Instagram already uses "Pot Drop" for new batches, so keep that name.
5. Curation service teaser: image + 3 lines + "Request a curation" button.
6. "Handmade in the Philippines" story block.
7. Client photos / testimonials (only real ones, hidden if none exist).
8. Instagram link block: a static grid of 6 admin-chosen images linking to @casacaseraph. No live Instagram embed in phase 1 (it's slow and the API is restrictive).
9. Footer: logo, short blurb, nav links, contact, social links, location, "Become an affiliate" and "Carry our products in your store" links, newsletter stub (Section 13), privacy and terms links.

### 6.2 Product listing
- Grid: 2 columns on mobile, 3 on tablet, 4 on desktop.
- Card: image (4:5), second image on hover (desktop), name, price or "from ₱X" for variants, availability label (Section 7.1), badges: *Sold out*, *Sale*, *One of a kind*.
- Filters: category, brand (Home Worthy / Casa Casera), price range, size, color/finish, **availability (Available now / Made to order)**. Sort: featured, newest, price.

### 6.3 Product detail
- Image gallery with swipe on mobile and zoom on desktop.
- Name, brand line ("Casa Casera by Home Worthy"), price, variant picker (size/finish), quantity (hidden when stock is 1).
- **Availability line** right under the price (Section 7.1), plus an estimated ship date.
- Dimensions (H × W × opening diameter, in cm), weight, material, finish, drainage hole yes/no, indoor/outdoor.
- Care instructions.
- "Not sure it'll fit your space? Request a curation" link to `/curation` with the product pre-filled.
- Related products.

---

## 7. Commerce rules

- Currency: PHP only, displayed as `₱1,250.00`. Store money as **integer centavos**.
- Prices are **VAT-inclusive** **[ASSUMPTION A11]**. Show "Prices include VAT" if registered, or nothing if not.
- **Guest checkout only** in phase 1. No customer accounts (less friction, less personal data to protect). Customers find orders by the emailed link.
- **Order statuses:** `awaiting_payment → payment_submitted → paid → processing → ready → picked_up → completed` (`shipped`/`delivered` reserved for LBC in phase 2), plus `payment_rejected`, `cancelled` and `refunded`. Each change is logged with who made it and when.
- **Order numbers:** human-friendly, e.g. `HW-2026-00042`. The public order page uses a separate random id so order numbers can't be guessed.
- **Discount codes:** simple percentage or fixed amount, with an expiry date and usage limit **[ASSUMPTION A12]**. Affiliate codes can optionally carry a customer discount (Section 10).

### 7.1 Availability and lead time

Each product (overridable per variant) has an **availability type**:

| Availability | Admin setting | What the customer sees | Buyable when stock is 0? |
|---|---|---|---|
| **Available now** (default, untagged) | nothing to set | "Available now · ready in 1–3 days" | No, shows *Sold out* |
| **Made to order** (tagged) | toggle on "Made to order"; lead time in days pre-fills from the global default (**7 days**), editable per product | "Lead time: 1 week" (rendered from days: 7 → "1 week", 14 → "2 weeks", 10 → "10 days") | Yes, if "Allow orders at 0 stock" is on for that product |

- The global default lead time lives in **Admin → Settings** (starts at 7 days). Changing it updates every made-to-order product that hasn't been given its own value.
- "Ready in 1–3 days" for available-now items is also a setting (handling time).
- **Cart and checkout show an estimated ship date.** For a mixed cart, the estimate uses the **longest** lead time in the cart, and checkout says so: "Your order ships complete by about Dec 9 because it includes a made-to-order item." **[ASSUMPTION A20]** Orders are released complete, not split, because splitting means the buyer pays for two Lalamove trips.
- The lead-time clock starts when **payment is verified**, not when the order is placed.
- Admin order list shows the **target ship date** and highlights orders that are overdue.
- Admin can bulk-tag products as made to order from the product list.

### 7.2 Inventory
- Each variant has a stock count. Handmade one-offs have stock 1 and show "One of a kind".
- **Stock is reserved** when the order is placed (`awaiting_payment`), because payment is manual and slower than a gateway. If no payment proof is uploaded within the **payment window** (setting, default **24 hours**), the order is auto-cancelled, stock is released, and the customer gets an email. A reminder email goes out at the halfway point.
- If admin **rejects** a payment proof, stock stays reserved for another 24 hours while the customer re-uploads.

### 7.3 Pickup and delivery (Lalamove, buyer pays)

Phase 1 has **no shipping fee in the cart**. The order total is products only. The buyer pays for delivery separately, directly or through Home Worthy.

**Options at checkout:**
1. **Store pickup** (free) at **The Junction at Carmelray, Calamba, Laguna**, **10:00 AM – 8:00 PM**. Seed these into settings (editable in admin) with:
   - Address: `[UNIT/STALL NO. — John to fill in], The Junction at Carmelray, Calamba, Laguna`.
   - Hours: `10:00 AM – 8:00 PM`, days open: `[DAYS OPEN — John to fill in]` **[ASSUMPTION A22]**.
   - Google Maps pin link: placeholder until John adds it.
   Show the address, hours and map link on the checkout pickup option, the product page ("Pick up at The Junction, Carmelray"), the contact page, the footer, and the "Ready" email.
2. **Lalamove delivery, fee paid by the buyer.** Checkout shows: "Delivery is booked through Lalamove and the fee is paid by you. We'll message you when your order is ready."

**How the Lalamove trip is booked (confirmed by John): the buyer books and pays Lalamove themselves.**
- When the order is **ready**, the buyer gets a "Ready for pickup / delivery" email with the pickup address, pin location, contact number, the package's size and weight, and the **recommended Lalamove vehicle** (from the products' size classes: Small → Motorcycle, Medium → Sedan, Large → MPV/SUV, Oversize → Van or truck; mapping editable in settings).
- **The buyer books their own Lalamove** from The Junction at Carmelray to their address and pays Lalamove directly, within store hours (10 AM – 8 PM). Store staff mark the order `picked_up` with the driver's name/plate (optional) when it leaves.
- The ready email asks the buyer to put the order number in the Lalamove booking notes, and staff check that number before handing items to the driver.
- Home Worthy does **not** book or pay for Lalamove in phase 1. No delivery fee is charged on the site.
- At checkout, a delivery buyer gives their city/province and a contact number (no full address needed, since they book the trip). Show a note that Lalamove only serves certain areas; buyers outside those areas should choose pickup or message the shop.
- Each product still stores **size class, weight (kg) and packed dimensions (cm)**. They drive the vehicle recommendation now and LBC rates in phase 2.

**Phase 2: LBC nationwide shipping (stub only in phase 1):** keep a `ShippingMethod` abstraction with `pickup` and `lalamove_buyer_pays` implemented. In phase 2, add `lbc` with an admin rate table (zone × size class, PH province → zone mapping), oversize quote handling, and tracking-number emails, once Home Worthy has an LBC business account. Don't build the LBC rate table now.

### 7.4 Returns and breakage
Placeholder policy page text; John to supply the real policy. Breakage-on-arrival: the customer submits photos within 48 hours through the order page, which creates a ticket in admin.

---

## 8. Payments: manual GCash

### 8.1 Customer flow
1. Customer completes checkout (contact, delivery or pickup, consent checkboxes, optional affiliate code).
2. Order is created as `awaiting_payment`, stock is reserved, and the customer lands on `/order/[publicId]`, which shows:
   - The exact amount to pay, large and copyable.
   - The **GCash QR code** and account name (uploaded in Admin → Settings). On mobile, a "Save QR" button so they can open it in the GCash app.
   - Instructions: "Put your order number HW-2026-00042 in the GCash message."
   - The payment deadline (countdown).
   - Upload form: **payment screenshot** (JPG/PNG/HEIC, max 10 MB) + **GCash reference number** (13 digits, validated) + amount paid.
3. The same instructions and link go out in the "Order received, please pay" email, so the customer can pay later.
4. On upload, the order becomes `payment_submitted`, the customer gets "We received your payment proof", and admin gets "Payment to verify".

### 8.2 Admin verification
- **Payments to verify** queue on the admin dashboard, oldest first, with a count badge.
- Each item shows the screenshot (zoomable), reference number, amount entered vs order total, and time submitted.
- Automatic warnings:
  - Amount doesn't match the order total.
  - **Duplicate reference number** already used on another order.
  - Same screenshot file uploaded before (compare a file hash).
- Admin clicks **Confirm** (order becomes `paid`, the lead-time clock starts, emails go out, affiliate commission is created as pending) or **Reject** with a reason picked from a list (amount wrong, reference not found, unreadable) plus a note. The customer gets an email asking them to re-upload.
- Banner on the verification screen: *"Screenshots can be edited. Check the GCash app for this reference number and amount before confirming."*
- Every confirm and reject is in the audit log.

### 8.3 Ready for a gateway later
Build a `PaymentProvider` interface (`createPayment`, `handleProof` or `verifyWebhook`, `refund`). Implement `ManualGcashProvider` now. A `PayMongoProvider` can be added later behind a settings toggle with no checkout redesign. Recommend switching when manual verification starts taking real time each day.

---

## 9. Email notifications

Sent with Resend from `orders@homeworthy.ph` (reply-to: the shop's monitored inbox). Branded HTML templates with a plain-text version.

| Trigger | To customer | To admin |
|---|---|---|
| Order placed | "Order received, please pay": amount, QR, deadline, order page link | (none) |
| Payment reminder (halfway through window) | Reminder with link | (none) |
| Payment proof uploaded | "We received your payment proof" | "Payment to verify: HW-…" |
| Payment confirmed | Order confirmation: items, total, estimated ship date, delivery or pickup details | "New paid order HW-…" with summary and admin link |
| Payment rejected | Reason + re-upload link | (none) |
| Order auto-cancelled (no payment) | Notice | Daily digest line |
| Ready for pickup / delivery | Pickup address, map pin, hours, recommended Lalamove vehicle, package size and weight | (none) |
| Picked up | "Your order has left the store" | (none) |
| Order overdue vs target ship date | (none) | Daily digest |
| Cancelled / refunded | Notice | (none) |
| Curation request submitted | "We got your request. Here's what happens next." | "New curation lead" |
| Affiliate application | "Thanks for applying" | "New affiliate application" |
| Affiliate approved | Welcome with code, link, and dashboard login | (none) |
| Affiliate commission paid | Payout notice with amount and GCash reference | (none) |
| Consignment application | "Thanks for applying" | "New consignment application" |
| Consignment monthly statement | Statement: items sold, sales, 25% commission, amount due to Home Worthy | Copy |
| Contact form | Auto-reply | Message copy |
| Low stock (≤ threshold) | (none) | Daily digest |

Admin notification recipients are configurable in admin settings (multiple emails allowed). **[ASSUMPTION A13]** Email only in phase 1. SMS or Viber alerts would be a phase 2 add-on.

All emails are logged (`email_log` table: type, recipient, status, provider id) so failed sends are visible in admin.

---

## 10. Affiliate program

### 10.1 How affiliates are identified
Each approved affiliate gets **one unique code**, e.g. `MARIA10` (admin can set it, or the system generates one from the name). The code works two ways, because many sales here will come from Instagram, Facebook and chat, where links often get lost:

1. **Referral link:** `homeworthy.ph/?ref=MARIA10` or `homeworthy.ph/r/MARIA10` (works on any page, including product pages). The visit is stored in a first-party cookie.
2. **Code at checkout:** an "Affiliate or promo code" field. Typing the code credits the affiliate even with no cookie.

### 10.2 Attribution rules **[ASSUMPTION A16]**
- **Cookie window: 30 days**, stored in a first-party `hw_ref` cookie (setting).
- **Last touch wins:** a newer referral link replaces an older one. A code typed at checkout beats the cookie.
- The affiliate is saved **on the order** at checkout time, so later cookie changes don't move credit.
- **No self-referral:** if the order email or phone matches the affiliate's own, no commission. Admin sees a flag.
- One affiliate per order.
- Log clicks (code, landing page, timestamp, hashed IP, user agent) for click counts and fraud checks. Don't store raw IPs.

### 10.3 Commission **[ASSUMPTION A15]**
- **Online orders: 5% commission** (default rate in settings, with a per-affiliate override).
- **Buyer discount: 5% off** the merchandise subtotal when the affiliate's code or link is used. It's applied automatically for link visitors and shown in the cart as "MARIA10: 5% off".
- **Commission base:** the merchandise subtotal **after** the 5% buyer discount, excluding any delivery fees. Example: ₱10,000 of products → buyer pays ₱9,500 → affiliate earns ₱475. **[ASSUMPTION A15]**
- The affiliate discount **doesn't stack** with other discount codes; the bigger discount applies and commission still goes to the affiliate. **[ASSUMPTION A15]**
- **Curation jobs: 10% commission** on the value of the won job (custom order total, excluding delivery and any site-visit fee). Credited when the curation form was submitted with the code or while the referral cookie was active, or when admin attributes the lead manually. Commission is created when the custom order is paid. **[ASSUMPTION A17]**
- Buyer discount on curation jobs: **none by default** (curation pricing is quoted case by case). **[ASSUMPTION A17]**

### 10.4 Commission lifecycle **[ASSUMPTION A18]**
`pending` (order paid) → `approved` (automatically **7 days after the order is marked delivered or picked up**, the return/breakage window) → `paid` (admin records a payout).
- Cancelled, refunded or rejected orders set the commission to `void`. Partial refunds reduce it.
- Admin can manually adjust a commission with a required note (audit logged).

### 10.5 Payouts **[ASSUMPTION A19]**
- **Manual, monthly.** Admin → Affiliates → Payouts lists approved, unpaid commissions per affiliate, with a minimum payout threshold (setting, placeholder ₱500).
- Admin sends money by GCash outside the system, then clicks **Mark paid** and enters the GCash reference. The affiliate gets an email and the commissions become `paid`.
- CSV export of payouts for bookkeeping.

### 10.6 Affiliate onboarding
- `/affiliates` explains the program and has an application form: name, email, mobile, social links/audience, how they plan to promote, **GCash number for payouts**, agreement to affiliate terms and the privacy notice.
- Admin approves or rejects. Approved affiliates get a welcome email with their code and link.
- Affiliate statuses: `pending`, `active`, `paused`, `terminated`. Paused or terminated codes stop earning but keep their history.
- Admin can also create an affiliate directly (e.g. an interior designer partner) without an application.

### 10.7 Affiliate dashboard (`/affiliate`)
Login by **magic link** to the email on file (no passwords). Shows:
- Their code and link with copy buttons, plus a link builder for any product page.
- Clicks, orders, conversion rate for the last 30 days and all time.
- Commission list with status (pending / approved / paid / void) and order number only. **Never show customer names, addresses or contact details** to affiliates.
- Payout history.
- Optional: a downloadable media kit (admin-uploaded product photos).

### 10.8 Admin
- Affiliates list: status, code, rate, clicks, orders, sales, commission owed.
- Affiliate detail: profile, orders credited, commissions, payouts, notes.
- Orders show the credited affiliate; admin can change it with a note.
- Report: affiliate sales by month.

### 10.9 Consignment partners (physical stores)

Confirmed by John: a **physical store** (café, boutique, plant shop, showroom) applies through the website to **carry Home Worthy products on consignment**. Home Worthy supplies the stock, the store sells it in person, and the store **keeps 25% of each sale** and remits 75% to Home Worthy. Unsold items stay Home Worthy's property and can be pulled back.

**Public side:**
- `/consign` explains the program (how it works, 25% commission, who pays delivery of stock, how settlement works) and has an application form: store name, business type, address and map pin, photos of the space, contact person, email, mobile, foot traffic estimate, DTI/SEC or business permit number (optional), GCash or bank details for settlement, agreement to consignment terms and the privacy notice.
- Applications land in admin and in the CRM board as a **Consignment Lead** card.

**Inventory by location:**
- Add **stock locations**: the main store/warehouse (sellable online) plus one location per consignment partner. Only the main location's stock counts as available on the website.
- **Stock transfers:** admin records items sent to a partner (draft → sent → received). Printable delivery receipt for the partner to sign.
- Items at a partner location show in admin as "On consignment at <Store>".

**Recording sales:**
- **Partner portal** (`/partner`, magic link login): shows the items currently on consignment, and lets the partner **report sales** (item, qty, sale date, price sold) and returns or damage. Admin can also enter sales for partners who send reports by chat.
- Reported sales reduce the partner's stock and create a **consignment sale** with: gross amount, partner commission (25%, per-partner override allowed), and amount due to Home Worthy (75%).

**Settlement (monthly):**
- Statement per partner per month: opening stock, items received, sold, returned, damaged, closing stock, gross sales, 25% commission, **amount due to Home Worthy**.
- Admin marks the statement **settled** when the partner's payment arrives (GCash reference). Overdue statements show on the dashboard.
- **Stock count reconciliation:** admin can record a physical count; differences are flagged as shrinkage for follow-up.

**Rules to put in the consignment terms (John to confirm):** who pays to deliver stock to the store, who is liable for breakage or theft while on display, minimum consignment period, the store must sell at Home Worthy's listed price, and settlement due date.

---

## 11. Curation service

**[ASSUMPTION A5]** Phase 1 is **request-based, not instant online booking**:

1. Client fills the form at `/curation`: name, email, mobile, city/area, type of space (living room, entryway, garden, lanai, office, commercial), rough dimensions, style preferences, budget range, preferred contact method, up to 5 photos of the space, optional product references, optional affiliate/referrer code, and consent checkboxes.
2. A lead is created in the CRM at stage **New Request**, and emails go to both sides.
3. The team contacts the client and schedules a consult (virtual or on-site) outside the site. An optional "Book a call" link to a Calendly/Cal.com page can be set in admin.
4. The team sends a proposal/quote. **[ASSUMPTION A14]** Any design or site-visit fee is collected through a custom order with the GCash QR flow, not through the cart.
5. When the job is won, admin converts the lead into a **custom order** with line items, which then follows the normal order, payment and shipping flow.

The `/curation` page also shows: the 4-step process, a before/after or client-photo gallery (admin managed), FAQs, and service areas.

---

## 12. Admin panel and CRM

Route `/admin`, protected by Supabase Auth (email + password with **mandatory 2FA**). Roles: **Owner** (everything, including settings, payouts and users) and **Staff** (products, orders, payment verification, leads; no settings, payouts or data export). **[ASSUMPTION A4]**

### 12.1 Admin sections
- **Dashboard:** payments to verify (top, with badge), orders to prepare and their target dates, overdue orders, orders waiting for pickup, new leads, affiliate and consignment applications, overdue consignment settlements, today's and the month's sales, low stock.
- **Products:** create/edit, variants, prices, stock, **availability type and lead time**, size class, weight, packed dimensions, images (drag to reorder, alt text required), brand, collections, status (draft/active/archived), SEO title and description. Bulk actions (tag made to order, change collection). CSV import/export.
- **Collections & brands:** names, slugs, hero images, sort order, brand logo and accent color.
- **Orders:** list with filters by status, date, payment, affiliate; detail view with payment proof, status change, internal notes, "Mark ready" (sends the pickup/Lalamove email), "Mark picked up" (optional driver name/plate), refund record, printable packing slip.
- **Payments to verify:** queue described in 8.2.
- **Customers:** auto-created from orders and leads (matched by email). Order history, lifetime spend, leads, notes, tags (VIP, designer, reseller), marketing consent status.
- **Affiliates:** Section 10.8.
- **Consignment:** partners, applications, stock locations, transfers, reported sales, monthly statements and settlement (Section 10.9).
- **CRM board:** see 12.2.
- **Content:** announcement bar, home hero, featured products, testimonials, Instagram grid images, FAQ entries, curation gallery.
- **Settings:** business info, pickup address and hours, GCash QR + account name, payment window, handling time, default lead time, size class → Lalamove vehicle mapping, notification emails, affiliate defaults (5% rate, 5% buyer discount, 10% curation rate, cookie days, approval delay, payout minimum), consignment defaults (25% rate, settlement day), Calendly link, low-stock threshold.
- **Audit log:** who changed what and when.

### 12.2 CRM board (a simpler Monday.com)
A small built-in CRM, because order, lead and affiliate data already live in this database.

- **Kanban board** for curation leads, custom orders and consignment leads (filter by lead type). Default columns (editable): *New Request → Contacted → Consult Scheduled → Proposal Sent → Won → In Production → Delivered → Lost*.
- Drag cards between columns. Each card shows client name, space type, budget, owner (assigned staff), due date, days in stage, and referring affiliate if any.
- Card detail: all form data and photos, linked customer, activity timeline (stage changes, notes, emails sent), tasks with due dates, attachments, and a "Convert to custom order" button.
- **Table view** of the same data with sorting, filters and CSV export.
- "My tasks due today" on the dashboard.
- **Not** in scope: automations, a custom fields builder, time tracking, multiple boards.

---

## 13. Email marketing (phase 2, stub only)

Phase 1 only does the groundwork:
- Footer and checkout have an **unticked** "Email me about new pot drops and offers" checkbox. Store `marketing_consent`, `consent_at`, `consent_source` and the policy version on the customer.
- An `/unsubscribe/[token]` route that sets consent to false.
- Admin can export opted-in contacts as CSV.
- A `MarketingProvider` interface with no implementation yet. In phase 2, connect a tool such as Brevo, MailerLite or Resend Broadcasts, rather than building campaign sending yourself.

Do not build campaign sending, segments or templates in phase 1.

---

## 14. Data privacy (Philippine Data Privacy Act of 2012, RA 10173)

The site collects names, addresses, phone numbers, emails, **GCash payment screenshots** (which can show names and mobile numbers), home photos (curation requests), **affiliate payout details** and **consignment partner business details**. Build these in:

- **Privacy notice** at `/privacy`: what is collected, why, who it's shared with (Resend, Supabase/Vercel as processors), how long it's kept, rights of data subjects (access, correction, erasure, objection), the referral cookie, and the contact of the **Data Protection Officer**. **[ASSUMPTION A8]** John supplies the DPO name and email; placeholder until then.
- **Consent:** a required checkbox at checkout, on the curation form, on the affiliate application and on the consignment application ("I agree to the Privacy Notice"), and a **separate optional** marketing checkbox. Never pre-tick.
- **Data minimisation:** guest checkout, no birthdays or IDs, and affiliates never see customer personal data.
- **Security:** HTTPS everywhere, admin 2FA, row-level security in Supabase, payment screenshots and curation photos in a **private** bucket with signed URLs, rate limiting and a honeypot or Cloudflare Turnstile on public forms and uploads.
- **Data subject requests:** admin can export or anonymise a customer's or affiliate's data. Anonymising keeps order totals and commissions for accounting but removes personal fields.
- **Retention defaults [ASSUMPTION A8]:** payment screenshots deleted 12 months after the order completes (keep the reference number); curation photos deleted 12 months after a lead closes; order records kept as long as tax rules require.
- **Cookies:** essential cookies (cart, admin session), the `hw_ref` affiliate cookie (disclosed in the privacy notice), and cookieless analytics. If marketing pixels are added later, add a consent banner first.

---

## 15. Build phases for Claude Code

Work through these in order. Finish, test and commit each before starting the next. Show me the result after each phase.

1. **Foundation:** Next.js + TypeScript + Tailwind, design tokens, fonts, placeholder `<Logo />`, layout (header, mobile drawer, footer), Supabase connection, DB schema and migrations, seed data with **placeholder images** and a mix of available-now and made-to-order products.
2. **Catalog:** home, shop, collection, Casa Casera landing, product detail with availability and lead time labels, search, filters.
3. **Cart & checkout:** cart (persisted in a cookie/localStorage), checkout form, pickup or Lalamove (buyer pays), affiliate code and 5% discount, estimated ready date, order creation, stock reservation.
4. **Manual GCash payments:** order page with QR and proof upload, payment window and auto-cancel job, admin verification queue with duplicate and amount checks.
5. **Emails:** templates and all triggers in Section 9, email log, scheduled jobs (reminders, auto-cancel, digests) via Vercel Cron.
6. **Admin:** auth + 2FA, dashboard, products (including availability bulk actions), orders (ready/picked-up flow, packing slips), customers, content, settings, audit log.
7. **Affiliates & consignment:** referral links and cookie, checkout code field, attribution, 5%/10% commission lifecycle, payouts, application forms, affiliate dashboard; then stock locations, transfers, partner portal, sale reporting, monthly statements and settlement.
8. **Curation + CRM:** curation page and form, private photo storage, CRM board and table views, convert-to-order.
9. **Privacy & polish:** privacy/terms/affiliate terms pages, consent capture, data export/anonymise, retention cleanup job, SEO (metadata, sitemap.xml, robots.txt, Open Graph images, product structured data), 404/500 pages, performance pass (Lighthouse mobile ≥ 90), accessibility pass.
10. **Launch checklist:** connect `homeworthy.ph` on Vercel, email DNS (SPF/DKIM/DMARC), upload the real GCash QR, fill in the unit/stall number, map pin and days open for The Junction at Carmelray, swap placeholder images for real ones, place a real end-to-end test order, set up database backups.

### 15.1 Placeholder images and how to replace them
- In phases 1–9 use neutral placeholders: solid `--hw-linen` blocks with the product name, or royalty-free pot and interior images from Unsplash with credits kept in `/public/placeholders/CREDITS.md`. **Do not scrape or hotlink images from Instagram** (Instagram blocks it, the CDN links expire, and it breaks Instagram's terms).
- All product images are uploaded through **Admin → Products → Images**, so swapping a photo needs no code change.
- For site imagery (hero, category tiles, about, curation gallery), create a `/content-images/` folder with a `README.md` listing each slot, the file name it expects, and the recommended size (e.g. `hero-desktop.jpg` 2400×1350, `hero-mobile.jpg` 1080×1350, category tiles 1200×1500). Admin → Content also allows replacing these.
- Provide a script `npm run images:import -- ./my-photos` that takes a folder of JPG/PNG files named `<product-slug>-1.jpg`, `<product-slug>-2.jpg`, compresses them to WebP and attaches them to matching products.
- When the real Home Worthy logo exists: replace `/public/brand/home-worthy-logo.svg` and update the tokens in the Tailwind theme. Nothing else should need to change.

### 15.2 Data model (starting point)
`brands`, `collections`, `products` (incl. `availability_type`, `lead_time_days` nullable = use default, `allow_backorder`, `size_class`, `weight_kg`, packed dimensions), `product_variants` (same availability overrides), `product_images`, `product_collections`, `customers`, `addresses`, `orders` (incl. `target_ship_date`, `affiliate_id`, `affiliate_source` link|code), `order_items`, `order_status_history`, `payment_proofs` (screenshot path, file hash, reference number, amount, status, reviewed_by, reason), `shipping_methods` (pickup, lalamove_buyer_pays; lbc in phase 2), `discount_codes`, `affiliates`, `affiliate_clicks`, `affiliate_commissions` (source: order | curation), `affiliate_payouts`, `stock_locations`, `inventory_levels` (variant × location), `stock_transfers`, `stock_transfer_items`, `consignment_partners`, `consignment_sales`, `consignment_statements`, `leads`, `lead_stages`, `lead_activities`, `lead_tasks`, `lead_attachments`, `admin_users`, `audit_log`, `email_log`, `site_content`, `settings`. UUID primary keys, `created_at`/`updated_at` everywhere, soft delete for products, customers, affiliates and consignment partners.

### 15.3 Engineering rules
- Server-side price, discount, stock and commission calculation. Never trust values from the browser.
- Stock reservation and release run in database transactions so a one-of-a-kind item can't be sold twice.
- Scheduled jobs are idempotent (safe to run twice).
- Every admin mutation writes to the audit log.
- Zod validation on every form and API input; file uploads checked for type and size.
- Keep the provider interfaces (payments, email, marketing) so vendors can be swapped.
- Write a `README.md` explaining setup, env vars, how to run locally, and how to deploy.

---

## 16. Decisions made (v0.3)

| # | Decision |
|---|---|
| Q1 | **Custom build** (not Shopify). |
| Q3 | **Manual GCash QR + screenshot** for now; gateway-ready interface. |
| Lead time | Per-product **made-to-order** tag, default **1 week**; untagged means available now. |
| Q6 | **Pickup at The Junction at Carmelray (10 AM – 8 PM) + Lalamove booked and paid by the buyer** in phase 1. LBC moves to **phase 2** (no LBC business account yet). |
| Q10 | **No Home Worthy logo or palette yet**: placeholder wordmark and neutral palette. |
| New | **Affiliate selling** with a unique code and link per affiliate. |
| Affiliates | **5%** commission on online sales, **5%** buyer discount with the code, **10%** commission on referred curation jobs. |
| Consignment | Physical stores apply to carry Home Worthy products and keep **25%** of what they sell (75% remitted to Home Worthy). |

---

## 17. Open questions (answer these, then update the [ASSUMPTION] tags)

**Affiliates (new)**
- **A15 Commission base:** Affiliates earn 5% on the subtotal **after** the buyer's 5% discount (my assumption). Is that right, or 5% of the full price? And when a buyer has another promo code, should the bigger discount win (my assumption)?
- **A16 Attribution:** Is 30 days of credit after a click right? Should a typed code beat a link (my assumption)?
- **A17 Curation jobs:** 10% is on the won job value excluding delivery and site-visit fees (my assumption). Does the client get a discount too (I assumed no)? A big styling job could mean a large payout, so you could set a cap per job.
- **A18 Approval delay:** OK to hold commission until 7 days after delivery, so broken or returned items don't get paid out?
- **A19 Payouts:** Monthly by GCash with a ₱500 minimum? **Taxes:** affiliate and consignment commissions may be subject to withholding tax and you may need affiliates' TINs. Please check with your accountant. It's a business question, but it decides what the application form collects.
- **Who approves affiliates?** Open applications (my assumption) or invite-only?

**Consignment (new)**
- **Consignment terms:** Who pays to bring stock to the store, and who covers breakage or theft on display? Monthly settlement OK?

**Delivery and operations**
- **A22 Pickup details:** Unit or stall number at The Junction at Carmelray, its Google Maps pin, and which days it's open (10 AM – 8 PM).
- **A20 Mixed carts:** Is releasing everything together when the made-to-order item is ready OK? Or do customers expect available items first?
- **Payment window:** Is 24 hours to pay before a one-of-a-kind item is released right?

**Still open from v0.1**
- **A4:** Just you in the admin, or staff too?
- **A5 / A14:** Request form + manual scheduling enough for curation? Any consultation or site-visit fee? Service areas?
- **A7:** Monthly budget for hosting and email (Vercel + Supabase paid tiers run roughly USD 25–45/month combined; check current pricing)? Do you already own `homeworthy.ph`?
- **A8:** Who is the Data Protection Officer? Are the 12-month retention defaults OK?
- **A11:** VAT-registered? Do you need BIR-compliant receipts for online orders?
- **A12:** Discount codes needed at launch?
- **A13:** Email-only notifications OK for phase 1?
- **Photos:** Are all Instagram photos your own? Client, collab or photographer shots need permission. Use originals, not screenshots.
- **Catalog size:** Roughly how many products at launch, and how many are one-of-a-kind?

---

## 18. Facts used in this draft (and their sources)

- Home + Aspects (homeaspectsph.com) runs on Shopify. Nav: Home, Collections, Custom Creations, Styling, FAQs. Sections include a hero slideshow, pottery grid, collection links, testimonials, a bespoke "Your Vision, Our Craft" block, "Proudly made in the Philippines", rewards sign-up, and a Pasig showroom block. Categories: Pottery, Lamps, Marble, Sculpture, Botanica, Accessories.
- Casa Casera Instagram (@casacaseraph), public view only (Instagram blocks the rest without login): logo is a cream "Casa Casera" script on deep forest green; posts show textured off-white and raw-finish pots, ribbed planters, jars and urns styled with greenery; highlights are Client Photos, Collab, Bazaar, Work in Progress, How to Order, and Available ("Pot Drop"); current posts mention a weekly shop schedule at The Junction, Carmelray.
- From John: custom build; manual GCash QR + screenshot; 1-week lead time tag for some products; Lalamove at buyer's expense now, LBC in phase 2; no Home Worthy logo yet; affiliate selling with unique identifiers at 5% (+5% buyer discount) and 10% on curation jobs; 25% consignment commission for physical stores.
- Not seen (needs John): product names, prices, sizes, pickup address, consignment terms, curation pricing.
