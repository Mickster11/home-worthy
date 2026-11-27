/** Formats an integer centavo amount as a PHP currency string, e.g. 125000 -> "₱1,250.00". */
export function formatPHP(centavos: number): string {
  const pesos = centavos / 100;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(pesos);
  return `₱${formatted}`;
}
