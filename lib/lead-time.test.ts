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
