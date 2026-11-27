export const designTokens = {
  'hw-ivory': '#FAF8F4',
  'hw-linen': '#F0ECE4',
  'hw-sand': '#DDD6CA',
  'hw-taupe': '#8C8478',
  'hw-ink': '#2A2926',
  'hw-ink-soft': '#45433E',
  'hw-bronze': '#9A7B4F',

  'cc-forest': '#2E4A1F',
  'cc-forest-dark': '#1F3A11',
  'cc-cream': '#F1EFE6',

  'state-success': '#3F7D4E',
  'state-warning': '#B7862F',
  'state-error': '#B3413A',
  'state-sale': '#A5553A',
} as const;

export type DesignTokenName = keyof typeof designTokens;
