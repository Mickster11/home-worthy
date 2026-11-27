export default function HomePage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5 text-center">
      <div className="flex max-w-[480px] flex-col items-center gap-3">
        <p className="text-xs uppercase tracking-wide text-cc-forest">Casa Casera by Home Worthy</p>
        <h1 className="font-serif text-4xl font-semibold text-hw-ink">Home Worthy</h1>
        <p className="text-hw-ink-soft">
          The full catalog, hero and collections are coming in Phase 2. This is Phase 1&apos;s
          foundation: layout, design tokens, and the data model.
        </p>
      </div>
    </div>
  );
}
