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

  it('formats centavos that are not a whole peso', () => {
    expect(formatPHP(99)).toBe('₱0.99');
  });
});
