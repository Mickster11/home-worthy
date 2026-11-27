import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('shows the pickup location and partner links', () => {
    render(<Footer />);
    expect(screen.getByText(/The Junction at Carmelray/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Become an affiliate' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Carry our products in your store' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Terms' })).toBeInTheDocument();
  });

  it('never uses hw-taupe for text on the dark footer background (fails WCAG AA there)', () => {
    const { container } = render(<Footer />);
    const offenders = container.querySelectorAll('[class*="text-hw-taupe"]');
    expect(offenders.length).toBe(0);
  });
});
