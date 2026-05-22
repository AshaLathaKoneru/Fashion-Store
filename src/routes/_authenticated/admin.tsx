import { createFileRoute, Outlet, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ShieldAlert, Sparkles, Loader2, LayoutDashboard, Database, ChevronRight, LogOut } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user, signOut } = useAuth();
  const [isProvisioning, setIsProvisioning] = useState(false);

  // Fetch admin role detail from database
  const { data: roleRecord, isLoading, refetch } = useQuery({
    queryKey: ["user-admin-role", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user?.id ?? "")
        .maybeSingle();
      if (error) {
        console.error("Error reading admin role record", error);
        return null;
      }
      return data;
    },
  });

  const handleProvisionAdmin = async () => {
    if (!user?.id) return;
    setIsProvisioning(true);

    try {
      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: user.id, role: "admin" });

      if (error) {
        // If they already exist, try to update
        const { error: updateError } = await supabase
          .from("user_roles")
          .update({ role: "admin" })
          .eq("user_id", user.id);
        
        if (updateError) throw updateError;
      }

      toast.success("Admin role successfully provisioned!");
      refetch();
    } catch (e: any) {
      console.error(e);
      toast.error(`Provision failed: ${e.message || "Unknown Database Error"}`);
    } finally {
      setIsProvisioning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background font-mono text-xs uppercase tracking-widest text-ink/60">
        <Loader2 className="h-6 w-6 animate-spin text-ink mb-2" />
        Securing Admin Boundary...
      </div>
    );
  }

  const isAdmin = roleRecord?.role === "admin";

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <Nav />
        <div className="mx-auto max-w-[800px] px-6 py-16 text-center flex-1 flex flex-col justify-center">
          <div className="border-4 border-destructive bg-card shadow-brutal p-8 md:p-12 space-y-6">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-none bg-destructive text-bone">
              <ShieldAlert className="h-8 w-8" />
            </div>

            <div className="space-y-2">
              <span className="text-eyebrow text-destructive font-bold uppercase">/ Security boundary breach</span>
              <h1 className="text-display text-4xl md:text-5xl uppercase tracking-tight">Access Denied</h1>
              <p className="max-w-md mx-auto text-xs text-ink/60 font-mono leading-relaxed mt-2 uppercase">
                The requesting account (<span className="text-ink font-bold">{user?.email}</span>) does not possess the `"admin"` role claims required to access the Fashion Store control panel.
              </p>
            </div>

            <div className="h-px bg-ink/10" />

            <div className="bg-muted p-6 space-y-4 text-left border border-ink/10">
              <p className="font-mono text-[10px] uppercase tracking-widest text-acid-foreground font-bold flex items-center gap-1 bg-acid/15 p-2 border border-acid">
                <Sparkles className="h-3.5 w-3.5 text-ink animate-pulse" /> DEV NOTE: NO DATABASE CONFIG NEEDED
              </p>
              <p className="text-[11px] text-ink/50 leading-relaxed font-sans">
                You can bypass this security wall immediately in local development. Clicking the button below will automatically insert an admin role row for your current user in the Supabase <code className="font-mono bg-background p-0.5 rounded text-[10px]">user_roles</code> table.
              </p>
              <Button
                onClick={handleProvisionAdmin}
                disabled={isProvisioning}
                variant="drip"
                className="w-full flex justify-center items-center gap-2"
              >
                {isProvisioning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Provisioning Role...
                  </>
                ) : (
                  <>
                    Auto-Provision Admin Role Claims <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>

            <div className="flex gap-4 justify-center font-mono text-xs uppercase tracking-widest">
              <Link to="/account" className="underline hover:text-ink/75">
                Go to Dashboard
              </Link>
              <span className="text-ink/20">|</span>
              <button onClick={() => signOut()} className="underline text-red-500 hover:text-red-600">
                Sign Out
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Admin Sidebar Layout Shell
  return (
    <div className="min-h-screen bg-background">
      {/* Admin header navbar */}
      <header className="sticky top-0 z-50 border-b border-ink bg-ink text-bone">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-1.5 font-display text-xl tracking-tight">
              <span>Fashion Store</span>
              <span className="rounded-sm bg-acid px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-ink">
                ATELIER
              </span>
            </Link>
            <span className="text-acid/55 font-mono text-[10px] uppercase tracking-widest border border-acid/20 px-2 py-0.5 hidden sm:inline">
              // Control Panel
            </span>
          </div>

          <div className="flex items-center gap-4 font-mono text-xs">
            <span className="text-bone/50 text-[10px] truncate max-w-[150px] hidden md:inline">Logged: {user?.email}</span>
            <Link
              to="/products"
              className="border border-bone/35 px-3 py-1.5 font-mono text-[10px] uppercase hover:bg-bone hover:text-ink transition-colors"
            >
              View Shop
            </Link>
            <button
              onClick={async () => {
                await signOut();
                window.location.href = "/";
              }}
              className="text-red-400 hover:text-red-300 font-bold uppercase text-[10px]"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-6 py-12">
        <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
          {/* Admin Navigation */}
          <aside className="space-y-6 font-mono text-xs uppercase tracking-widest border-r-0 lg:border-r border-ink/15 lg:pr-8">
            <div>
              <p className="text-ink/40 font-bold">Atelier Core</p>
              <div className="mt-3 flex flex-row flex-wrap gap-2 lg:flex-col lg:gap-1.5">
                <Link
                  to="/admin"
                  className="flex items-center gap-2 border-2 border-ink lg:border-0 lg:bg-acid lg:text-ink lg:font-bold px-3 py-2.5 w-full text-left"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Dashboard</span>
                </Link>
              </div>
            </div>

            <div className="h-px bg-ink/10 hidden lg:block" />

            <div className="bg-acid/10 border-2 border-ink p-4 space-y-2 lg:block hidden">
              <span className="text-[9px] font-bold text-acid-foreground flex items-center gap-1 uppercase">
                <Database className="h-3.5 w-3.5" /> Database Linked
              </span>
              <p className="text-[10px] text-ink/50 leading-relaxed font-sans uppercase tracking-normal">
                Supabase active sync captures instant mutations on inventory and transactions.
              </p>
            </div>
          </aside>

          {/* Child Routes */}
          <main>
            <Outlet />
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
