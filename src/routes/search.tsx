import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { productImage } from "@/lib/product-images";
import { useCart } from "@/hooks/use-cart";
import { useState, useEffect } from "react";
import { Search, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Vibe Search — Fashion Store" },
      { name: "description", content: "Semantic vibe search across Fashion Store drops." },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { addToCart } = useCart();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const { data: allProducts = [] } = useQuery({
    queryKey: ["search-catalog"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_active", true);
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    setIsSearching(true);
    const timeout = setTimeout(() => {
      const text = query.toLowerCase();
      let matched: any[] = [];
      if (text.includes("cyber") || text.includes("brutal") || text.includes("tech") || text.includes("rave")) {
        matched = allProducts.filter(p => p.name.toLowerCase().includes("cyber") || p.name.toLowerCase().includes("cargo") || p.colors?.some((c: string) => c.toLowerCase().includes("black")));
      } else if (text.includes("minimal") || text.includes("clean") || text.includes("zara") || text.includes("white")) {
        matched = allProducts.filter(p => p.name.toLowerCase().includes("minimal") || p.name.toLowerCase().includes("shirt") || p.colors?.some((c: string) => c.toLowerCase().includes("white") || c.toLowerCase().includes("bone")));
      } else if (text.includes("skate") || text.includes("oversized") || text.includes("street") || text.includes("hoodie")) {
        matched = allProducts.filter(p => p.name.toLowerCase().includes("hoodie") || p.name.toLowerCase().includes("oversized") || p.name.toLowerCase().includes("cargo"));
      } else {
        matched = allProducts.filter(p => p.name.toLowerCase().includes(text) || p.description?.toLowerCase().includes(text));
      }
      setResults(matched);
      setIsSearching(false);
    }, 400);
    return () => clearTimeout(timeout);
  }, [query, allProducts]);

  const sampleVibes = ["minimal korean streetwear", "winter oversized fits", "clean white editorial", "cyber cargo techwear", "warm linen summer"];

  return (
    <div className="min-h-screen" style={{ background: "var(--s-base)" }}>
      <Nav />
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 pt-16 pb-24">
        {/* Header */}
        <div className="mb-14">
          <p className="text-eyebrow mb-4">/ Algorithmic Discovery</p>
          <h1 className="text-display" style={{ fontSize: "clamp(3rem, 7vw, 6.5rem)", lineHeight: "0.88", letterSpacing: "-0.03em" }}>
            Search the{" "}
            <em className="italic" style={{ color: "var(--t-ter)" }}>vibe.</em>
          </h1>
        </div>

        {/* Search bar */}
        <div className="max-w-3xl space-y-5">
          <div
            className="group relative flex items-center gap-4 rounded-2xl px-6 py-4 transition-all duration-200"
            style={{ background: "var(--s-input)", border: "1px solid var(--b-1)" }}
          >
            <Search className="h-5 w-5 flex-shrink-0 transition-colors" style={{ color: "var(--t-quat)" }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. minimal korean streetwear, winter oversized fits..."
              className="flex-1 bg-transparent text-base focus:outline-none"
              style={{ color: "var(--t-pri)", caretColor: "var(--acid)" }}
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="flex-shrink-0 font-mono text-[9px] uppercase tracking-widest transition-colors"
                style={{ color: "var(--t-quat)" }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Vibe chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] mr-1" style={{ color: "var(--t-quint)" }}>
              <Sparkles className="h-3 w-3" style={{ color: "var(--acid)" }} /> Try:
            </span>
            {sampleVibes.map((v) => (
              <button
                key={v}
                onClick={() => setQuery(v)}
                className="rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-all duration-200"
                style={{
                  border: `1px solid ${query === v ? "color-mix(in srgb, var(--acid) 30%, transparent)" : "var(--b-1)"}`,
                  background: query === v ? "color-mix(in srgb, var(--acid) 10%, transparent)" : "var(--s-input)",
                  color: query === v ? "var(--acid)" : "var(--t-ter)",
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <section className="mt-16">
          {query ? (
            <div>
              <div className="flex items-center justify-between mb-8 pb-4" style={{ borderBottom: "1px solid var(--b-1)" }}>
                <h3 className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--t-quat)" }}>
                  Results for <span style={{ color: "var(--t-sec)" }}>"{query}"</span>
                </h3>
                <span className="font-mono text-[11px]" style={{ color: "var(--t-quat)" }}>
                  {isSearching ? "Searching..." : `${results.length} found`}
                </span>
              </div>

              {isSearching ? (
                <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="animate-pulse rounded-xl aspect-[4/5]" style={{ background: "var(--s-1)" }} />
                  ))}
                </div>
              ) : results.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {results.map((p) => (
                    <ProductCard key={p.id} product={p} onAddToCart={() => {
                      addToCart({ id: p.id, name: p.name, price: p.price, image: p.images[0], size: p.sizes?.[0] || "M", color: p.colors?.[0] || null, slug: p.slug });
                      toast.success(`Added ${p.name} to bag`);
                    }} />
                  ))}
                </div>
              ) : (
                <div className="py-24 text-center">
                  <p className="text-display text-5xl" style={{ color: "var(--t-quint)" }}>No vibes found.</p>
                  <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--t-quat)" }}>
                    Try broader descriptors — minimalist, black, cargo, oversized
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4 max-w-2xl">
              <Link
                to="/products"
                className="group flex items-center justify-between rounded-2xl p-6 transition-all hover:scale-[1.01]"
                style={{ background: "var(--s-1)", border: "1px solid var(--b-1)", textDecoration: "none" }}
              >
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-widest mb-2" style={{ color: "var(--t-quint)" }}>Browse</p>
                  <p className="text-display text-2xl">The entire drop</p>
                </div>
                <ArrowRight className="h-5 w-5 transition-colors" style={{ color: "var(--t-quat)" }} />
              </Link>
              <Link
                to="/stylist"
                className="group flex items-center justify-between rounded-2xl p-6 transition-all hover:scale-[1.01]"
                style={{ background: "color-mix(in srgb, var(--acid) 4%, var(--s-1))", border: "1px solid color-mix(in srgb, var(--acid) 10%, transparent)", textDecoration: "none" }}
              >
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-widest mb-2" style={{ color: "var(--acid)" }}>AI</p>
                  <p className="text-display text-2xl">Styling lab</p>
                </div>
                <Sparkles className="h-5 w-5 transition-colors" style={{ color: "var(--acid)" }} />
              </Link>
            </div>
          )}
        </section>
      </div>
      <Footer />
    </div>
  );
}

function ProductCard({ product: p, onAddToCart }: { product: any; onAddToCart: () => void }) {
  return (
    <div
      className="group relative flex flex-col rounded-xl overflow-hidden transition-all duration-300 hover:scale-[1.01]"
      style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}
    >
      <Link to="/products/$slug" params={{ slug: p.slug }} className="block">
        <div className="relative aspect-[4/5] overflow-hidden" style={{ background: "var(--s-2)" }}>
          <img src={productImage(p.images[0])} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        </div>
      </Link>
      <div className="p-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <Link to="/products/$slug" params={{ slug: p.slug }}>
            <p className="text-[13px] font-medium truncate transition-colors" style={{ color: "var(--t-sec)" }}>{p.name}</p>
          </Link>
          <p className="font-mono text-[11px] mt-0.5" style={{ color: "var(--t-quat)" }}>₹{(p.price * 84).toLocaleString('en-IN')}</p>
        </div>
        <button
          onClick={onAddToCart}
          className="flex-shrink-0 rounded-full px-3 py-1.5 font-mono text-[9px] uppercase tracking-widest transition-all duration-200"
          style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-ter)" }}
        >
          Add
        </button>
      </div>
    </div>
  );
}
