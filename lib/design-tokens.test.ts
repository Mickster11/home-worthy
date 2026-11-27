import { describe, it, expect } from 'vitest';
import { designTokens } from './design-tokens';

describe('design tokens', () => {
  it('maps every Home Worthy token to its spec hex value', () => {
    expect(designTokens['hw-ivory']).toBe('#FAF8F4');
    expect(designTokens['hw-linen']).toBe('#F0ECE4');
    expect(designTokens['hw-sand']).toBe('#DDD6CA');
    expect(designTokens['hw-taupe']).toBe('#8C8478');
    expect(designTokens['hw-ink']).toBe('#2A2926');
    expect(designTokens['hw-ink-soft']).toBe('#45433E');
    expect(designTokens['hw-bronze']).toBe('#9A7B4F');
  });

  it('maps every Casa Casera token to its spec hex value', () => {
    expect(designTokens['cc-forest']).toBe('#2E4A1F');
    expect(designTokens['cc-forest-dark']).toBe('#1F3A11');
    expect(designTokens['cc-cream']).toBe('#F1EFE6');
  });

  it('maps every state token to its spec hex value', () => {
    expect(designTokens['state-success']).toBe('#3F7D4E');
    expect(designTokens['state-warning']).toBe('#B7862F');
    expect(designTokens['state-error']).toBe('#B3413A');
    expect(designTokens['state-sale']).toBe('#A5553A');
  });
});
