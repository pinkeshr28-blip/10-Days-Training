export function HeroBanner({
  eyebrow,
  heading,
  subtitle,
}: {
  eyebrow: string;
  heading: string;
  subtitle: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-lg bg-ink text-paper px-7 py-8 mb-6">
      <div
        className="absolute -right-10 -top-10 w-44 h-44 rounded-full"
        style={{ background: "rgba(237, 182, 98, 0.18)" }}
      />
      <p className="font-mono text-[11px] uppercase tracking-wider text-tooth-amber relative">
        {eyebrow}
      </p>
      <h1 className="font-display text-2xl sm:text-3xl mt-1 relative">{heading}</h1>
      <p className="text-sm text-paper/80 mt-2 relative">{subtitle}</p>
    </div>
  );
}
