import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/hooks/use-cart";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { productImage } from "@/lib/product-images";
import { ArrowRight, Trash2, Plus, Minus, Sparkles, Tag, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Bag — Fashion Store" },
      { name: "description", content: "Review items in your intelligent wardrobe cart." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, updateQuantity, removeFromCart, subtotal, discountAmount, shipping, tax, total, coupon, applyCoupon, removeCoupon } = useCart();
  const [promoCode, setPromoCode] = useState("");

  const { data: recommendations } = useQuery({
    queryKey: ["cart-recommendations"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_active", true).eq("is_trending", true).limit(4);
      if (error) throw error;
      return data;
    },
  });

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode) return;
    const success = applyCoupon(promoCode);
    if (success) { toast.success("FESTIVE20 applied — 20% off!"); setPromoCode(""); }
    else toast.error("Invalid code. Try 'FESTIVE20' for 20% off.");
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--s-base)" }}>
      <Nav />
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-12">
        {/* Header */}
        <div className="mb-10">
          <p className="text-eyebrow mb-3">/ Shopping Bag</p>
          <h1 className="text-display" style={{ fontSize: "clamp(3rem, 7vw, 6rem)", lineHeight: "0.88", letterSpacing: "-0.03em" }}>
            Your <em className="italic" style={{ color: "var(--t-ter)" }}>bag.</em>
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 flex flex-col items-center gap-6 py-28 text-center rounded-2xl"
            style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}
          >
            <div className="flex items-center justify-center w-16 h-16 rounded-full" style={{ background: "var(--s-input)", border: "1px solid var(--b-1)" }}>
              <ShoppingBag className="h-7 w-7" style={{ color: "var(--t-quat)" }} />
            </div>
            <div className="space-y-2">
              <p className="text-display text-3xl" style={{ color: "var(--t-ter)" }}>Your bag is empty.</p>
              <p className="max-w-xs text-[13px]" style={{ color: "var(--t-quat)" }}>No items curated yet. Let the algorithm style you.</p>
            </div>
            <Link to="/products" className="mt-2 inline-flex items-center gap-2 rounded-full px-7 py-3 font-sans text-sm font-semibold transition-colors" style={{ background: "var(--ink)", color: "var(--s-base)", textDecoration: "none" }}>
              Browse the drop
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            {/* Items */}
            <div className="space-y-3">
              {items.map((item) => (
                <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-5 p-5 rounded-2xl" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
                  <div className="relative flex-shrink-0 w-20 h-24 rounded-xl overflow-hidden" style={{ background: "var(--s-2)" }}>
                    <img src={productImage(item.image)} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex flex-1 min-w-0 flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link to="/products/$slug" params={{ slug: item.slug }} className="text-[14px] font-medium block truncate transition-colors" style={{ color: "var(--t-sec)", textDecoration: "none" }}>{item.name}</Link>
                        <div className="flex gap-3 mt-1 font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--t-quat)" }}>
                          {item.size && <span>{item.size}</span>}
                          {item.color && <span>{item.color}</span>}
                        </div>
                      </div>
                      <button onClick={() => removeFromCart(item.id, item.size, item.color)} className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full transition-all" style={{ color: "var(--t-quat)", background: "none", border: "none", cursor: "pointer" }} aria-label="Remove">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full p-0.5" style={{ background: "var(--s-input)", border: "1px solid var(--b-1)" }}>
                        <button onClick={() => updateQuantity(item.id, item.size, item.color, item.quantity - 1)} className="flex items-center justify-center w-7 h-7 rounded-full transition-all" style={{ color: "var(--t-ter)", background: "none", border: "none", cursor: "pointer" }} aria-label="Decrease"><Minus className="h-3 w-3" /></button>
                        <span className="w-7 text-center font-mono text-[11px] font-semibold" style={{ color: "var(--t-sec)" }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.size, item.color, item.quantity + 1)} className="flex items-center justify-center w-7 h-7 rounded-full transition-all" style={{ color: "var(--t-ter)", background: "none", border: "none", cursor: "pointer" }} aria-label="Increase"><Plus className="h-3 w-3" /></button>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-sm font-semibold" style={{ color: "var(--t-sec)" }}>₹{(item.price * 84 * item.quantity).toLocaleString('en-IN')}</p>
                        {item.quantity > 1 && <p className="font-mono text-[9px]" style={{ color: "var(--t-quint)" }}>₹{(item.price * 84).toLocaleString('en-IN')} ea</p>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <p className="pt-2">
                <Link to="/products" className="font-mono text-[10px] uppercase tracking-[0.15em] transition-colors" style={{ color: "var(--t-quat)", textDecoration: "none" }}>← Continue shopping</Link>
              </p>
            </div>

            {/* Summary */}
            <div className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-2xl p-6 space-y-5" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
                <h2 className="text-display text-2xl">Summary</h2>
                <div className="space-y-3 pt-2" style={{ borderTop: "1px solid var(--b-1)" }}>
                  {[
                    ["Subtotal", `₹${subtotal.toLocaleString('en-IN')}`],
                    ...(coupon ? [["Discount", `-₹${discountAmount.toLocaleString('en-IN')}`]] : []),
                    ["Shipping", shipping === 0 ? "FREE" : `₹${shipping.toLocaleString('en-IN')}`],
                    ["Tax (8%)", `₹${tax.toLocaleString('en-IN')}`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between font-mono text-[11px] uppercase tracking-widest">
                      <span style={{ color: "var(--t-quat)" }}>{label}</span>
                      <span style={{ color: "var(--t-sec)" }}>{value}</span>
                    </div>
                  ))}
                  {shipping > 0 && <p className="font-mono text-[9px]" style={{ color: "var(--t-quint)" }}>+₹{(4999 - (subtotal - discountAmount)).toLocaleString('en-IN')} for free shipping</p>}
                  <div className="pt-3 flex justify-between" style={{ borderTop: "1px solid var(--b-1)" }}>
                    <span className="font-sans text-sm font-semibold" style={{ color: "var(--t-sec)" }}>Total</span>
                    <span className="font-mono text-sm font-bold" style={{ color: "var(--t-pri)" }}>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <Link to="/checkout" className="flex w-full items-center justify-center gap-2.5 rounded-full py-3.5 font-sans text-sm font-semibold transition-all hover:scale-[1.01]" style={{ background: "var(--ink)", color: "var(--s-base)", textDecoration: "none" }}>
                  Checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Promo */}
              <div className="rounded-2xl p-5" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
                <p className="font-mono text-[10px] uppercase tracking-[0.15em] mb-3" style={{ color: "var(--t-ter)" }}>Promo code</p>
                {coupon ? (
                  <div className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "color-mix(in srgb, var(--acid) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--acid) 12%, transparent)" }}>
                    <div className="flex items-center gap-2 font-mono text-[11px]" style={{ color: "var(--acid)" }}><Tag className="h-3.5 w-3.5" />{coupon.code} — 20% off</div>
                    <button onClick={removeCoupon} className="font-mono text-[9px] uppercase transition-colors" style={{ color: "var(--t-quat)", background: "none", border: "none", cursor: "pointer" }}>Remove</button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text" placeholder="FESTIVE20" value={promoCode} onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-1 rounded-xl px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest focus:outline-none focus:ring-1 focus:ring-[var(--b-2)]"
                      style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-sec)" }}
                    />
                    <button type="submit" className="rounded-xl px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest flex-shrink-0 transition-colors" style={{ background: "var(--acid)", color: "var(--acid-foreground)", border: "none", cursor: "pointer" }}>Apply</button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations && recommendations.length > 0 && (
          <section className="mt-24 pt-16" style={{ borderTop: "1px solid var(--b-1)" }}>
            <div className="flex items-center gap-3 mb-10">
              <Sparkles className="h-4 w-4" style={{ color: "var(--acid)" }} />
              <h2 className="text-display text-3xl">Algorithms Recommend</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
              {recommendations.map((p) => (
                <Link key={p.id} to="/products/$slug" params={{ slug: p.slug }} className="group block rounded-xl overflow-hidden transition-all duration-300 hover:scale-[1.01]" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)", textDecoration: "none" }}>
                  <div className="aspect-[4/5] overflow-hidden" style={{ background: "var(--s-2)" }}>
                    <img src={productImage(p.images[0])} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <p className="text-[13px] font-medium leading-tight truncate transition-colors" style={{ color: "var(--t-ter)" }}>{p.name}</p>
                    <p className="font-mono text-[11px] mt-1" style={{ color: "var(--t-quat)" }}>₹{p.price.toLocaleString('en-IN')}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
      <Footer />
    </div>
  );
}
