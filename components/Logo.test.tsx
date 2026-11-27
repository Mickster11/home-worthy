import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Logo } from './Logo';

describe('Logo', () => {
  it('renders the Home Worthy wordmark with an accessible label', () => {
    render(<Logo />);
    expect(screen.getByRole('img', { name: 'Home Worthy' })).toBeInTheDocument();
  });
});
