type LogoProps = {
  className?: string;
};

/**
 * The Home Worthy wordmark. There is no real logo yet — this is the single
 * place that renders it, backed by the single placeholder file at
 * /public/brand/home-worthy-logo.svg, so swapping in the real logo later
 * means replacing that one file.
 */
export function Logo({ className }: LogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static brand asset, no need for next/image optimization
    <img
      src="/brand/home-worthy-logo.svg"
      alt="Home Worthy"
      className={className}
      height={28}
    />
  );
}
