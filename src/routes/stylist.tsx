import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useCart } from "@/hooks/use-cart";
import { productImage } from "@/lib/product-images";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Sparkles, Send, ShoppingBag, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/stylist")({
  head: () => ({
    meta: [
      { title: "AI Stylist — Fashion Store" },
      { name: "description", content: "Chat with the Fashion Store styling algorithm for personalized outfit curation." },
    ],
  }),
  component: StylistPage,
});

interface Message {
  id: string;
  sender: "user" | "stylist";
  text: string;
  timestamp: string;
  suggestedProducts?: any[];
}

function StylistPage() {
  const { addToCart } = useCart();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [fitProfile, setFitProfile] = useState<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { data: catalog = [] } = useQuery({
    queryKey: ["stylist-catalog"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_active", true);
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const saved = localStorage.getItem("drip_fit_profile");
    if (saved) setFitProfile(JSON.parse(saved));
    setMessages([{
      id: "welcome",
      sender: "stylist",
      text: saved
        ? `Welcome back. Fit profile loaded — ${JSON.parse(saved).archetype?.toUpperCase()}, ${JSON.parse(saved).topSize}/${JSON.parse(saved).bottomSize}. What aesthetic boundary shall we push today?`
        : "Styling engine online. Tell me the vibe, event, or mood — and I'll compose a shoppable outfit curation for you.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }]);
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  const getStylingRecommendation = (userMessage: string) => {
    const text = userMessage.toLowerCase();
    let archetype = fitProfile?.archetype || "editorial";
    if (text.includes("cyber") || text.includes("brutal") || text.includes("tech")) archetype = "cyberpunk";
    else if (text.includes("minimal") || text.includes("zara") || text.includes("clean")) archetype = "minimalist";
    else if (text.includes("street") || text.includes("skate") || text.includes("y2k")) archetype = "streetwear";
    else if (text.includes("editorial") || text.includes("warm") || text.includes("chic")) archetype = "editorial";

    const responses: Record<string, { text: string; filter: (p: any) => boolean }> = {
      cyberpunk: { text: "Boundary-pushing curation compiled. Futuristic dark brutalist silhouette — structured monochrome, utility cargo, high-contrast geometry.", filter: (p) => p.name.toLowerCase().includes("cyber") || p.name.toLowerCase().includes("cargo") || p.colors?.some((c: string) => c.toLowerCase().includes("black")) },
      minimalist: { text: "High-end minimalism curated. Draping silhouettes, warm off-white organic hues, zero loud branding — effortless and elevated.", filter: (p) => p.name.toLowerCase().includes("minimal") || p.name.toLowerCase().includes("shirt") || p.colors?.some((c: string) => ["bone","sand","white","cream"].some(x => c.toLowerCase().includes(x))) },
      streetwear: { text: "Y2K retro skate edit assembled. Heavy-weight cotton drop-shoulders, oversized box cuts, raw tactical denim.", filter: (p) => p.name.toLowerCase().includes("hoodie") || p.name.toLowerCase().includes("cargo") || p.name.toLowerCase().includes("jacket") },
      editorial: { text: "Warm editorial aesthetic assembled. Classical European summer inspiration — textured knits, relaxed linen, vintage tones.", filter: (p) => p.is_trending === true || p.name.toLowerCase().includes("shirt") },
    };
    const { text: responseText, filter } = responses[archetype] || responses.editorial;
    let matches = catalog.filter(filter).slice(0, 3);
    if (matches.length === 0) matches = catalog.slice(0, 2);
    return { responseText, matches };
  };

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;
    const userMsg: Message = { id: `u-${Date.now()}`, sender: "user", text: textToSend, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);
    setTimeout(() => {
      const { responseText, matches } = getStylingRecommendation(textToSend);
      setMessages((prev) => [...prev, { id: `s-${Date.now()}`, sender: "stylist", text: responseText, suggestedProducts: matches, timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]);
      setIsTyping(false);
    }, 1200);
  };

  const handleAddOutfitToBag = (products: any[]) => {
    products.forEach((p) => addToCart({ id: p.id, name: p.name, price: p.price, image: p.images[0], size: fitProfile?.topSize || "M", color: p.colors?.[0] || null, slug: p.slug }));
    toast.success(`Styled look added — ${products.length} items`);
  };

  const quickReplies = ["Assemble a cyberpunk streetwear outfit", "Recommend a relaxed warm minimalist look", "Curate an editorial fit for an art gallery"];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--s-base)" }}>
      <Nav />
      <div className="flex-1 mx-auto w-full max-w-[1000px] px-6 py-12 flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between mb-10 flex-wrap gap-4">
          <div>
            <p className="text-eyebrow mb-3">/ Styling Atelier</p>
            <h1 className="text-display" style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)", lineHeight: "0.9" }}>
              AI <em className="italic" style={{ color: "var(--t-ter)" }}>stylist.</em>
            </h1>
          </div>
          <div className="flex items-center gap-2 rounded-full px-4 py-2 mt-1"
            style={{ background: "color-mix(in srgb, var(--acid) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--acid) 12%, transparent)" }}
          >
            <span className="pulse-dot" />
            <span className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: "var(--acid)" }}>
              Styling Engine Active
            </span>
          </div>
        </div>

        {/* Chat panel */}
        <div className="flex flex-col flex-1 rounded-2xl overflow-hidden" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)", minHeight: 560 }}>
          {/* Top bar */}
          <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: "1px solid var(--b-1)", background: "var(--s-input)" }}>
            <div className="flex items-center gap-2.5">
              <div className="flex gap-1">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--s-3)" }} />
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--s-3)" }} />
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: "color-mix(in srgb, var(--acid) 30%, transparent)" }} />
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.2em]" style={{ color: "var(--t-quint)" }}>FS-STYLING-CORE v3.8</span>
            </div>
            <button
              onClick={() => setMessages([{ id: "reset", sender: "stylist", text: "Styling engine restarted. Tell me what you need.", timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }])}
              className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest transition-colors"
              style={{ color: "var(--t-quint)", background: "none", border: "none", cursor: "pointer" }}
            >
              <RefreshCw className="h-3 w-3" /> Reset
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col" style={{ maxHeight: 540 }}>
            {messages.map((msg) => {
              const isStylist = msg.sender === "stylist";
              return (
                <div key={msg.id} className={`flex gap-3 max-w-[88%] animate-fade-up ${isStylist ? "" : "ml-auto flex-row-reverse"}`}>
                  <div
                    className="h-7 w-7 rounded-full flex items-center justify-center flex-shrink-0 font-mono text-[9px] font-bold"
                    style={isStylist ? { background: "var(--acid)", color: "var(--acid-foreground)" } : { background: "var(--s-3)", color: "var(--t-sec)" }}
                  >
                    {isStylist ? "AI" : "U"}
                  </div>
                  <div className="space-y-3">
                    <div
                      className="px-4 py-3 rounded-2xl text-[13px] leading-relaxed"
                      style={isStylist
                        ? { background: "var(--s-2)", border: "1px solid var(--b-1)", color: "var(--t-sec)" }
                        : { background: "var(--s-3)", border: "1px solid var(--b-2)", color: "var(--t-pri)" }
                      }
                    >
                      <p>{msg.text}</p>
                      <span className="block font-mono text-[8px] uppercase tracking-widest mt-2 text-right" style={{ color: "var(--t-quint)" }}>
                        {msg.timestamp}
                      </span>
                    </div>

                    {isStylist && msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                      <div className="rounded-2xl overflow-hidden p-4 space-y-4 animate-in slide-in-from-bottom duration-300"
                        style={{ background: "var(--s-2)", border: "1px solid var(--b-1)" }}
                      >
                        <p className="font-mono text-[9px] uppercase tracking-[0.18em] flex items-center gap-2" style={{ color: "var(--t-quat)" }}>
                          <Sparkles className="h-3 w-3" style={{ color: "var(--acid)" }} /> AI curated look
                        </p>
                        <div className="grid gap-2.5 grid-cols-3">
                          {msg.suggestedProducts.map((p) => (
                            <Link key={p.id} to="/products/$slug" params={{ slug: p.slug }} className="group block rounded-xl overflow-hidden" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)", textDecoration: "none" }}>
                              <div className="aspect-[3/4] overflow-hidden" style={{ background: "var(--s-2)" }}>
                                <img src={productImage(p.images[0])} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              </div>
                              <div className="p-2">
                                <p className="text-[11px] truncate leading-tight" style={{ color: "var(--t-ter)" }}>{p.name}</p>
                                <p className="font-mono text-[9px] mt-0.5" style={{ color: "var(--t-quat)" }}>₹{(p.price * 84).toLocaleString('en-IN')}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                        <button
                          onClick={() => handleAddOutfitToBag(msg.suggestedProducts!)}
                          className="w-full flex items-center justify-center gap-2 rounded-xl py-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors"
                          style={{ background: "var(--acid)", color: "var(--acid-foreground)" }}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> Add look to bag
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-3">
                <div className="h-7 w-7 rounded-full flex items-center justify-center font-mono text-[9px] font-bold flex-shrink-0" style={{ background: "var(--acid)", color: "var(--acid-foreground)" }}>AI</div>
                <div className="rounded-2xl px-4 py-3 flex items-center gap-1.5" style={{ background: "var(--s-2)", border: "1px solid var(--b-1)" }}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: "var(--t-ter)", animationDelay: `${i * -0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick replies */}
          {messages.length === 1 && (
            <div className="px-6 pb-4 space-y-2.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: "var(--t-quint)" }}>Suggested:</p>
              <div className="flex flex-wrap gap-2">
                {quickReplies.map((reply) => (
                  <button
                    key={reply}
                    onClick={() => handleSend(reply)}
                    className="rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.1em] transition-all"
                    style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-ter)", cursor: "pointer" }}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="px-4 pb-4 pt-2" style={{ borderTop: "1px solid var(--b-1)" }}>
            <div className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: "var(--s-input)", border: "1px solid var(--b-1)" }}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend(input)}
                placeholder="Ask the stylist — describe a vibe, event, or aesthetic..."
                className="flex-1 bg-transparent text-[13px] focus:outline-none"
                style={{ color: "var(--t-sec)", caretColor: "var(--acid)" }}
              />
              <button
                onClick={() => handleSend(input)}
                disabled={!input.trim()}
                className="flex items-center justify-center w-8 h-8 rounded-full transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ background: "var(--acid)", color: "var(--acid-foreground)" }}
                aria-label="Send"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
