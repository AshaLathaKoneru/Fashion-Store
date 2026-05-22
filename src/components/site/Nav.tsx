import { Link, useRouter } from "@tanstack/react-router";
import { Heart, Search, ShoppingBag, Sparkles, User, Sun, Moon, Menu, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { useEffect, useState } from "react";

export function Nav() {
  const { user, signOut } = useAuth();
  const { items } = useCart();
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    const initialTheme = savedTheme || "dark";
    setTheme(initialTheme);
    if (initialTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const navLinks = [
    { label: "New", to: "/products" },
    { label: "Shop", to: "/products" },
    { label: "AI Stylist", to: "/stylist" },
  ];

  const iconBtn = {
    display: "flex", alignItems: "center", justifyContent: "center",
    width: 36, height: 36, borderRadius: "50%",
    border: "none", cursor: "pointer",
  } as React.CSSProperties;

  return (
    <>
      <header
        style={{
          position: "fixed", top: 0, left: 0, right: 0, zIndex: 40,
          transition: "all 0.5s",
          background: scrolled ? "color-mix(in srgb, var(--s-base) 88%, transparent)" : "transparent",
          backdropFilter: scrolled ? "blur(24px) saturate(1.2)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(24px) saturate(1.2)" : "none",
          borderBottom: scrolled ? "1px solid var(--b-1)" : "1px solid transparent",
        }}
      >
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-6 lg:px-10">

          {/* Left */}
          <div className="flex items-center gap-5">
            <button
              onClick={() => setMobileMenuOpen(true)}
              style={{ ...iconBtn }}
              className="md:hidden text-[var(--t-ter)] bg-transparent hover:bg-[var(--s-input)] hover:text-[var(--t-pri)] transition-all duration-200 active:scale-95"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link to="/" className="flex items-center gap-2">
              <span className="font-display text-[1.4rem] font-semibold tracking-tight leading-none" style={{ letterSpacing: "-0.03em", color: "var(--t-pri)" }}>
                Fashion
              </span>
              <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] leading-none" style={{ color: "var(--acid)" }}>
                Store
              </span>
            </Link>
          </div>

          {/* Center nav */}
          <nav className="hidden items-center gap-8 md:flex absolute left-1/2 -translate-x-1/2">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                className="relative font-mono uppercase group"
                style={{ fontSize: 11, letterSpacing: "0.15em", color: "var(--t-ter)", textDecoration: "none", transition: "color 0.2s" }}
                activeProps={{ style: { fontSize: 11, letterSpacing: "0.15em", color: "var(--t-pri)", textDecoration: "none" } } as any}
              >
                {l.label}
                <span
                  style={{
                    position: "absolute", bottom: -2, left: 0,
                    height: 1, width: 0, background: "var(--t-sec)",
                    transition: "width 0.3s",
                  }}
                  className="group-hover:w-full"
                />
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            <Link to="/search" className="hidden md:flex text-[var(--t-ter)] bg-transparent hover:bg-[var(--s-input)] hover:text-[var(--t-pri)] transition-all duration-200 active:scale-95" style={iconBtn} aria-label="Search">
              <Search className="h-4 w-4" />
            </Link>

            <button onClick={toggleTheme} style={iconBtn} className="text-[var(--t-ter)] bg-transparent hover:bg-[var(--s-input)] hover:text-[var(--t-pri)] transition-all duration-200 active:scale-95" aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user && (
              <Link to="/account" className="hidden md:flex text-[var(--t-ter)] bg-transparent hover:bg-[var(--s-input)] hover:text-[var(--t-pri)] transition-all duration-200 active:scale-95" style={iconBtn} aria-label="Wishlist">
                <Heart className="h-4 w-4" />
              </Link>
            )}

            {user ? (
              <>
                <Link to="/account" className="hidden md:flex text-[var(--t-ter)] bg-transparent hover:bg-[var(--s-input)] hover:text-[var(--t-pri)] transition-all duration-200 active:scale-95" style={iconBtn} aria-label="Account">
                  <User className="h-4 w-4" />
                </Link>
                <button
                  onClick={async () => { await signOut(); router.navigate({ to: "/" }); }}
                  className="hidden md:block font-mono hover:text-[var(--t-pri)] transition-colors duration-200"
                  style={{ fontSize: 9, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--t-quint)", background: "none", border: "none", cursor: "pointer", marginLeft: 4 }}
                >
                  Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="hidden md:flex items-center gap-1.5 ml-1 hover:bg-[var(--s-input-hover)] hover:text-[var(--t-pri)] hover:border-[var(--b-2)] transition-all duration-200 active:scale-[0.97]"
                style={{
                  borderRadius: 999, background: "var(--s-input)",
                  border: "1px solid var(--b-1)",
                  padding: "6px 16px", fontFamily: "var(--font-mono)",
                  fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase",
                  color: "var(--t-ter)", textDecoration: "none",
                }}
              >
                <User className="h-3 w-3" /> Sign in
              </Link>
            )}

            {/* AI Stylist pill */}
            <Link
              to="/stylist"
              className="hidden md:flex items-center gap-1.5 ml-1 hover:bg-[color-mix(in_srgb,var(--acid)_16%,transparent)] hover:border-[color-mix(in_srgb,var(--acid)_35%,transparent)] transition-all duration-200 active:scale-[0.97]"
              style={{
                borderRadius: 999,
                background: "color-mix(in srgb, var(--acid) 10%, transparent)",
                border: "1px solid color-mix(in srgb, var(--acid) 20%, transparent)",
                padding: "6px 12px", textDecoration: "none",
              }}
              aria-label="AI Stylist"
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--acid)" }} />
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative ml-0.5 text-[var(--t-ter)] bg-transparent hover:bg-[var(--s-input)] hover:text-[var(--t-pri)] transition-all duration-200 active:scale-95 no-underline"
              style={{ ...iconBtn }}
              aria-label="Cart"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalItems > 0 && (
                <span style={{
                  position: "absolute", top: -2, right: -2,
                  width: 16, height: 16, borderRadius: "50%",
                  background: "var(--acid)", color: "var(--acid-foreground)",
                  fontFamily: "var(--font-mono)", fontSize: 8, fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Spacer */}
      <div className="h-[68px]" />

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 backdrop-blur-md"
            style={{ background: "color-mix(in srgb, var(--void) 50%, transparent)" }}
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className="relative flex w-full max-w-[320px] flex-col p-8 animate-fade-in"
            style={{
              background: "var(--s-1)",
              borderRight: "1px solid var(--b-1)",
              boxShadow: "24px 0 48px rgba(0,0,0,0.15)",
            }}
          >
            <div className="flex items-center justify-between mb-10">
              <span className="font-display text-2xl" style={{ color: "var(--t-pri)" }}>
                Fashion <span className="font-mono text-xs tracking-widest" style={{ color: "var(--acid)" }}>Store</span>
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                style={{ ...iconBtn }}
                className="bg-[var(--s-input)] border border-[var(--b-1)] text-[var(--t-ter)] hover:bg-[var(--s-input-hover)] hover:text-[var(--t-pri)] transition-all duration-200 active:scale-[0.97]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex flex-col gap-1">
              {navLinks.map((l) => (
                <Link
                  key={l.label}
                  to={l.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:bg-[var(--s-2)] hover:text-[var(--t-pri)] transition-all active:scale-[0.98]"
                  style={{
                    padding: "12px 12px", fontFamily: "var(--font-mono)",
                    fontSize: 14, letterSpacing: "0.12em", textTransform: "uppercase",
                    color: "var(--t-ter)", borderRadius: 8, textDecoration: "none",
                  }}
                >
                  {l.label}
                </Link>
              ))}
              <Link
                to="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:bg-[var(--s-2)] hover:text-[var(--t-pri)] transition-all active:scale-[0.98]"
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 12px", fontFamily: "var(--font-mono)",
                  fontSize: 14, letterSpacing: "0.12em", textTransform: "uppercase",
                  color: "var(--t-ter)", borderRadius: 8, textDecoration: "none",
                }}
              >
                <Search className="h-4 w-4" /> Search
              </Link>
            </nav>

            <div className="mt-auto pt-8" style={{ borderTop: "1px solid var(--b-1)" }}>
              {user ? (
                <div className="space-y-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: "var(--t-quint)" }}>Signed in as</p>
                  <p className="font-mono text-xs truncate" style={{ color: "var(--t-ter)" }}>{user.email}</p>
                  <Link
                    to="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="hover:bg-[var(--s-input-hover)] hover:text-[var(--t-pri)] hover:border-[var(--b-2)] transition-all active:scale-[0.98]"
                    style={{
                      display: "block", textAlign: "center",
                      borderRadius: 8, background: "var(--s-input)", border: "1px solid var(--b-1)",
                      padding: "12px", fontFamily: "var(--font-mono)",
                      fontSize: 12, letterSpacing: "0.15em", textTransform: "uppercase",
                      color: "var(--t-sec)", textDecoration: "none",
                    }}
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={async () => { setMobileMenuOpen(false); await signOut(); router.navigate({ to: "/" }); }}
                    className="hover:text-[var(--t-pri)] transition-colors"
                    style={{
                      width: "100%", textAlign: "center", padding: "10px",
                      fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.15em",
                      textTransform: "uppercase", color: "var(--t-quat)",
                      background: "none", border: "none", cursor: "pointer",
                    }}
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:bg-[color-mix(in_srgb,var(--ink)_90%,var(--s-base))] hover:scale-[1.01] active:scale-[0.98] transition-all"
                  style={{
                    display: "block", textAlign: "center",
                    borderRadius: 8, background: "var(--ink)", color: "var(--s-base)",
                    padding: "12px", fontFamily: "var(--font-mono)",
                    fontSize: 12, letterSpacing: "0.15em", textTransform: "uppercase",
                    textDecoration: "none",
                  }}
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
