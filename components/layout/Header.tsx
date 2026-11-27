'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { MobileDrawer } from './MobileDrawer';
import { useCart } from '@/components/cart/CartProvider';

const NAV_LINKS = [
  { href: '/shop', label: 'Shop' },
  { href: '/collections', label: 'Collections' },
  { href: '/casa-casera', label: 'Casa Casera' },
  { href: '/curation', label: 'Curation' },
  { href: '/faq', label: 'FAQs' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalQuantity } = useCart();

  return (
    <header className="sticky top-0 z-20 border-b border-hw-sand bg-hw-ivory">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-4">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-[2px] text-hw-ink hover:bg-hw-linen md:hidden"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <Link href="/" className="flex-1 text-center md:flex-none">
          <Logo className="mx-auto h-6" />
        </Link>

        <nav aria-label="Primary" className="hidden flex-1 justify-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="border-b-2 border-transparent py-2 text-sm tracking-wide text-hw-ink-soft hover:border-hw-bronze hover:text-hw-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 justify-end gap-1 md:flex-none">
          <button
            type="button"
            aria-label="Search"
            className="flex h-11 w-11 items-center justify-center rounded-[2px] text-hw-ink hover:bg-hw-linen"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
              <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <Link
            href="/cart"
            aria-label={`Cart, ${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'}`}
            className="relative flex h-11 w-11 items-center justify-center rounded-[2px] text-hw-ink hover:bg-hw-linen"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 8h12l-1.2 10.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 8Z" stroke="currentColor" strokeWidth="1.6" />
              <path d="M9 8a3 3 0 1 1 6 0" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            {totalQuantity > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-hw-bronze text-[10px] text-hw-ivory"
              >
                {totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </div>

      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)}>
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="rounded-[2px] px-1 py-3 text-base text-hw-ink-soft hover:text-hw-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </MobileDrawer>
    </header>
  );
}
