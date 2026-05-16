import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Sparkles, Zap, Scan } from "lucide-react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Marquee } from "@/components/site/Marquee";
import { Button } from "@/components/ui/button";
import heroModel from "@/assets/hero-model.jpg";
import flatlay from "@/assets/flatlay.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DRIP AI — The Intelligent Wardrobe" },
      {
        name: "description",
        content:
          "AI-curated fashion. Personal stylist, smart fit, editorial drops. Get dressed by an algorithm with taste.",
      },
      { property: "og:title", content: "DRIP AI — The Intelligent Wardrobe" },
      {
        property: "og:description",
        content: "AI-curated fashion. Personal stylist, smart fit, editorial drops.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />

      {/* HERO */}
      <section className="relative mx-auto max-w-[1400px] px-6 pt-10 md:pt-16">
        <div className="grid gap-10 md:grid-cols-[1.15fr_1fr]">
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 animate-pulse rounded-full bg-acid ring-4 ring-acid/30" />
                <span className="text-eyebrow text-ink/60">SS·26 / FOUNDATION 001</span>
              </div>

              <h1 className="text-display mt-6 text-[15vw] leading-[0.85] md:text-[8.5vw]">
                Dress
                <br />
                like the <em className="italic text-ink/70">algorithm</em>
                <br />
                <span className="inline-block bg-acid px-3">knows you.</span>
              </h1>

              <p className="mt-8 max-w-md text-base text-ink/70 md:text-lg">
                DRIP AI learns your body, your mood, your week — then drops a wardrobe
                that fits all three. No more scrolling. Just wearing.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-3">
                <Button variant="drip" size="xl">
                  Start styling <ArrowUpRight className="ml-1 h-4 w-4" />
                </Button>
                <Button variant="outlineInk" size="xl">
                  Browse the drop
                </Button>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-ink/15 pt-6">
              {[
                { k: "1.2M", v: "fits generated" },
                { k: "98%", v: "size accuracy" },
                { k: "24h", v: "to your door" },
              ].map((s) => (
                <div key={s.v}>
                  <p className="text-display text-3xl md:text-4xl">{s.k}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-ink/50">
                    {s.v}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden border-2 border-ink bg-muted shadow-brutal">
              <img
                src={heroModel}
                alt="Editorial portrait of model in cream knit and black leather"
                width={1080}
                height={1600}
                className="aspect-[4/5] h-full w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-none border-2 border-ink bg-bone px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest">
                <Sparkles className="h-3 w-3" /> AI Pick · 97% match
              </div>
              <div className="absolute bottom-4 right-4 rounded-none border-2 border-ink bg-acid px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                Look 014 / Bone &amp; Ink
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-20">
        <Marquee />
      </div>

      {/* FEATURE TRIO */}
      <section className="mx-auto max-w-[1400px] px-6 py-24">
        <div className="flex items-end justify-between border-b border-ink/15 pb-6">
          <h2 className="text-display max-w-2xl text-5xl md:text-7xl">
            Three minds.
            <br />
            One wardrobe.
          </h2>
          <span className="hidden font-mono text-xs uppercase tracking-widest text-ink/50 md:block">
            / 003 modules
          </span>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              n: "01",
              icon: Sparkles,
              t: "AI Stylist",
              d: "Tell it the occasion. It returns five fits, ranked, with the why behind each.",
            },
            {
              n: "02",
              icon: Scan,
              t: "Fit Engine",
              d: "Three photos. Your true size across 80+ brands. Never returns again.",
            },
            {
              n: "03",
              icon: Zap,
              t: "Live Drops",
              d: "New capsules every Friday — generated, curated, gone in 72 hours.",
            },
          ].map((c) => (
            <article
              key={c.n}
              className="group relative flex flex-col justify-between border-2 border-ink bg-card p-8 transition-all hover:-translate-y-1 hover:shadow-brutal"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-xs tracking-widest text-ink/40">{c.n}</span>
                <c.icon className="h-6 w-6 text-ink transition-colors group-hover:text-acid-foreground" />
              </div>
              <div className="mt-16">
                <h3 className="text-display text-4xl">{c.t}</h3>
                <p className="mt-3 text-sm text-ink/70">{c.d}</p>
              </div>
              <div className="mt-8 flex items-center gap-2 font-mono text-xs uppercase tracking-widest">
                Explore <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SPLIT EDITORIAL */}
      <section className="mx-auto max-w-[1400px] px-6 py-12">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="relative overflow-hidden border-2 border-ink">
            <img
              src={flatlay}
              alt="Flat lay of curated streetwear pieces"
              loading="lazy"
              width={1024}
              height={1024}
              className="aspect-square w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-eyebrow text-ink/60">Capsule 014</span>
            <h3 className="text-display mt-4 text-5xl md:text-6xl">
              Bone &amp; <em className="italic">Ink</em>.
            </h3>
            <p className="mt-6 max-w-md text-ink/70">
              Twelve pieces, infinite combinations. Built around two non-negotiables:
              warm cream knits and matte black leather. The rest is up to the algorithm —
              and you.
            </p>
            <div className="mt-8 grid max-w-md grid-cols-2 gap-x-8 gap-y-3 font-mono text-xs uppercase tracking-widest text-ink/60">
              {["Wool / Cashmere", "Veg-tan Leather", "Box-cut Tailoring", "Drop-shoulder Knits"].map(
                (i) => (
                  <span key={i} className="flex items-center gap-2">
                    <span className="h-1 w-1 bg-acid" />
                    {i}
                  </span>
                ),
              )}
            </div>
            <div className="mt-10">
              <Button variant="ink" size="lg">
                Shop the capsule <ArrowUpRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1400px] px-6 py-24">
        <div className="relative overflow-hidden border-2 border-ink bg-ink p-10 text-bone md:p-20">
          <div className="grid items-end gap-10 md:grid-cols-[1.4fr_1fr]">
            <div>
              <span className="text-eyebrow text-acid">Beta access · 2,431 on the list</span>
              <h3 className="text-display mt-4 text-5xl md:text-7xl">
                Your stylist is
                <br />
                <span className="italic text-acid">awake.</span>
              </h3>
            </div>
            <form className="flex w-full flex-col gap-3">
              <label className="font-mono text-[10px] uppercase tracking-widest text-bone/50">
                Email address
              </label>
              <div className="flex border-2 border-bone bg-transparent">
                <input
                  type="email"
                  placeholder="you@drip.ai"
                  className="flex-1 bg-transparent px-4 py-4 text-bone placeholder:text-bone/40 focus:outline-none"
                />
                <button className="border-l-2 border-bone bg-acid px-6 font-mono text-xs font-bold uppercase tracking-widest text-ink transition-colors hover:bg-bone">
                  Join
                </button>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-bone/40">
                No spam. Just drops.
              </p>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
