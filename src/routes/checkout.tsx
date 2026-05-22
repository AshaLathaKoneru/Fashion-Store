import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/hooks/use-cart";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { productImage } from "@/lib/product-images";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { CreditCard, ShieldCheck, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Fashion Store" },
      { name: "description", content: "Complete your intelligent order." },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, subtotal, discountAmount, shipping, tax, total, coupon, clearCart } = useCart();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardBrand, setCardBrand] = useState<"visa" | "mastercard" | "amex" | "stripe" | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState("");
  const [orderComplete, setOrderComplete] = useState(false);
  const [generatedOrderId, setGeneratedOrderId] = useState("");

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 16) value = value.slice(0, 16);
    if (value.startsWith("4242")) setCardBrand("stripe");
    else if (value.startsWith("4")) setCardBrand("visa");
    else if (value.startsWith("5")) setCardBrand("mastercard");
    else if (value.startsWith("3")) setCardBrand("amex");
    else setCardBrand(null);
    setCardNumber(value.replace(/(\d{4})(?=\d)/g, "$1 "));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) value = `${value.slice(0, 2)}/${value.slice(2)}`;
    setCardExpiry(value);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length > 4) return;
    setCardCvc(value);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name || !address || !city || !zip || !cardNumber || !cardExpiry || !cardCvc) { toast.error("Please complete all fields."); return; }
    if (cardNumber.replace(/\s/g, "").length < 16) { toast.error("Invalid card number."); return; }

    setIsProcessing(true);
    const steps = ["Contacting Stripe gateway...", "Validating card credentials...", "Creating secure token...", "Finalizing order..."];
    let currentStep = 0;
    setProcessingStep(steps[0]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setProcessingStep(steps[currentStep]);
      } else {
        clearInterval(interval);
        const randId = `DRP-${Math.floor(100000 + Math.random() * 900000)}`;
        const newOrder = { id: randId, date: new Date().toLocaleDateString(), total, status: "In Transit", items: items.map((i) => ({ ...i })), shipping: { name, address, city, zip } };
        const existing = JSON.parse(localStorage.getItem("drip_orders") || "[]");
        localStorage.setItem("drip_orders", JSON.stringify([newOrder, ...existing]));
        setGeneratedOrderId(randId);
        setIsProcessing(false);
        setOrderComplete(true);
        clearCart();
        toast.success("Order placed successfully!");
      }
    }, 800);
  };

  const fieldStyle = {
    background: "var(--s-input)", border: "1px solid var(--b-1)",
    borderRadius: 12, padding: "12px 16px",
    color: "var(--t-pri)", width: "100%",
    fontFamily: "var(--font-sans)", fontSize: 14,
    outline: "none", transition: "border-color 0.2s",
  } as React.CSSProperties;

  /* ── SUCCESS ───────────────────────────────── */
  if (orderComplete) {
    return (
      <div className="min-h-screen" style={{ background: "var(--s-base)" }}>
        <Nav />
        <div className="mx-auto max-w-[680px] px-6 py-20 text-center">
          <div className="flex flex-col items-center gap-8 rounded-3xl p-10 md:p-16" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
            <div className="relative">
              <div className="flex items-center justify-center w-20 h-20 rounded-full" style={{ background: "var(--acid)" }}>
                <CheckCircle2 className="h-10 w-10" style={{ color: "var(--acid-foreground)" }} />
              </div>
              <div className="absolute inset-0 rounded-full" style={{ background: "color-mix(in srgb, var(--acid) 20%, transparent)", filter: "blur(20px)" }} />
            </div>
            <div className="space-y-2">
              <span className="text-eyebrow block mb-2">/ SS·26 drop confirmed</span>
              <h1 className="text-display" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}>Order confirmed.</h1>
              <p className="text-[13px] mt-2" style={{ color: "var(--t-quat)" }}>Order ID: <span className="font-mono" style={{ color: "var(--t-sec)" }}>{generatedOrderId}</span></p>
            </div>
            <div className="w-full space-y-3 pt-6" style={{ borderTop: "1px solid var(--b-1)" }}>
              {[["Shipping method","Express courier"],["Estimated arrival","24 – 48 hours"],["Amount paid",`₹${total.toLocaleString('en-IN')}`]].map(([label,value])=>(
                <div key={label} className="flex justify-between font-mono text-[11px] uppercase tracking-widest">
                  <span style={{ color: "var(--t-quat)" }}>{label}</span>
                  <span style={{ color: "var(--t-sec)" }}>{value}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 justify-center mt-2">
              <Link to="/products" className="rounded-full px-7 py-3 font-sans text-sm font-semibold transition-colors" style={{ background: "var(--ink)", color: "var(--s-base)", textDecoration: "none" }}>Continue browsing</Link>
              <Link to="/account" className="rounded-full px-7 py-3 font-sans text-sm font-medium transition-all" style={{ border: "1px solid var(--b-1)", color: "var(--t-ter)", textDecoration: "none" }}>Track order</Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  /* ── FORM ───────────────────────────────────── */
  return (
    <div className="min-h-screen" style={{ background: "var(--s-base)" }}>
      <Nav />
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-12">
        <div className="mb-10">
          <p className="text-eyebrow mb-3">/ Checkout</p>
          <h1 className="text-display" style={{ fontSize: "clamp(3rem, 7vw, 6rem)", lineHeight: "0.88", letterSpacing: "-0.03em" }}>
            Secure <em className="italic" style={{ color: "var(--t-ter)" }}>checkout.</em>
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 py-24 text-center rounded-2xl" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
            <p className="font-mono text-sm uppercase tracking-widest mb-4" style={{ color: "var(--t-quat)" }}>No items to checkout</p>
            <Link to="/products" className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-sans text-sm font-semibold transition-colors" style={{ background: "var(--ink)", color: "var(--s-base)", textDecoration: "none" }}>Shop now</Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            {/* Form */}
            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              {/* Shipping */}
              <div className="rounded-2xl p-6 md:p-8" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
                <h2 className="text-display text-2xl mb-6 pb-4" style={{ borderBottom: "1px solid var(--b-1)" }}>
                  <span className="font-mono text-[10px] uppercase tracking-widest mr-2" style={{ color: "var(--t-quint)" }}>01</span>
                  Shipping
                </h2>
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-eyebrow">Full Name</label>
                      <input required type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Aidan Garcia" style={{ ...fieldStyle, marginTop: 8 }} />
                    </div>
                    <div>
                      <label className="text-eyebrow">Email</label>
                      <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={{ ...fieldStyle, marginTop: 8 }} />
                    </div>
                  </div>
                  <div>
                    <label className="text-eyebrow">Shipping Address</label>
                    <input required type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="1824 Editorial Way, Loft 4" style={{ ...fieldStyle, marginTop: 8 }} />
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="md:col-span-2">
                      <label className="text-eyebrow">City</label>
                      <input required type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="New York" style={{ ...fieldStyle, marginTop: 8 }} />
                    </div>
                    <div>
                      <label className="text-eyebrow">Zip</label>
                      <input required type="text" value={zip} onChange={(e) => setZip(e.target.value)} placeholder="10013" style={{ ...fieldStyle, marginTop: 8 }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment */}
              <div className="rounded-2xl p-6 md:p-8" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
                <div className="flex items-center justify-between mb-6 pb-4" style={{ borderBottom: "1px solid var(--b-1)" }}>
                  <h2 className="text-display text-2xl">
                    <span className="font-mono text-[10px] uppercase tracking-widest mr-2" style={{ color: "var(--t-quint)" }}>02</span>
                    Payment
                  </h2>
                  <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest" style={{ color: "var(--t-quat)" }}>
                    <ShieldCheck className="h-3.5 w-3.5" /> Secure
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-eyebrow">Card Number</label>
                    <div className="flex items-center gap-3 rounded-xl px-4 py-3 mt-2 transition-all" style={{ background: "var(--s-input)", border: "1px solid var(--b-1)" }}>
                      <CreditCard className="h-4 w-4 flex-shrink-0" style={{ color: "var(--t-quat)" }} />
                      <input required type="text" value={cardNumber} onChange={handleCardNumberChange} placeholder="4242 4242 4242 4242" className="flex-1 bg-transparent focus:outline-none font-mono text-sm tracking-widest" style={{ color: "var(--t-pri)" }} />
                      {cardBrand && (
                        <span className="rounded-full px-2.5 py-0.5 font-mono text-[8px] font-bold uppercase" style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-ter)" }}>
                          {cardBrand === "stripe" ? "Test" : cardBrand}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-eyebrow">Expiry</label>
                      <input required type="text" value={cardExpiry} onChange={handleExpiryChange} placeholder="MM/YY" style={{ ...fieldStyle, marginTop: 8, fontFamily: "var(--font-mono)", letterSpacing: "0.1em" }} />
                    </div>
                    <div>
                      <label className="text-eyebrow">CVC</label>
                      <input required type="password" value={cardCvc} onChange={handleCvcChange} placeholder="•••" style={{ ...fieldStyle, marginTop: 8, fontFamily: "var(--font-mono)", letterSpacing: "0.1em" }} />
                    </div>
                  </div>
                  <p className="font-mono text-[9px]" style={{ color: "var(--t-quint)" }}>
                    Tip: Start with <span style={{ color: "var(--t-ter)" }}>4242</span> for Stripe sandbox mode.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 rounded-full py-4 font-sans text-sm font-semibold transition-all hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: "var(--ink)", color: "var(--s-base)", border: "none", cursor: isProcessing ? "not-allowed" : "pointer" }}
              >
                {isProcessing ? (<><Loader2 className="h-4 w-4 animate-spin" /> {processingStep}</>) : (<>Pay & complete order · ₹{total.toLocaleString('en-IN')} <ArrowRight className="h-4 w-4" /></>)}
              </button>
            </form>

            {/* Summary */}
            <div className="lg:sticky lg:top-24">
              <div className="rounded-2xl p-6" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
                <h2 className="text-display text-2xl mb-6 pb-4" style={{ borderBottom: "1px solid var(--b-1)" }}>Order Items</h2>
                <div className="max-h-[320px] overflow-y-auto space-y-4 pr-1">
                  {items.map((item) => (
                    <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4">
                      <div className="h-14 w-11 flex-shrink-0 rounded-lg overflow-hidden" style={{ background: "var(--s-2)" }}>
                        <img src={productImage(item.image)} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium truncate leading-tight" style={{ color: "var(--t-sec)" }}>{item.name}</p>
                        <p className="font-mono text-[10px] uppercase tracking-widest mt-0.5" style={{ color: "var(--t-quat)" }}>QTY: {item.quantity} · {item.size}</p>
                      </div>
                      <p className="font-mono text-xs font-semibold flex-shrink-0" style={{ color: "var(--t-ter)" }}>₹{(item.price * 84 * item.quantity).toLocaleString('en-IN')}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-6 space-y-3" style={{ borderTop: "1px solid var(--b-1)" }}>
                  {[
                    ["Subtotal", `₹${subtotal.toLocaleString('en-IN')}`],
                    ...(coupon ? [["Discount (20%)", `-₹${discountAmount.toLocaleString('en-IN')}`]] : []),
                    ["Shipping", shipping === 0 ? "FREE" : `₹${shipping.toLocaleString('en-IN')}`],
                    ["Tax (8%)", `₹${tax.toLocaleString('en-IN')}`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between font-mono text-[11px] uppercase tracking-widest">
                      <span style={{ color: "var(--t-quat)" }}>{label}</span>
                      <span style={{ color: "var(--t-ter)" }}>{value}</span>
                    </div>
                  ))}
                  <div className="pt-3 flex justify-between" style={{ borderTop: "1px solid var(--b-1)" }}>
                    <span className="font-sans text-sm font-semibold" style={{ color: "var(--t-sec)" }}>Total</span>
                    <span className="font-mono text-sm font-bold" style={{ color: "var(--t-pri)" }}>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
