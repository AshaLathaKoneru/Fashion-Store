import { createFileRoute, Link, useServerFn } from "@tanstack/react-router";
import { useServerFn as useStartServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useAuth } from "@/hooks/use-auth";
import { getMyWishlist } from "@/lib/wishlist.functions";
import { productImage } from "@/lib/product-images";
import { Heart } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "Account — DRIP AI" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user } = useAuth();
  const fetchWishlist = useStartServerFn(getMyWishlist);
  const { data, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => fetchWishlist(),
  });

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-[1400px] px-6 py-16">
        <span className="text-eyebrow text-ink/60">/ Account</span>
        <h1 className="text-display mt-4 text-5xl md:text-7xl">
          Hey, <em className="italic">{user?.user_metadata?.full_name ?? user?.email?.split("@")[0]}</em>.
        </h1>

        <div className="mt-16 grid gap-10 md:grid-cols-[260px_1fr]">
          <aside className="space-y-2 border-r border-ink/15 pr-6 font-mono text-xs uppercase tracking-widest">
            <p className="text-ink/40">Profile</p>
            <p>{user?.email}</p>
            <div className="h-px bg-ink/15" />
            <p className="text-ink/40">Sections</p>
            <p>Wishlist</p>
            <p className="text-ink/30">Orders (soon)</p>
            <p className="text-ink/30">Fit profile (soon)</p>
          </aside>

          <section>
            <div className="flex items-center justify-between border-b border-ink/15 pb-4">
              <h2 className="text-display text-3xl">Wishlist</h2>
              <span className="font-mono text-xs uppercase tracking-widest text-ink/50">
                {data?.items.length ?? 0} pieces
              </span>
            </div>

            {isLoading ? (
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="aspect-[4/5] animate-pulse border-2 border-ink/10 bg-muted" />
                ))}
              </div>
            ) : data?.items.length ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map((row: { product_id: string; products: { slug: string; name: string; price: number; images: string[] } | null }) => {
                  const p = row.products;
                  if (!p) return null;
                  return (
                    <Link
                      key={row.product_id}
                      to="/products/$slug"
                      params={{ slug: p.slug }}
                      className="group block border-2 border-ink bg-card transition-all hover:-translate-y-1 hover:shadow-brutal"
                    >
                      <div className="aspect-[4/5] overflow-hidden bg-muted">
                        <img
                          src={productImage(p.images[0])}
                          alt={p.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                      <div className="flex items-center justify-between border-t-2 border-ink p-4">
                        <span className="font-display text-lg">{p.name}</span>
                        <span className="font-mono text-xs">${p.price}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="mt-16 flex flex-col items-center gap-4 border-2 border-dashed border-ink/30 py-20 text-center">
                <Heart className="h-8 w-8 text-ink/40" />
                <p className="font-mono text-xs uppercase tracking-widest text-ink/50">
                  Nothing saved yet
                </p>
                <Link
                  to="/products"
                  className="border-2 border-ink bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-bone hover:bg-acid hover:text-ink"
                >
                  Browse the drop
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
