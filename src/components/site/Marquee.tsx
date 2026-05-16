export function Marquee() {
  const items = [
    "AI-CURATED FITS",
    "★",
    "FREE RETURNS",
    "★",
    "NEW DROP / FRIDAY 18:00 CET",
    "★",
    "PERSONAL STYLIST INSIDE",
    "★",
    "SHIPPED WORLDWIDE",
    "★",
  ];
  const row = [...items, ...items, ...items];
  return (
    <div className="overflow-hidden border-y-2 border-ink bg-acid py-3">
      <div className="marquee flex w-max items-center gap-10 whitespace-nowrap font-mono text-sm font-semibold uppercase tracking-widest text-ink">
        {row.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  );
}
