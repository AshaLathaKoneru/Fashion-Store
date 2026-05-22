import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="mt-24" style={{ borderTop: "1px solid var(--b-1)", background: "var(--s-1)" }}>
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-16">
        <div className="grid gap-12 md:grid-cols-[1.8fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="font-display text-3xl font-semibold leading-none" style={{ letterSpacing: "-0.03em", color: "var(--t-pri)" }}>
                Fashion
              </span>
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--acid)" }}>
                Store
              </span>
            </div>
            <p className="max-w-xs text-[13px] leading-relaxed" style={{ color: "var(--t-ter)" }}>
              The intelligent wardrobe. Curated by algorithm, styled by intuition.
            </p>
          </div>

          {/* Link columns */}
          {[
            { h: "Shop", l: [{ label: "New In", to: "/products" }, { label: "Outerwear", to: "/products" }, { label: "Knitwear", to: "/products" }, { label: "Footwear", to: "/products" }] },
            { h: "AI Tools", l: [{ label: "Stylist", to: "/stylist" }, { label: "Fit Finder", to: "/stylist" }, { label: "Virtual Try-On", to: "/stylist" }, { label: "Outfit Mixer", to: "/stylist" }] },
            { h: "Company", l: [{ label: "About", to: "/" }, { label: "Journal", to: "/" }, { label: "Careers", to: "/" }, { label: "Contact", to: "/" }] },
          ].map((c) => (
            <div key={c.h}>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] mb-5" style={{ color: "var(--t-quat)" }}>{c.h}</p>
              <ul className="space-y-3">
                {c.l.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-[13px] text-[var(--t-ter)] hover:text-[var(--t-pri)] transition-colors"
                      style={{ textDecoration: "none" }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 pt-6 md:flex-row md:items-center" style={{ borderTop: "1px solid var(--b-1)" }}>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: "var(--t-quint)" }}>© 2026 Fashion Store / All rights reserved</p>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: "var(--t-quint)" }}>Made with taste & tensors</p>
        </div>
      </div>
    </footer>
  );
}
