import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { AccountSidebar } from "@/components/site/AccountSidebar";
import { productImage } from "@/lib/product-images";
import { useAuth } from "@/hooks/use-auth";
import { ShoppingBag, Truck, Package, CheckCircle2, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({ meta: [{ title: "Your Orders — Fashion Store" }] }),
  component: OrdersPage,
});

interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string | null;
  color: string | null;
  quantity: number;
  slug: string;
}

interface Order {
  id: string;
  date: string;
  total: number;
  status: string;
  items: OrderItem[];
  shipping: {
    name: string;
    address: string;
    city: string;
    zip: string;
  };
}

function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const savedOrders = localStorage.getItem("fashion_orders");
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (e) {
        console.error("Failed to parse orders", e);
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <div className="mx-auto max-w-[1400px] px-6 py-16">
        <span className="text-eyebrow text-ink/60">/ Account</span>
        <h1 className="text-display mt-4 text-5xl md:text-7xl">
          Hey, <em className="italic">{user?.user_metadata?.full_name ?? user?.email?.split("@")[0]}</em>.
        </h1>

        <div className="mt-16 grid gap-10 md:grid-cols-[260px_1fr]">
          <AccountSidebar activeTab="orders" />

          <section>
            <div className="flex items-center justify-between border-b border-ink/15 pb-4">
              <h2 className="text-display text-3xl">Orders History</h2>
              <span className="font-mono text-xs uppercase tracking-widest text-ink/50">
                {orders.length} orders
              </span>
            </div>

            {!isMounted ? (
              <div className="mt-8 space-y-6">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-48 w-full animate-pulse border-2 border-ink/10 bg-muted" />
                ))}
              </div>
            ) : orders.length > 0 ? (
              <div className="mt-8 space-y-8">
                {orders.map((order) => (
                  <div key={order.id} className="border-2 border-ink bg-card shadow-brutal-sm p-6 space-y-6">
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-4">
                      <div className="space-y-1">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-ink/50">Order Reference</p>
                        <p className="font-mono text-sm font-bold text-ink">{order.id}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-ink/50">Placed On</p>
                        <p className="font-mono text-sm">{order.date}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-ink/50">Total Paid</p>
                        <p className="font-mono text-sm font-bold">₹{order.total.toLocaleString('en-IN')}</p>
                      </div>
                      <div className="flex items-center gap-2 border-2 border-ink bg-acid px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
                        <Truck className="h-3.5 w-3.5" /> {order.status}
                      </div>
                    </div>

                    {/* Shipping Status tracker bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-ink/50">
                        <span>Confirmed</span>
                        <span>Shipped</span>
                        <span>In Transit</span>
                        <span>Delivered</span>
                      </div>
                      <div className="relative h-2 border border-ink bg-muted">
                        <div className="absolute top-0 bottom-0 left-0 bg-acid border-r border-ink w-3/4 animate-in slide-in-from-left duration-1000" />
                        <div className="absolute -top-1 left-0 h-4 w-4 rounded-full border-2 border-ink bg-acid" />
                        <div className="absolute -top-1 left-1/4 h-4 w-4 rounded-full border-2 border-ink bg-acid" />
                        <div className="absolute -top-1 left-2/4 h-4 w-4 rounded-full border-2 border-ink bg-acid" />
                        <div className="absolute -top-1 left-3/4 h-4 w-4 rounded-full border-2 border-ink bg-acid" />
                      </div>
                    </div>

                    {/* Items Grid */}
                    <div className="divide-y divide-ink/10">
                      {order.items.map((item) => (
                        <div key={`${item.id}-${item.size}-${item.color}`} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                          <div className="h-16 w-12 flex-shrink-0 border border-ink/20 bg-muted">
                            <img
                              src={productImage(item.image)}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <Link to="/products/$slug" params={{ slug: item.slug }} className="font-display text-lg hover:underline truncate block">
                              {item.name}
                            </Link>
                            <p className="font-mono text-[10px] text-ink/50 uppercase tracking-widest mt-1">
                              Quantity: {item.quantity} · Size: {item.size ?? "N/A"} · Color: {item.color ?? "N/A"}
                            </p>
                          </div>
                          <p className="font-mono text-xs font-semibold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Address footer block */}
                    <div className="border-t border-ink/10 pt-4 font-mono text-[10px] uppercase tracking-widest text-ink/50 flex flex-wrap justify-between gap-2">
                      <span>Delivery Address: {order.shipping.name}, {order.shipping.address}, {order.shipping.city}, {order.shipping.zip}</span>
                      <span className="text-ink font-semibold">Courier: DHL Express</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-16 flex flex-col items-center gap-4 border-2 border-dashed border-ink/30 py-20 text-center">
                <ShoppingBag className="h-8 w-8 text-ink/40" />
                <p className="font-mono text-xs uppercase tracking-widest text-ink/50">
                  No orders placed yet
                </p>
                <Link
                  to="/products"
                  className="border-2 border-ink bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-bone hover:bg-acid hover:text-ink"
                >
                  Start shopping <ArrowRight className="ml-1.5 h-3.5 w-3.5 inline" />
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
