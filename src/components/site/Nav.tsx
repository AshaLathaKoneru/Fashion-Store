import { Link, useRouter } from "@tanstack/react-router";
import { Heart, Search, ShoppingBag, Sparkles, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function Nav() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const navLinks: Array<{ label: string; to: string }> = [
    { label: "New", to: "/products" },
    { label: "Shop", to: "/products" },
    { label: "Drops", to: "/products" },
  ];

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
          {navLinks.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              className="text-eyebrow text-ink/70 transition-colors hover:text-ink"
              activeProps={{ className: "text-eyebrow text-ink" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            className="hidden items-center gap-2 rounded-none border border-ink/20 px-3 py-2 font-mono text-xs uppercase tracking-widest text-ink/70 transition-colors hover:border-ink hover:text-ink md:inline-flex"
            aria-label="Search"
          >
            <Search className="h-3.5 w-3.5" />
            Search
          </button>

          {user ? (
            <>
              <Link
                to="/account"
                className="rounded-none border border-ink/20 p-2 transition-colors hover:border-ink"
                aria-label="Wishlist"
              >
                <Heart className="h-4 w-4" />
              </Link>
              <Link
                to="/account"
                className="hidden items-center gap-2 rounded-none border border-ink/20 px-3 py-2 font-mono text-xs uppercase tracking-widest text-ink/70 transition-colors hover:border-ink hover:text-ink md:inline-flex"
              >
                <User className="h-3.5 w-3.5" /> Account
              </Link>
              <button
                onClick={async () => {
                  await signOut();
                  router.navigate({ to: "/" });
                }}
                className="hidden font-mono text-[10px] uppercase tracking-widest text-ink/50 transition-colors hover:text-ink md:inline"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="hidden items-center gap-2 rounded-none border border-ink/20 px-3 py-2 font-mono text-xs uppercase tracking-widest text-ink/70 transition-colors hover:border-ink hover:text-ink md:inline-flex"
            >
              <User className="h-3.5 w-3.5" /> Sign in
            </Link>
          )}

          <button className="rounded-none border-2 border-ink bg-acid p-2 transition-transform hover:-translate-y-0.5" aria-label="AI Stylist">
            <Sparkles className="h-4 w-4 text-ink" />
          </button>
          <button className="relative rounded-none border-2 border-ink bg-ink p-2 text-bone" aria-label="Cart">
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
