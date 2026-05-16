export function Footer() {
  return (
    <footer className="mt-32 border-t border-ink/15 bg-ink text-bone">
      <div className="mx-auto max-w-[1400px] px-6 py-16">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-display text-4xl text-bone">DRIP</span>
              <span className="rounded-sm bg-acid px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-ink">
                AI
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm text-bone/60">
              The intelligent wardrobe. Curated by algorithm, styled by intuition.
            </p>
          </div>
          {[
            { h: "Shop", l: ["New In", "Outerwear", "Knitwear", "Footwear"] },
            { h: "AI Tools", l: ["Stylist", "Fit Finder", "Virtual Try-On", "Outfit Mixer"] },
            { h: "Company", l: ["About", "Journal", "Careers", "Contact"] },
          ].map((c) => (
            <div key={c.h}>
              <p className="text-eyebrow text-acid">{c.h}</p>
              <ul className="mt-4 space-y-2 text-sm text-bone/70">
                {c.l.map((i) => (
                  <li key={i} className="cursor-pointer hover:text-bone">{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-bone/15 pt-6 font-mono text-xs uppercase tracking-widest text-bone/40 md:flex-row md:items-center">
          <p>© 2026 DRIP AI / All rights reserved</p>
          <p>Made with taste &amp; tensors</p>
        </div>
      </div>
    </footer>
  );
}
