import { ProductCard } from './ProductCard';
import type { ProductSummary } from '@/lib/catalog';

type ProductGridProps = {
  products: ProductSummary[];
  defaultLeadTimeDays: number;
};

export function ProductGrid({ products, defaultLeadTimeDays }: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} defaultLeadTimeDays={defaultLeadTimeDays} />
      ))}
    </div>
  );
}
