'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/components/cart/CartProvider';
import { placeOrder } from '@/lib/actions/place-order';
import { formatPHP } from '@/lib/money';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clear, isHydrated } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'PICKUP' | 'LALAMOVE_BUYER_PAYS'>('PICKUP');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [deliveryProvince, setDeliveryProvince] = useState('');
  const [affiliateCode, setAffiliateCode] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Wait for the cart to finish loading from localStorage before deciding
    // it's empty — items is always [] on first render by design (see
    // CartProvider), so checking this before isHydrated would bounce every
    // visit to /checkout straight back to /cart, even with a real cart.
    if (isHydrated && items.length === 0 && !submitting) {
      router.replace('/cart');
    }
  }, [isHydrated, items.length, submitting, router]);

  const subtotalCentavos = items.reduce((sum, item) => sum + item.priceCentavos * item.quantity, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result = await placeOrder({
        items: items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
        customerName,
        customerEmail,
        customerPhone,
        deliveryMethod,
        deliveryCity: deliveryMethod === 'LALAMOVE_BUYER_PAYS' ? deliveryCity : undefined,
        deliveryProvince: deliveryMethod === 'LALAMOVE_BUYER_PAYS' ? deliveryProvince : undefined,
        affiliateCode: affiliateCode.trim() || undefined,
        privacyConsent,
        marketingConsent,
      });

      if (result.ok) {
        // Deliberately leave submitting=true and skip the finally-style
        // reset here: setting it back to false would make the empty-cart
        // (clear() just ran) redirect effect fire and race router.push
        // with a router.replace('/cart') during the navigation away.
        clear();
        router.push(`/order/${result.publicId}`);
        return;
      }

      setError(result.error);
      setSubmitting(false);
    } catch {
      // placeOrder itself always resolves with {ok:false} on a server-side
      // error, but the Server Action *call* (the network round-trip) can
      // still reject on its own — a dropped connection, for instance. Either
      // way, the button must not stay stuck on "Placing order..." forever.
      setError('Something went wrong placing your order. Please try again.');
      setSubmitting(false);
    }
  }

  if (items.length === 0) return null;

  return (
    <div className="mx-auto max-w-[900px] px-5 py-10">
      <h1 className="mb-8 font-serif text-3xl font-semibold text-hw-ink">Checkout</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-sm uppercase tracking-wide text-hw-taupe">Contact</legend>
          <input
            type="text"
            required
            placeholder="Full name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="h-12 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
          />
          <input
            type="email"
            required
            placeholder="Email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            className="h-12 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
          />
          <input
            type="tel"
            required
            placeholder="Mobile number"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="h-12 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
          />
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-sm uppercase tracking-wide text-hw-taupe">Pickup or delivery</legend>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="radio"
              name="deliveryMethod"
              checked={deliveryMethod === 'PICKUP'}
              onChange={() => setDeliveryMethod('PICKUP')}
              className="mt-1"
            />
            <span>
              <span className="text-hw-ink">Store pickup (free)</span>
              <br />
              <span className="text-hw-taupe">The Junction at Carmelray, Calamba, Laguna — 10:00 AM – 8:00 PM</span>
            </span>
          </label>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="radio"
              name="deliveryMethod"
              checked={deliveryMethod === 'LALAMOVE_BUYER_PAYS'}
              onChange={() => setDeliveryMethod('LALAMOVE_BUYER_PAYS')}
              className="mt-1"
            />
            <span>
              <span className="text-hw-ink">Lalamove delivery, fee paid by you</span>
              <br />
              <span className="text-hw-taupe">
                We&apos;ll message you when your order is ready to book. Lalamove only serves certain areas —
                if you&apos;re outside them, choose pickup or message us.
              </span>
            </span>
          </label>

          {deliveryMethod === 'LALAMOVE_BUYER_PAYS' && (
            <div className="ml-7 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                required
                placeholder="City"
                value={deliveryCity}
                onChange={(e) => setDeliveryCity(e.target.value)}
                className="h-12 flex-1 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
              />
              <input
                type="text"
                required
                placeholder="Province"
                value={deliveryProvince}
                onChange={(e) => setDeliveryProvince(e.target.value)}
                className="h-12 flex-1 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
              />
            </div>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm uppercase tracking-wide text-hw-taupe">Affiliate or promo code</legend>
          <input
            type="text"
            placeholder="Optional"
            value={affiliateCode}
            onChange={(e) => setAffiliateCode(e.target.value)}
            className="h-12 rounded-[2px] border border-hw-sand bg-hw-ivory px-3"
          />
        </fieldset>

        <div className="flex flex-col gap-4 border-t border-hw-sand pt-6">
          <h2 className="font-serif text-xl font-semibold text-hw-ink">Order summary</h2>
          {items.map((item) => (
            <div key={item.variantId} className="flex justify-between text-sm">
              <span className="text-hw-ink-soft">
                {item.name} × {item.quantity}
              </span>
              <span className="text-hw-ink">{formatPHP(item.priceCentavos * item.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-hw-sand pt-3 text-base">
            <span className="text-hw-ink">Subtotal (estimate)</span>
            <span className="text-hw-ink">{formatPHP(subtotalCentavos)}</span>
          </div>
          <p className="text-xs text-hw-taupe">
            The final total, including any affiliate discount, is confirmed on the next page.
          </p>
        </div>

        <fieldset className="flex flex-col gap-3">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              required
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              className="mt-1 h-[18px] w-[18px]"
            />
            <span>
              I agree to the <Link href="/privacy" className="border-b border-hw-ink">Privacy Notice</Link>.
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => setMarketingConsent(e.target.checked)}
              className="mt-1 h-[18px] w-[18px]"
            />
            <span>Email me about new pot drops and offers.</span>
          </label>
        </fieldset>

        {error && <p className="text-sm text-state-error">{error}</p>}

        <button
          type="submit"
          disabled={!privacyConsent || submitting}
          className="h-12 rounded-[2px] bg-hw-ink text-sm tracking-wide text-hw-ivory hover:bg-hw-ink-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </div>
  );
}
