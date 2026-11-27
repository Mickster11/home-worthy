import { formatPHP } from '@/lib/money';

type VariantPickerProps = {
  variants: { name: string; priceCentavos: number }[];
};

/** Section 6.3: hidden when there is only one variant — nothing to pick. */
export function VariantPicker({ variants }: VariantPickerProps) {
  if (variants.length <= 1) return null;

  return (
    <label className="flex flex-col gap-1 text-sm">
      Variant
      <select className="h-11 rounded-[2px] border border-hw-sand bg-hw-ivory px-3">
        {variants.map((variant, index) => (
          <option key={index}>
            {variant.name} — {formatPHP(variant.priceCentavos)}
          </option>
        ))}
      </select>
    </label>
  );
}
