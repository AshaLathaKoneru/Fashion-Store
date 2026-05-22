import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { productImage } from "@/lib/product-images";

export const Route = createFileRoute("/products/")({
  head: () => ({
    meta: [
      { title: "Shop — Fashion Store" },
      { name: "description", content: "AI-curated streetwear. Browse hoodies, denim, footwear, accessories." },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const [category, setCategory] = useState<string | null>(null);
  const [gender, setGender] = useState<"all" | "men" | "girls">("all");
  const [sort, setSort] = useState<"trending" | "price-asc" | "price-desc">("trending");

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["products", category, gender, sort],
    queryFn: async () => {
      let q = supabase.from("products").select("*").eq("is_active", true);
      if (category) q = q.eq("category_id", category);
      
      if (gender !== "all") {
        q = q.contains("tags", [gender]);
      }
      
      if (sort === "price-asc") q = q.order("price", { ascending: true });
      else if (sort === "price-desc") q = q.order("price", { ascending: false });
      else q = q.order("is_trending", { ascending: false }).order("rating", { ascending: false });
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-[1400px] px-6 py-12">
        <div className="flex items-end justify-between border-b border-ink/15 pb-6">
          <div>
            <span className="text-eyebrow text-ink/60">/ Shop · {products?.length ?? 0} pieces</span>
            <h1 className="text-display mt-3 text-5xl md:text-7xl">
              The <em className="italic">drop</em>.
            </h1>
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="hidden border-2 border-ink bg-transparent px-3 py-2 font-mono text-xs uppercase tracking-widest md:block"
          >
            <option value="trending">Trending</option>
            <option value="price-asc">Price ↑</option>
            <option value="price-desc">Price ↓</option>
          </select>
        </div>

        {/* Filters Panel */}
        <div className="mt-6 flex flex-col gap-4 border-b border-ink/15 pb-6">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest">
            <span className="text-ink/40 text-[10px] mr-2">Category:</span>
            <button
              onClick={() => setCategory(null)}
              className={`border-2 border-ink px-3 py-1.5 transition-all hover:bg-ink hover:text-bone ${!category ? "bg-ink text-bone font-bold" : "bg-transparent text-ink"}`}
            >
              All
            </button>
            {categories?.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`border-2 border-ink px-3 py-1.5 transition-all hover:bg-ink hover:text-bone ${category === c.id ? "bg-ink text-bone font-bold" : "bg-transparent text-ink"}`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest">
            <span className="text-ink/40 text-[10px] mr-2">Gender:</span>
            {(["all", "men", "girls"] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGender(g)}
                className={`border-2 border-ink px-3 py-1.5 transition-all ${gender === g ? "bg-acid text-ink font-bold" : "bg-transparent text-ink hover:bg-muted/30"}`}
              >
                {g === "all" ? "All Genders" : g === "men" ? "Men" : "Girls"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] animate-pulse border-2 border-ink/10 bg-muted" />
              ))
            : products?.map((p) => (
                <Link
                  key={p.id}
                  to="/products/$slug"
                  params={{ slug: p.slug }}
                  className="group block border-2 border-ink bg-card transition-all hover:-translate-y-1 hover:shadow-brutal"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                    <img
                      src={productImage(p.images[0])}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {p.is_trending && (
                      <span className="absolute left-3 top-3 border-2 border-ink bg-acid px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                        Trending
                      </span>
                    )}
                    {p.compare_at_price && (
                      <span className="absolute right-3 top-3 border-2 border-ink bg-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-bone">
                        Sale
                      </span>
                    )}
                  </div>
                  <div className="border-t-2 border-ink p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xl leading-tight">{p.name}</h3>
                      <div className="text-right">
                        <p className="font-mono text-sm">₹{(p.price * 84).toLocaleString('en-IN')}</p>
                        {p.compare_at_price && (
                          <p className="font-mono text-[10px] text-ink/40 line-through">
                            ₹{(p.compare_at_price * 84).toLocaleString('en-IN')}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink/50">
                      ★ {p.rating} · {p.review_count} reviews
                    </p>
                  </div>
                </Link>
              ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
