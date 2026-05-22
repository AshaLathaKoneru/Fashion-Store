import { createFileRoute, Link, redirect, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Nav } from "@/components/site/Nav";
import { toast } from "sonner";

const searchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/login")({
  validateSearch: (s) => searchSchema.parse(s),
  beforeLoad: async ({ search }) => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: (search.redirect as "/") ?? "/" });
  },
  head: () => ({ meta: [{ title: "Sign in — Fashion Store" }] }),
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const search = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: name },
          },
        });
        if (error) throw error;
        toast.success("Check your email to confirm your account.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.navigate({ to: (search.redirect as "/") ?? "/" });
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Google sign-in failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1400px] grid-cols-1 px-6 md:grid-cols-2">
        <div className="hidden flex-col justify-between border-r-2 border-ink py-16 pr-16 md:flex">
          <span className="text-eyebrow text-ink/60">/ SS·26 access</span>
          <h1 className="text-display text-[7vw] leading-[0.85]">
            The wardrobe
            <br />
            that <em className="italic">thinks</em>
            <br />
            <span className="bg-acid px-2">with you.</span>
          </h1>
          <p className="max-w-sm font-mono text-xs uppercase tracking-widest text-ink/50">
            One account · Fit memory · Personal stylist · Early drops
          </p>
        </div>

        <div className="flex items-center py-16 md:pl-16">
          <div className="w-full max-w-md">
            <div className="mb-8 flex gap-2 font-mono text-xs uppercase tracking-widest">
              <button
                onClick={() => setMode("signin")}
                className={`border-2 border-ink px-4 py-2 ${mode === "signin" ? "bg-ink text-bone" : "bg-transparent"}`}
              >
                Sign in
              </button>
              <button
                onClick={() => setMode("signup")}
                className={`border-2 border-ink px-4 py-2 ${mode === "signup" ? "bg-ink text-bone" : "bg-transparent"}`}
              >
                Create account
              </button>
            </div>

            <h2 className="text-display text-4xl">
              {mode === "signin" ? "Welcome back." : "Join the drop."}
            </h2>

            <form onSubmit={onSubmit} className="mt-8 space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="text-eyebrow text-ink/60">Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 block w-full border-2 border-ink bg-transparent px-4 py-3 focus:bg-acid/10 focus:outline-none"
                    maxLength={80}
                  />
                </div>
              )}
              <div>
                <label className="text-eyebrow text-ink/60">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 block w-full border-2 border-ink bg-transparent px-4 py-3 focus:bg-acid/10 focus:outline-none"
                  maxLength={255}
                />
              </div>
              <div>
                <label className="text-eyebrow text-ink/60">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 block w-full border-2 border-ink bg-transparent px-4 py-3 focus:bg-acid/10 focus:outline-none"
                />
              </div>

              <Button type="submit" variant="drip" size="xl" className="w-full" disabled={loading}>
                {loading ? "..." : mode === "signin" ? "Sign in" : "Create account"}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-4 font-mono text-[10px] uppercase tracking-widest text-ink/40">
              <span className="h-px flex-1 bg-ink/15" /> or <span className="h-px flex-1 bg-ink/15" />
            </div>

            <Button
              type="button"
              onClick={onGoogle}
              variant="outlineInk"
              size="xl"
              className="w-full"
              disabled={loading}
            >
              Continue with Google
            </Button>

            <p className="mt-8 text-center font-mono text-[10px] uppercase tracking-widest text-ink/50">
              <Link to="/" className="hover:text-ink">← Back to Fashion Store</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
