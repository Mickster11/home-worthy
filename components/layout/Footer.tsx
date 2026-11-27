import Link from 'next/link';
import { Logo } from '@/components/Logo';

export function Footer() {
  return (
    <footer className="mt-auto bg-hw-ink text-hw-sand">
      <div className="mx-auto flex max-w-[1360px] flex-wrap gap-10 px-5 py-14">
        <div className="flex flex-1 flex-col gap-3" style={{ flexBasis: 260 }}>
          <Logo className="h-5 brightness-0 invert" />
          <p className="max-w-[280px] text-sm text-hw-taupe">
            Handmade and curated home décor, made and sourced in the Philippines.
          </p>
        </div>

        <nav aria-label="Shop" className="flex flex-1 flex-col" style={{ flexBasis: 160 }}>
          <span className="mb-2 text-xs uppercase tracking-wide text-hw-taupe">Shop</span>
          <Link href="/shop" className="py-1 text-sm hover:text-hw-ivory">All products</Link>
          <Link href="/collections" className="py-1 text-sm hover:text-hw-ivory">Collections</Link>
          <Link href="/casa-casera" className="py-1 text-sm hover:text-hw-ivory">Casa Casera</Link>
          <Link href="/curation" className="py-1 text-sm hover:text-hw-ivory">Curation service</Link>
        </nav>

        <nav aria-label="Partner with us" className="flex flex-1 flex-col" style={{ flexBasis: 180 }}>
          <span className="mb-2 text-xs uppercase tracking-wide text-hw-taupe">Partner with us</span>
          <Link href="/affiliates" className="py-1 text-sm hover:text-hw-ivory">Become an affiliate</Link>
          <Link href="/consign" className="py-1 text-sm hover:text-hw-ivory">Carry our products in your store</Link>
          <Link href="/faq" className="py-1 text-sm hover:text-hw-ivory">FAQs</Link>
          <Link href="/contact" className="py-1 text-sm hover:text-hw-ivory">Contact</Link>
        </nav>

        <div className="flex flex-1 flex-col gap-2" style={{ flexBasis: 220 }}>
          <span className="text-xs uppercase tracking-wide text-hw-taupe">Visit us</span>
          <p className="text-sm leading-relaxed">
            The Junction at Carmelray
            <br />
            Calamba, Laguna
            <br />
            10:00 AM – 8:00 PM
          </p>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 border-t border-hw-ink-soft px-5 py-6">
        <span className="text-xs text-hw-taupe">© Home Worthy</span>
        <div className="flex gap-5">
          <Link href="/privacy" className="text-sm hover:text-hw-ivory">Privacy</Link>
          <Link href="/terms" className="text-sm hover:text-hw-ivory">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
