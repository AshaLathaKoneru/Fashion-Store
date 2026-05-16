import { Link } from "@tanstack/react-router";
import { Search, ShoppingBag, Sparkles } from "lucide-react";

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/15 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-display text-2xl tracking-tight">DRIP</span>
          <span className="rounded-sm bg-acid px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-ink">
            AI
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {["New", "Shop", "Stylist", "Drops", "Journal"].map((l) => (
            <a
              key={l}
              href="#"
              className="text-eyebrow text-ink/70 transition-colors hover:text-ink"
            >
              {l}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            className="hidden items-center gap-2 rounded-none border border-ink/20 px-3 py-2 font-mono text-xs uppercase tracking-widest text-ink/70 transition-colors hover:border-ink hover:text-ink md:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>
          <button className="rounded-none border-2 border-ink bg-acid p-2 transition-transform hover:-translate-y-0.5">
            <Sparkles className="h-4 w-4 text-ink" />
          </button>
          <button className="relative rounded-none border-2 border-ink bg-ink p-2 text-bone">
            <ShoppingBag className="h-4 w-4" />
            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-acid font-mono text-[10px] font-bold text-ink">
              3
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
