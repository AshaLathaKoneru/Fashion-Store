import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Plus,
  Trash2,
  Edit2,
  FolderOpen,
  DollarSign,
  TrendingUp,
  Percent,
  Sparkles,
  Loader2,
  Eye,
} from "lucide-react";
import { productImage } from "@/lib/product-images";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "Atelier Control — Fashion Store" }] }),
  component: AdminDashboardPage,
});

// Chart mock data formatted matching brand aesthetics
const salesData = [
  { month: "Jan", revenue: 8400, matchedFits: 92 },
  { month: "Feb", revenue: 12500, matchedFits: 93 },
  { month: "Mar", revenue: 19800, matchedFits: 95 },
  { month: "Apr", revenue: 24200, matchedFits: 94 },
  { month: "May", revenue: 31000, matchedFits: 97 },
  { month: "Jun", revenue: 42810, matchedFits: 98 },
];

function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState<any>(null);
  const [seedingProgress, setSeedingProgress] = useState<string | null>(null);

  const handleBulkSeed = async () => {
    try {
      setSeedingProgress("Initializing SS26 curation...");
      const seededProducts = generateSeedData(categories);
      
      const batchSize = 10;
      const total = seededProducts.length;
      
      for (let i = 0; i < total; i += batchSize) {
        const batch = seededProducts.slice(i, i + batchSize).map(p => ({
          name: p.name,
          slug: p.slug,
          description: p.description,
          price: p.price,
          compare_at_price: p.compare_at_price,
          category_id: p.category_id,
          images: p.images,
          sizes: p.sizes,
          colors: p.colors.split(",").map((c: string) => c.trim()),
          tags: p.tags,
          inventory: p.inventory,
          is_trending: p.is_trending,
          is_featured: p.is_featured,
          is_active: p.is_active,
          rating: p.rating,
          review_count: p.review_count
        }));
        
        setSeedingProgress(`Curated ${i + batch.length}/${total} drops...`);
        
        const { error } = await supabase.from("products").insert(batch);
        if (error) throw error;
      }
      
      setSeedingProgress(null);
      toast.success("100 pristine apparel drops (50 Men / 50 Girls) successfully curated!");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    } catch (e: any) {
      setSeedingProgress(null);
      toast.error(`Atelier seed malfunction: ${e.message}`);
    }
  };

  // Form Fields State
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    compareAtPrice: "",
    sizes: "S, M, L, XL",
    colors: "Ink Black, Acid Lime, Off-White",
    inventory: "50",
    isTrending: false,
    isFeatured: false,
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600",
    categorySlug: "jackets",
  });

  // Query categories
  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*");
      if (error) throw error;
      return data;
    },
  });

  // Query products
  const { data: products = [], isLoading: isProductsLoading } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Add Product Mutation
  const addProductMutation = useMutation({
    mutationFn: async (payload: any) => {
      // Find category id
      const cat = categories.find((c) => c.slug === payload.categorySlug);
      
      const insertData = {
        name: payload.name,
        slug: payload.name.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, ""),
        price: parseFloat(payload.price),
        compare_at_price: payload.compareAtPrice ? parseFloat(payload.compareAtPrice) : null,
        sizes: payload.sizes.split(",").map((s: string) => s.trim()),
        colors: payload.colors.split(",").map((c: string) => c.trim()),
        inventory: parseInt(payload.inventory),
        is_trending: payload.isTrending,
        is_featured: payload.isFeatured,
        images: [payload.imageUrl],
        is_active: true,
        category_id: cat?.id || null,
      };

      const { data, error } = await supabase.from("products").insert(insertData).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success("New drop product successfully curated!");
      setIsAddModalOpen(false);
      resetForm();
    },
    onError: (e: any) => {
      toast.error(`Drop curation failed: ${e.message}`);
    },
  });

  // Edit Product Mutation
  const editProductMutation = useMutation({
    mutationFn: async (payload: any) => {
      const cat = categories.find((c) => c.slug === payload.categorySlug);
      
      const updateData = {
        name: payload.name,
        slug: payload.name.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, ""),
        price: parseFloat(payload.price),
        compare_at_price: payload.compareAtPrice ? parseFloat(payload.compareAtPrice) : null,
        sizes: payload.sizes.split(",").map((s: string) => s.trim()),
        colors: payload.colors.split(",").map((c: string) => c.trim()),
        inventory: parseInt(payload.inventory),
        is_trending: payload.isTrending,
        is_featured: payload.isFeatured,
        category_id: cat?.id || null,
      };

      const { error } = await supabase
        .from("products")
        .update(updateData)
        .eq("id", isEditing.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success("Product specs updated successfully!");
      setIsEditing(null);
      resetForm();
    },
    onError: (e: any) => {
      toast.error(`Update failed: ${e.message}`);
    },
  });

  // Delete Product Mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      const { error } = await supabase.from("products").delete().eq("id", productId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success("Product removed from catalog.");
    },
    onError: (e: any) => {
      toast.error(`Delete failed: ${e.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      compareAtPrice: "",
      sizes: "S, M, L, XL",
      colors: "Ink Black, Acid Lime, Off-White",
      inventory: "50",
      isTrending: false,
      isFeatured: false,
      imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600",
      categorySlug: "jackets",
    });
  };

  const handleOpenEdit = (product: any) => {
    const cat = categories.find((c) => c.id === product.category_id);
    setIsEditing(product);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      compareAtPrice: product.compare_at_price ? product.compare_at_price.toString() : "",
      sizes: product.sizes?.join(", ") || "",
      colors: product.colors?.join(", ") || "",
      inventory: product.inventory.toString(),
      isTrending: product.is_trending || false,
      isFeatured: product.is_featured || false,
      imageUrl: product.images?.[0] || "",
      categorySlug: cat?.slug || "jackets",
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing) {
      editProductMutation.mutate(formData);
    } else {
      addProductMutation.mutate(formData);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Stats Grid ─────────────────────────────────── */}
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        {[
          { label: "Total Revenue", val: "₹35,53,230", inc: "+18.2%", icon: DollarSign, positive: true },
          { label: "Match Rate", val: "94.2%", inc: "+2.4%", icon: Sparkles, positive: true },
          { label: "Orders", val: "394", inc: "+12.4%", icon: TrendingUp, positive: true },
          { label: "Products", val: products.length.toString(), inc: "Live", icon: FolderOpen, positive: true },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="rounded-2xl p-5"
              style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: "var(--t-quat)" }}>{stat.label}</span>
                <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: "var(--s-input)" }}>
                  <Icon className="h-3.5 w-3.5" style={{ color: "var(--t-ter)" }} />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-display text-2xl font-bold" style={{ color: "var(--t-pri)" }}>{stat.val}</span>
                <span
                  className="font-mono text-[9px] font-bold uppercase tracking-widest rounded-full px-2 py-0.5"
                  style={{ background: "color-mix(in srgb, var(--acid) 12%, transparent)", color: "var(--acid)", border: "1px solid color-mix(in srgb, var(--acid) 25%, transparent)" }}
                >
                  {stat.inc}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Revenue Chart ──────────────────────────────── */}
      <div className="rounded-2xl p-6" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
        <div className="flex items-center justify-between mb-6 pb-4" style={{ borderBottom: "1px solid var(--b-1)" }}>
          <div>
            <h3 className="text-display text-xl" style={{ color: "var(--t-pri)" }}>Revenue Trend</h3>
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] mt-1" style={{ color: "var(--t-quat)" }}>MoM Revenue · Algorithm Match Rate</p>
          </div>
          <span
            className="font-mono text-[9px] uppercase tracking-widest font-bold rounded-full px-3 py-1"
            style={{ background: "color-mix(in srgb, var(--acid) 10%, transparent)", color: "var(--acid)", border: "1px solid color-mix(in srgb, var(--acid) 20%, transparent)" }}
          >
            Stable Sync
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--acid)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--acid)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="var(--b-2)" fontSize={9} fontFamily="monospace" tick={{ fill: "var(--t-quat)" }} />
              <YAxis stroke="var(--b-2)" fontSize={9} fontFamily="monospace" tick={{ fill: "var(--t-quat)" }} />
              <Tooltip
                contentStyle={{
                  background: "var(--s-2)",
                  border: "1px solid var(--b-2)",
                  borderRadius: "10px",
                  color: "var(--t-sec)",
                  fontFamily: "monospace",
                  fontSize: "10px",
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="var(--acid)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRevenue)"
                name="Revenue ($)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Product Catalog ────────────────────────────── */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "var(--s-1)", border: "1px solid var(--b-1)" }}>
        {/* Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 p-5"
          style={{ borderBottom: "1px solid var(--b-1)", background: "var(--s-base)" }}
        >
          <div>
            <h3 className="text-display text-xl" style={{ color: "var(--t-pri)" }}>Catalog</h3>
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] mt-0.5" style={{ color: "var(--t-quat)" }}>Insert, update, curate live items</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={handleBulkSeed}
              disabled={!!seedingProgress}
              className="flex items-center gap-1.5 rounded-xl px-4 py-2 font-mono text-[9px] font-bold uppercase tracking-widest transition-all disabled:opacity-50"
              style={{ background: "var(--s-2)", border: "1px solid var(--b-2)", color: "var(--t-sec)" }}
            >
              {seedingProgress ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--acid)" }} />
              )}
              {seedingProgress || "Seed SS26 (100 items)"}
            </Button>
            <Button
              onClick={() => {
                resetForm();
                setIsEditing(null);
                setIsAddModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl px-4 py-2 font-mono text-[9px] font-bold uppercase tracking-widest transition-all"
              style={{ background: "var(--acid)", color: "var(--acid-foreground)" }}
            >
              <Plus className="h-3.5 w-3.5" /> New Product
            </Button>
          </div>
        </div>

        {/* Table */}
        {isProductsLoading ? (
          <div className="flex py-16 items-center justify-center gap-2 font-mono text-[10px] uppercase" style={{ color: "var(--t-quat)" }}>
            <Loader2 className="h-4 w-4 animate-spin" /> Syncing catalog...
          </div>
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="font-mono text-[9px] uppercase tracking-[0.18em]" style={{ color: "var(--t-quat)", borderBottom: "1px solid var(--b-1)" }}>
                  <th className="px-5 py-3 font-normal">Product</th>
                  <th className="px-5 py-3 font-normal text-center">Variants</th>
                  <th className="px-5 py-3 font-normal text-right">Price</th>
                  <th className="px-5 py-3 font-normal text-center">Stock</th>
                  <th className="px-5 py-3 font-normal text-center">Tags</th>
                  <th className="px-5 py-3 font-normal text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, idx) => (
                  <tr
                    key={p.id}
                    className="transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                    style={idx < products.length - 1 ? { borderBottom: "1px solid var(--b-1)" } : {}}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-8 flex-shrink-0 rounded-lg overflow-hidden" style={{ background: "var(--s-base)", border: "1px solid var(--b-1)" }}>
                          <img
                            src={productImage(p.images?.[0] || "")}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="text-[13px] font-medium leading-tight" style={{ color: "var(--t-sec)" }}>{p.name}</p>
                          <p className="font-mono text-[9px] mt-0.5" style={{ color: "var(--t-quint)" }}>{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="font-mono text-[9px] uppercase" style={{ color: "var(--t-quat)" }}>
                        {p.sizes?.length || 0}sz · {p.colors?.length || 0}col
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <p className="font-mono text-[12px] font-semibold" style={{ color: "var(--t-sec)" }}>₹{(p.price * 84).toLocaleString('en-IN')}</p>
                      {p.compare_at_price && (
                        <p className="font-mono text-[9px] line-through mt-0.5" style={{ color: "var(--t-quint)" }}>₹{(p.compare_at_price * 84).toLocaleString('en-IN')}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className="font-mono text-[9px] font-bold uppercase rounded-full px-2 py-0.5"
                        style={p.inventory <= 5
                          ? { background: "rgba(239,68,68,0.1)", color: "rgb(239,68,68)", border: "1px solid rgba(239,68,68,0.2)" }
                          : { background: "rgba(34,197,94,0.1)", color: "var(--acid)", border: "1px solid color-mix(in srgb, var(--acid) 30%, transparent)" }
                        }
                      >
                        {p.inventory}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex justify-center gap-1">
                        {p.is_trending && (
                          <span className="rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase" style={{ background: "rgba(251,146,60,0.1)", color: "rgb(234,88,12)", border: "1px solid rgba(251,146,60,0.2)" }}>Trending</span>
                        )}
                        {p.is_featured && (
                          <span className="rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase" style={{ background: "color-mix(in srgb, var(--acid) 12%, transparent)", color: "var(--acid)", border: "1px solid color-mix(in srgb, var(--acid) 25%, transparent)" }}>Featured</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:bg-secondary hover:text-foreground active:scale-90"
                          style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-quat)" }}
                          aria-label="Edit"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Remove ${p.name} from catalog?`)) {
                              deleteProductMutation.mutate(p.id);
                            }
                          }}
                          className="flex items-center justify-center w-7 h-7 rounded-lg transition-all hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400"
                          style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-quat)" }}
                          aria-label="Delete"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--t-quat)" }}>
            Catalog empty. Curate your first product.
          </div>
        )}
      </div>

      {/* ── Add/Edit Modal ─────────────────────────────── */}
      {(isAddModalOpen || isEditing) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div
            className="fixed inset-0 backdrop-blur-md"
            onClick={() => { setIsAddModalOpen(false); setIsEditing(null); }}
          />

          <div
            className="relative max-w-lg w-full rounded-2xl p-6 animate-in zoom-in-95 duration-200"
            style={{ background: "var(--s-2)", border: "1px solid var(--b-2)" }}
          >
            <h3 className="text-display text-2xl mb-5 pb-4" style={{ borderBottom: "1px solid var(--b-1)", color: "var(--t-pri)" }}>
              {isEditing ? "Edit Product" : "New Product"}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-eyebrow" style={{ color: "var(--t-quat)" }}>Product Name</label>
                <input
                  required type="text" value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Tactical Brutalist Cargo V2"
                  className="mt-2 block w-full rounded-xl px-4 py-2.5 text-sm placeholder:text-muted-foreground/30 focus:outline-none focus:ring-1 focus:ring-ring"
                  style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-sec)" }}
                />
              </div>

              <div className="grid gap-4 grid-cols-2">
                {[
                  { label: "Price ($)", key: "price", placeholder: "120", type: "number" },
                  { label: "Compare-at ($)", key: "compareAtPrice", placeholder: "150", type: "number" },
                ].map(({ label, key, placeholder, type }) => (
                  <div key={key}>
                    <label className="text-eyebrow" style={{ color: "var(--t-quat)" }}>{label}</label>
                    <input
                      type={type} value={(formData as any)[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      placeholder={placeholder}
                      className="mt-2 block w-full rounded-xl px-4 py-2.5 text-sm font-mono placeholder:text-muted-foreground/30 focus:outline-none focus:ring-1 focus:ring-ring"
                      style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-sec)" }}
                    />
                  </div>
                ))}
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <label className="text-eyebrow" style={{ color: "var(--t-quat)" }}>Inventory</label>
                  <input
                    required type="number" value={formData.inventory}
                    onChange={(e) => setFormData({ ...formData, inventory: e.target.value })}
                    className="mt-2 block w-full rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-ring"
                    style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-sec)" }}
                  />
                </div>
                <div>
                  <label className="text-eyebrow" style={{ color: "var(--t-quat)" }}>Category</label>
                  <select
                    value={formData.categorySlug}
                    onChange={(e) => setFormData({ ...formData, categorySlug: e.target.value })}
                    className="mt-2 block w-full rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-ring"
                    style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-sec)" }}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug} style={{ background: "var(--s-2)", color: "var(--t-sec)" }}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-2">
                {[
                  { label: "Sizes (comma-sep)", key: "sizes" },
                  { label: "Colors (comma-sep)", key: "colors" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="text-eyebrow" style={{ color: "var(--t-quat)" }}>{label}</label>
                    <input
                      type="text" value={(formData as any)[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      className="mt-2 block w-full rounded-xl px-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-ring"
                      style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-sec)" }}
                    />
                  </div>
                ))}
              </div>

              {!isEditing && (
                <div>
                  <label className="text-eyebrow" style={{ color: "var(--t-quat)" }}>Image URL</label>
                  <input
                    type="text" value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="mt-2 block w-full rounded-xl px-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-ring"
                    style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-sec)" }}
                  />
                </div>
              )}

              <div className="flex gap-5 pt-1 font-mono text-[9px] uppercase tracking-widest">
                {[
                  { label: "Trending", key: "isTrending", checked: formData.isTrending },
                  { label: "Featured", key: "isFeatured", checked: formData.isFeatured },
                ].map(({ label, key, checked }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer" style={{ color: "var(--t-ter)" }}>
                    <input
                      type="checkbox" checked={checked}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.checked })}
                      className="h-4 w-4 rounded accent-[var(--acid)]"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button
                  type="button"
                  onClick={() => { setIsAddModalOpen(false); setIsEditing(null); }}
                  className="rounded-xl px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest transition-all"
                  style={{ background: "var(--s-input)", border: "1px solid var(--b-1)", color: "var(--t-ter)" }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest transition-all"
                  style={{ background: "var(--acid)", color: "var(--acid-foreground)" }}
                  disabled={addProductMutation.isPending || editProductMutation.isPending}
                >
                  {(addProductMutation.isPending || editProductMutation.isPending) && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  {isEditing ? "Save Changes" : "Add Product"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const generateSeedData = (categories: any[]) => {
  const products: any[] = [];
  
  const menPrefixes = ["Brutalist", "Void", "Neo", "Cyber", "Modular", "Spectral", "Carbon", "Nomad", "Zenith", "Static", "Pixel", "Drip", "Ghost", "Aero", "Thermal", "Vortex", "Sunder", "Kinetic", "Helix", "Echo"];
  const menAdjectives = ["Oversized", "Heavyweight", "Technical", "Washed", "Utility", "Ripstop", "Distressed", "Minimalist", "Fleece", "Ribbed", "Cropped", "Hybrid", "Modular", "Packable"];
  const menTops = ["Hoodie", "Graphic Tee", "Mockneck Sweatshirt", "Heavy Knit Sweater", "Long Sleeve Tee", "Zip Polo", "Thermal Henley"];
  const menBottoms = ["Cargo Pants", "Track Pants", "Washed Denim Jeans", "Fleece Sweatpants", "Utility Shorts", "Relaxed Chinos", "Modular Trousers"];
  const menOuterwear = ["Technical Shell Jacket", "Reversible Bomber", "Puffer Vest", "Coach Jacket", "Waterproof Windbreaker", "Sherpa Parka", "Field Coat"];
  const menFootwear = ["Void Runner Sneakers", "High-Top Skate Shoes", "Combat Boots", "Minimalist Slides", "Sock Trainer", "Platform Creepers"];
  const menBags = ["Tactical Sling Bag", "Ripstop Backpack", "Utility Duffle", "Crossbody Messenger", "Chest Rig"];
  const menAccessories = ["Ribbed Beanie", "Structured Cap", "Matte Sunglasses", "Nylon Webbing Belt", "Steel Chain Necklace", "Utility Carabiner"];

  const girlsPrefixes = ["Luna", "Aura", "Silk", "Echo", "Siren", "Flora", "Nova", "Blush", "Solar", "Velour", "Satin", "Chiffon", "Mist", "Oasis", "Halo", "Cosmos", "Luxe", "Petal", "Iris", "Solstice"];
  const girlsAdjectives = ["Ribbed", "Asymmetric", "Pleated", "Cropped", "Knit", "Sheer", "Flared", "Corset", "Slit-Cut", "Draped", "Textured", "Tiered", "Gathered"];
  const girlsTops = ["Baby Tee", "Halter Top", "Corset Cami", "Ribbed Cardigan", "Asymmetric Knit Sweater", "Longline Hoodie", "Tube Top", "Wrap Blouse"];
  const girlsBottoms = ["Pleated Mini Skirt", "Flared Knit Pants", "Wide-Leg Denim", "Utility Cargo Skirt", "Ribbed Leggings", "Split Shorts", "Satin Maxi Skirt"];
  const girlsOuterwear = ["Cropped Puffer", "Leather Blazer", "Oversized Trench Coat", "Soft Sherpa Jacket", "Velour Zip Up", "Denim Shacket", "Teddy Coat"];
  const girlsFootwear = ["Platform Boots", "Strappy Sandals", "Chunky Sneakers", "Knee-High Leather Boots", "Velvet Loafers", "Chunky Mary Janes"];
  const girlsBags = ["Baguette Bag", "Shoulder Tote", "Micro Purse", "Canvas Slouchy Bag", "Chain Crossbody"];
  const girlsAccessories = ["Chunky Hair Claw", "Silver Choker", "Bucket Hat", "Waist Chain", "Enamel Hoop Earrings", "Silk Scarf"];

  const images = {
    men: {
      tops: [
        "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=600&auto=format&fit=crop&q=80"
      ],
      bottoms: [
        "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80"
      ],
      outerwear: [
        "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=80"
      ],
      footwear: [
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&auto=format&fit=crop&q=80"
      ],
      bags: [
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?w=600&auto=format&fit=crop&q=80"
      ],
      accessories: [
        "https://images.unsplash.com/photo-1576053139778-7e32f2ae3cfd?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=600&auto=format&fit=crop&q=80"
      ]
    },
    girls: {
      tops: [
        "https://images.unsplash.com/photo-1554412933-514a83d2f3c8?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=80"
      ],
      bottoms: [
        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1582562124811-c09040d0a901?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=600&auto=format&fit=crop&q=80"
      ],
      outerwear: [
        "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80"
      ],
      footwear: [
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&auto=format&fit=crop&q=80"
      ],
      bags: [
        "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&auto=format&fit=crop&q=80"
      ],
      accessories: [
        "https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1590548784585-643d2b9f2922?w=600&auto=format&fit=crop&q=80"
      ]
    }
  };

  const getCatId = (slug: string) => categories.find(c => c.slug === slug)?.id || null;

  // Generate 50 Men's products
  for (let i = 1; i <= 50; i++) {
    const isTrending = i % 4 === 0;
    const isFeatured = i % 7 === 0;
    const catKeys = ["tops", "bottoms", "outerwear", "footwear", "bags", "accessories"];
    const catSlug = catKeys[(i - 1) % catKeys.length];
    
    const pfx = menPrefixes[(i * 3) % menPrefixes.length];
    const adj = menAdjectives[(i * 7) % menAdjectives.length];
    
    let typeName = "";
    if (catSlug === "tops") typeName = menTops[i % menTops.length];
    else if (catSlug === "bottoms") typeName = menBottoms[i % menBottoms.length];
    else if (catSlug === "outerwear") typeName = menOuterwear[i % menOuterwear.length];
    else if (catSlug === "footwear") typeName = menFootwear[i % menFootwear.length];
    else if (catSlug === "bags") typeName = menBags[i % menBags.length];
    else if (catSlug === "accessories") typeName = menAccessories[i % menAccessories.length];
    
    const name = `${pfx} ${adj} ${typeName}`;
    const slug = `men-${name.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "")}-${i}`;
    const price = Math.floor(45 + (i * 4.3) % 220);
    const compareAt = i % 5 === 0 ? Math.floor(price * 1.3) : null;
    
    const listImg = images.men[catSlug as keyof typeof images.men] || images.men.tops;
    const imgUrl = listImg[i % listImg.length];
    
    products.push({
      slug,
      name,
      description: `Premium engineered ${typeName.toLowerCase()} designed for SS26. Features the unique ${adj.toLowerCase()} cut crafted with signature ${pfx.toLowerCase()} brutalist detailing. A perfect streetwear staple.`,
      price,
      compare_at_price: compareAt,
      category_id: getCatId(catSlug),
      images: [imgUrl],
      sizes: catSlug === "footwear" ? ["8", "9", "10", "11", "12"] : ["S", "M", "L", "XL"],
      colors: ["Ink Black", "Acid Lime", "Off-White", "Washed Sage", "Carbon Grey"][(i * 2) % 5] + ", " + ["Classic Black", "Stealth Gray", "Warm Sand"][(i * 3) % 3],
      tags: ["men", "new", catSlug],
      inventory: 30 + (i * 7) % 60,
      is_trending: isTrending,
      is_featured: isFeatured,
      is_active: true,
      rating: parseFloat((4.0 + (i * 0.17) % 1.0).toFixed(1)),
      review_count: 5 + (i * 13) % 40
    });
  }

  // Generate 50 Girls' products
  for (let i = 1; i <= 50; i++) {
    const isTrending = i % 4 === 0;
    const isFeatured = i % 7 === 0;
    const catKeys = ["tops", "bottoms", "outerwear", "footwear", "bags", "accessories"];
    const catSlug = catKeys[(i - 1) % catKeys.length];
    
    const pfx = girlsPrefixes[(i * 3) % girlsPrefixes.length];
    const adj = girlsAdjectives[(i * 7) % girlsAdjectives.length];
    
    let typeName = "";
    if (catSlug === "tops") typeName = girlsTops[i % girlsTops.length];
    else if (catSlug === "bottoms") typeName = girlsBottoms[i % girlsBottoms.length];
    else if (catSlug === "outerwear") typeName = girlsOuterwear[i % girlsOuterwear.length];
    else if (catSlug === "footwear") typeName = girlsFootwear[i % girlsFootwear.length];
    else if (catSlug === "bags") typeName = girlsBags[i % girlsBags.length];
    else if (catSlug === "accessories") typeName = girlsAccessories[i % girlsAccessories.length];
    
    const name = `${pfx} ${adj} ${typeName}`;
    const slug = `girls-${name.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "")}-${i}`;
    const price = Math.floor(35 + (i * 3.8) % 180);
    const compareAt = i % 5 === 0 ? Math.floor(price * 1.3) : null;
    
    const listImg = images.girls[catSlug as keyof typeof images.girls] || images.girls.tops;
    const imgUrl = listImg[i % listImg.length];
    
    products.push({
      slug,
      name,
      description: `Elegantly tailored girls ${typeName.toLowerCase()} from our SS26 collection. Highlighted by a signature ${adj.toLowerCase()} aesthetic with ${pfx.toLowerCase()} fluid draping. A lightweight luxury essential.`,
      price,
      compare_at_price: compareAt,
      category_id: getCatId(catSlug),
      images: [imgUrl],
      sizes: catSlug === "footwear" ? ["5", "6", "7", "8", "9"] : ["XS", "S", "M", "L"],
      colors: ["Blush Pink", "Mist Blue", "Matte Ink", "Bone White", "Acid Lime"][(i * 2) % 5] + ", " + ["Soft Rose", "Warm Sand", "Onyx Black"][(i * 3) % 3],
      tags: ["girls", "new", catSlug],
      inventory: 20 + (i * 9) % 50,
      is_trending: isTrending,
      is_featured: isFeatured,
      is_active: true,
      rating: parseFloat((4.2 + (i * 0.14) % 0.8).toFixed(1)),
      review_count: 8 + (i * 17) % 50
    });
  }
  
  return products;
};
