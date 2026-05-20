import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { Heart, ShoppingBag, Settings as SettingsIcon, LogOut } from "lucide-react";

interface AccountSidebarProps {
  activeTab: "wishlist" | "orders" | "settings";
}

export function AccountSidebar({ activeTab }: AccountSidebarProps) {
  const { user, signOut } = useAuth();

  const links = [
    {
      label: "Wishlist",
      to: "/account",
      id: "wishlist",
      icon: Heart,
    },
    {
      label: "Orders History",
      to: "/orders",
      id: "orders",
      icon: ShoppingBag,
    },
    {
      label: "Account Settings",
      to: "/settings",
      id: "settings",
      icon: SettingsIcon,
    },
  ];

  return (
    <aside className="space-y-6 border-r-0 border-ink/15 pr-0 font-mono text-xs uppercase tracking-widest md:border-r md:pr-8">
      {/* Profile Details Block */}
      <div className="bg-card border-2 border-ink p-6 shadow-brutal-sm md:shadow-none md:border-0 md:bg-transparent md:p-0">
        <span className="text-[10px] text-ink/40">Logged in as</span>
        <h4 className="mt-1 font-sans text-sm font-bold truncate text-ink">{user?.user_metadata?.full_name ?? user?.email?.split("@")[0]}</h4>
        <p className="mt-0.5 text-[10px] text-ink/60 truncate tracking-normal font-mono">{user?.email}</p>
      </div>

      <div className="h-px bg-ink/15 hidden md:block" />

      {/* Nav List */}
      <nav className="flex flex-row flex-wrap gap-2 md:flex-col md:gap-1.5 w-full">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = activeTab === link.id;

          return (
            <Link
              key={link.id}
              to={link.to}
              className={`flex items-center gap-2 border-2 border-ink px-4 py-2 text-center text-[10px] md:text-xs transition-colors md:border-0 md:px-3 md:py-2.5 md:text-left md:w-full ${
                isActive
                  ? "bg-ink text-bone md:bg-acid md:text-ink md:font-bold"
                  : "bg-transparent text-ink/70 hover:bg-muted hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{link.label}</span>
            </Link>
          );
        })}

        <button
          onClick={async () => {
            await signOut();
            window.location.href = "/";
          }}
          className="flex items-center gap-2 border-2 border-ink border-red-500/30 text-red-500 hover:bg-red-500/10 px-4 py-2 text-[10px] md:text-xs transition-colors md:border-0 md:px-3 md:py-2.5 md:text-left md:w-full"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </nav>
    </aside>
  );
}
