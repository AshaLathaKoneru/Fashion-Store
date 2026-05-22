import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { productImage } from "@/lib/product-images";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { toggleWishlist } from "@/lib/wishlist.functions";
import { Heart, ShoppingBag, Sparkles, Truck, Undo2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$slug")({
  component: ProductDetail,
});

function ProductDetail() {
  const { slug } = Route.useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const toggleFn = useServerFn(toggleWishlist);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*, categories(name, slug)")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });

  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    if (product) {
      if (product.sizes?.length > 0 && !size) {
        setSize(product.sizes[0]);
      }
      if (product.colors?.length > 0 && !color) {
        setColor(product.colors[0]);
      }
    }
  }, [product, size, color]);

  if (isLoading || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="mx-auto max-w-[1400px] animate-pulse px-6 py-12">
          <div className="grid gap-10 md:grid-cols-2">
            <div className="aspect-[4/5] bg-muted" />
            <div className="space-y-4">
              <div className="h-12 w-2/3 bg-muted" />
              <div className="h-6 w-1/3 bg-muted" />
              <div className="h-32 w-full bg-muted" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const onWishlist = async () => {
    if (!user) {
      router.navigate({ to: "/login", search: { redirect: window.location.pathname } });
      return;
    }
    const res = await toggleFn({ data: { productId: product.id } });
    setWishlisted(res.wishlisted);
    toast.success(res.wishlisted ? "Saved to wishlist" : "Removed from wishlist");
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-[1400px] px-6 py-10">
        <nav className="mb-6 font-mono text-[10px] uppercase tracking-widest text-ink/50">
          <Link to="/products" className="hover:text-ink">Shop</Link>
          {" / "}
          <span>{product.categories?.name}</span>
          {" / "}
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="grid gap-12 md:grid-cols-[1.1fr_1fr]">
          <div className="border-2 border-ink bg-muted">
            <img
              src={productImage(product.images[0])}
              alt={product.name}
              className="aspect-[4/5] h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col">
            <span className="text-eyebrow text-ink/60">/ {product.categories?.name}</span>
            <h1 className="text-display mt-3 text-5xl md:text-6xl">{product.name}</h1>
            <div className="mt-3 flex items-baseline gap-3">
              <p className="font-mono text-2xl">₹{(product.price * 84).toLocaleString('en-IN')}</p>
              {product.compare_at_price && (
                <p className="font-mono text-base text-ink/40 line-through">
                  ₹{(product.compare_at_price * 84).toLocaleString('en-IN')}
                </p>
              )}
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink/50">
                ★ {product.rating} · {product.review_count}
              </span>
            </div>

            <p className="mt-6 max-w-prose text-ink/70">{product.description}</p>

            {product.colors?.length > 0 && (
              <div className="mt-8">
                <p className="text-eyebrow text-ink/60">Color</p>
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs uppercase tracking-widest">
                  {product.colors.map((c: string) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`border-2 border-ink px-3 py-1.5 ${color === c ? "bg-ink text-bone" : ""}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="text-eyebrow text-ink/60">Size</p>
                  <button className="font-mono text-[10px] uppercase tracking-widest text-ink/50 underline">
                    Size guide
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-2 font-mono text-xs">
                  {product.sizes.map((s: string) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`border-2 border-ink px-3 py-2 ${size === s ? "bg-ink text-bone" : ""}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 flex flex-wrap gap-3">
              <Button
                variant="drip"
                size="xl"
                className="flex-1"
                onClick={() => {
                  if (!size && product.sizes?.length > 0) return toast.error("Pick a size");
                  if (!color && product.colors?.length > 0) return toast.error("Pick a color");
                  addToCart({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.images[0],
                    size,
                    color,
                    slug: product.slug,
                  });
                  toast.success("Added to bag");
                }}
              >
                <ShoppingBag className="mr-2 h-4 w-4" /> Add to bag
              </Button>
              <Button variant="outlineInk" size="xl" onClick={onWishlist}>
                <Heart className={`h-4 w-4 ${wishlisted ? "fill-ink" : ""}`} />
              </Button>
            </div>

            <div className="mt-6 border-2 border-ink bg-acid/10 p-4">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-4 w-4" />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest">AI Stylist</p>
                  <p className="mt-1 text-sm">
                    Pairs with washed denim, chrome accessories, and chunky white sneakers.
                    97% match for your fit profile.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-ink/15 pt-6 font-mono text-[10px] uppercase tracking-widest text-ink/60">
              <span className="flex items-center gap-2"><Truck className="h-3.5 w-3.5" /> Free shipping over ₹4,999</span>
              <span className="flex items-center gap-2"><Undo2 className="h-3.5 w-3.5" /> Free 30-day returns</span>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
