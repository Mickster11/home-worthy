import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { VariantPicker } from './VariantPicker';

describe('VariantPicker', () => {
  it('renders nothing for a single-variant product (Section 6.3: hidden when there is nothing to pick)', () => {
    const { container } = render(<VariantPicker variants={[{ name: 'Default', priceCentavos: 98000 }]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a select with one option per variant when there is more than one', () => {
    render(
      <VariantPicker
        variants={[
          { name: 'Small', priceCentavos: 98000 },
          { name: 'Large', priceCentavos: 145000 },
        ]}
      />,
    );
    const select = screen.getByLabelText(/variant/i);
    expect(select).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Small.*₱980\.00/ })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Large.*₱1,450\.00/ })).toBeInTheDocument();
  });
});
