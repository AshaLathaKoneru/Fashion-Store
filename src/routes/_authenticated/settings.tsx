import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { AccountSidebar } from "@/components/site/AccountSidebar";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Sparkles, Save, ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Fit & Style Profile — Fashion Store" }] }),
  component: SettingsPage,
});

interface FitProfile {
  name: string;
  phone: string;
  archetype: string;
  topSize: string;
  bottomSize: string;
  colorPalette: string;
}

function SettingsPage() {
  const { user } = useAuth();
  
  // Profile settings
  const [profile, setProfile] = useState<FitProfile>({
    name: "",
    phone: "",
    archetype: "cyberpunk",
    topSize: "M",
    bottomSize: "32",
    colorPalette: "acid",
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const savedProfile = localStorage.getItem("drip_fit_profile");
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (e) {
        console.error("Failed to load profile", e);
      }
    } else {
      // Default initializations
      setProfile({
        name: user?.user_metadata?.full_name ?? "",
        phone: "",
        archetype: "cyberpunk",
        topSize: "M",
        bottomSize: "32",
        colorPalette: "acid",
      });
    }
  }, [user]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    setTimeout(() => {
      localStorage.setItem("drip_fit_profile", JSON.stringify(profile));
      setIsSaving(false);
      toast.success("Fit profile and styling preferences saved!");
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-[1400px] px-6 py-16">
        <span className="text-eyebrow text-ink/60">/ Account</span>
        <h1 className="text-display mt-4 text-5xl md:text-7xl">
          Hey, <em className="italic">{user?.user_metadata?.full_name ?? user?.email?.split("@")[0]}</em>.
        </h1>

        <div className="mt-16 grid gap-10 md:grid-cols-[260px_1fr]">
          <AccountSidebar activeTab="settings" />

          <section className="space-y-8">
            <div className="flex items-center justify-between border-b border-ink/15 pb-4">
              <h2 className="text-display text-3xl font-bold">Account Settings</h2>
              <span className="font-mono text-xs uppercase tracking-widest text-ink/50 bg-muted px-2 py-0.5 border border-ink/10">
                Fit Profiler Active
              </span>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
              {/* Profile Block */}
              <div className="border-2 border-ink bg-card p-6 md:p-8 space-y-6">
                <h3 className="text-display text-2xl border-b border-ink/10 pb-3">01. Personal Details</h3>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-eyebrow text-ink/60">Full Name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Aidan Garcia"
                      className="mt-2 block w-full border-2 border-ink bg-transparent px-4 py-3 focus:bg-acid/10 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-eyebrow text-ink/60">Phone Number</label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="+1 (555) 019-2834"
                      className="mt-2 block w-full border-2 border-ink bg-transparent px-4 py-3 focus:bg-acid/10 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Fit profile block */}
              <div className="border-2 border-ink bg-card p-6 md:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                  <h3 className="text-display text-2xl">02. Sizing Specs</h3>
                  <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-acid-foreground font-bold bg-acid px-2 py-0.5 border border-ink">
                    <Sparkles className="h-3 w-3 animate-spin" /> ALGORITHM ASSISTED FIT
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-eyebrow text-ink/60">Top / Outer Size</label>
                    <select
                      value={profile.topSize}
                      onChange={(e) => setProfile({ ...profile, topSize: e.target.value })}
                      className="mt-2 block w-full border-2 border-ink bg-transparent px-4 py-3 focus:bg-acid/10 focus:outline-none font-mono text-xs uppercase"
                    >
                      <option value="XS">Extra Small (XS)</option>
                      <option value="S">Small (S)</option>
                      <option value="M">Medium (M)</option>
                      <option value="L">Large (L)</option>
                      <option value="XL">Extra Large (XL)</option>
                      <option value="XXL">Double XL (XXL)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-eyebrow text-ink/60">Waist / Bottom Size</label>
                    <select
                      value={profile.bottomSize}
                      onChange={(e) => setProfile({ ...profile, bottomSize: e.target.value })}
                      className="mt-2 block w-full border-2 border-ink bg-transparent px-4 py-3 focus:bg-acid/10 focus:outline-none font-mono text-xs uppercase"
                    >
                      <option value="28">Size 28</option>
                      <option value="30">Size 30</option>
                      <option value="32">Size 32</option>
                      <option value="34">Size 34</option>
                      <option value="36">Size 36</option>
                      <option value="38">Size 38</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Style Preferences */}
              <div className="border-2 border-ink bg-card p-6 md:p-8 space-y-6">
                <h3 className="text-display text-2xl border-b border-ink/10 pb-3">03. Style Curation</h3>

                <div className="grid gap-6 md:grid-cols-2">
                  {/* Style Archetypes */}
                  <div className="space-y-3">
                    <label className="text-eyebrow text-ink/60">Fashion Archetype</label>
                    <div className="grid gap-2">
                      {[
                        { id: "cyberpunk", label: "⚡ Cyberpunk Brutalist" },
                        { id: "minimalist", label: "🖤 Minimalist Editorial (Zara-esque)" },
                        { id: "streetwear", label: "🛹 Y2K Skate / Streetwear" },
                        { id: "editorial", label: "📖 Warm Pinterest Editorial" },
                      ].map((item) => (
                        <label
                          key={item.id}
                          className={`flex items-center justify-between border-2 border-ink px-4 py-3 cursor-pointer transition-colors ${
                            profile.archetype === item.id
                              ? "bg-acid/20 border-ink font-semibold"
                              : "hover:bg-muted"
                          }`}
                        >
                          <span className="font-mono text-xs">{item.label}</span>
                          <input
                            type="radio"
                            name="archetype"
                            value={item.id}
                            checked={profile.archetype === item.id}
                            onChange={() => setProfile({ ...profile, archetype: item.id })}
                            className="h-4 w-4 border-2 border-ink accent-ink"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Color Palette */}
                  <div className="space-y-3">
                    <label className="text-eyebrow text-ink/60">Curated Color Palettes</label>
                    <div className="grid gap-2">
                      {[
                        { id: "acid", label: "Acid lime, Ink & Bone (Default)" },
                        { id: "monochrome", label: "Strictly Grayscale & Shadow" },
                        { id: "vibrant", label: "Electric Blue & Scarlet Highlights" },
                        { id: "earthy", label: "Olive, Sand & Warm Rust" },
                      ].map((item) => (
                        <label
                          key={item.id}
                          className={`flex items-center justify-between border-2 border-ink px-4 py-3 cursor-pointer transition-colors ${
                            profile.colorPalette === item.id
                              ? "bg-acid/20 border-ink font-semibold"
                              : "hover:bg-muted"
                          }`}
                        >
                          <span className="font-mono text-xs">{item.label}</span>
                          <input
                            type="radio"
                            name="colorPalette"
                            value={item.id}
                            checked={profile.colorPalette === item.id}
                            onChange={() => setProfile({ ...profile, colorPalette: item.id })}
                            className="h-4 w-4 border-2 border-ink accent-ink"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="drip"
                  size="xl"
                  className="w-full md:w-auto px-10 flex items-center justify-center gap-2"
                  disabled={isSaving}
                >
                  <Save className="h-4 w-4" />
                  {isSaving ? "Saving Specs..." : "Save Preferences"}
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
