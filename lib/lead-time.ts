/** Renders a lead time in days as the spec's label, e.g. 7 -> "1 week", 10 -> "10 days". */
export function leadTimeLabel(days: number): string {
  if (days > 0 && days % 7 === 0) {
    const weeks = days / 7;
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
  }
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}
