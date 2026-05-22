import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/hooks/use-cart";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Marquee } from "@/components/site/Marquee";

// Import authentic campaign photography
import heroModel from "@/assets/hero-model.jpg";
import flatlay from "@/assets/flatlay.jpg";
import productBag from "@/assets/product-bag.jpg";
import productBomber from "@/assets/product-bomber.jpg";
import productCargo from "@/assets/product-cargo.jpg";
import productHoodie from "@/assets/product-hoodie.jpg";
import productSkirt from "@/assets/product-skirt.jpg";
import productSneakers from "@/assets/product-sneakers.jpg";
import productSunglasses from "@/assets/product-sunglasses.jpg";
import productTank from "@/assets/product-tank.jpg";

import { 
  ArrowUpRight, Sparkles, Zap, Scan, ArrowRight, Heart, 
  ShoppingBag, X, Star, Send, Check, MessageSquare, 
  ChevronRight, ArrowLeft, RefreshCw, UserCheck
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fashion Store — The Intelligent Wardrobe" },
      {
        name: "description",
        content: "AI-curated fashion. Personal stylist, smart fit, editorial drops.",
      },
      { property: "og:title", content: "Fashion Store — The Intelligent Wardrobe" },
      { property: "og:description", content: "AI-curated fashion. Personal stylist, smart fit, editorial drops." },
    ],
  }),
  component: Index,
});

// Rich Product Type definition
interface RichProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  primaryImage: string;
  gallery: string[];
  colors: string[];
  sizes: string[];
  rating: number;
  reviewCount: number;
  isTrending: boolean;
  material: string;
  fit: string;
  description: string;
  shipping: string;
}

function Index() {
  const { addToCart } = useCart();
  const router = useRouter();
  
  // Interaction & UI States
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [selectedAesthetic, setSelectedAesthetic] = useState<string>("Minimal");
  const [recentlyViewed, setRecentlyViewed] = useState<RichProduct[]>([]);
  const [activeDrawerProduct, setActiveDrawerProduct] = useState<RichProduct | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [drawerSize, setDrawerSize] = useState<string>("");
  const [drawerColor, setDrawerColor] = useState<string>("");
  const [addedToCartNotify, setAddedToCartNotify] = useState<boolean>(false);

  // Wishlist state initializer
  useEffect(() => {
    const saved = localStorage.getItem("fashion_wishlist");
    if (saved) {
      try { setWishlist(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  const toggleWishlist = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    let updated;
    if (wishlist.includes(slug)) {
      updated = wishlist.filter(s => s !== slug);
    } else {
      updated = [...wishlist, slug];
    }
    setWishlist(updated);
    localStorage.setItem("fashion_wishlist", JSON.stringify(updated));
  };

  // Supabase live products query
  const { data: dbProducts } = useQuery({
    queryKey: ["products_home"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_active", true);
      if (error) throw error;
      return data;
    }
  });

  // Dynamic image mapping helper to keep photography strictly real
  const getImageAsset = (imgName: string | undefined): string => {
    if (!imgName) return productHoodie;
    if (imgName.includes("bag")) return productBag;
    if (imgName.includes("bomber")) return productBomber;
    if (imgName.includes("cargo")) return productCargo;
    if (imgName.includes("sneakers")) return productSneakers;
    if (imgName.includes("skirt")) return productSkirt;
    if (imgName.includes("tank")) return productTank;
    if (imgName.includes("sunglasses")) return productSunglasses;
    return productHoodie;
  };

  // Full detailed visual specifications list (merging DB entries with visual metadata)
  const products: RichProduct[] = [
    {
      id: "c472a583-ef1f-4e90-9389-042a138ac5c6",
      slug: "acid-static-hoodie",
      name: "Acid Static Hoodie",
      price: 12499,
      compareAtPrice: 14999,
      category: "Tops",
      primaryImage: productHoodie,
      gallery: [productHoodie, flatlay, heroModel],
      colors: ["Acid Static", "Bone White", "Ink Black"],
      sizes: ["XS", "S", "M", "L", "XL"],
      rating: 4.8,
      reviewCount: 142,
      isTrending: true,
      material: "100% Organic Cotton Loopback French Terry, 460gsm heavy weave.",
      fit: "Oversized silhouette, drop-shoulder structure, crop waist crop drawcord-free hood.",
      description: "Knitted in Portugal, this signature hoodie offers an exceptionally dense hand-feel and boxy styling, washed meticulously for a distressed vintage charcoal fade.",
      shipping: "In stock. Ships next business day with free returns."
    },
    {
      id: "f2ef0051-3e43-47a5-87b6-3d8353796020",
      slug: "blackout-bomber",
      name: "Blackout Bomber",
      price: 34999,
      category: "Outerwear",
      primaryImage: productBomber,
      gallery: [productBomber, flatlay, heroModel],
      colors: ["Matte Black", "Ashen Grey"],
      sizes: ["S", "M", "L", "XL"],
      rating: 4.9,
      reviewCount: 88,
      isTrending: true,
      material: "100% premium full-grain lambskin leather. Cupro silk lining.",
      fit: "Relaxed vintage fit. Broad shoulders narrowing into a dense ribbed waistband.",
      description: "A reimagined vintage military flight jacket. Hand-selected supple leather tailored with custom oxidized silver zip hardware and concealed storm flaps.",
      shipping: "In stock. Free 2-day priority signature delivery."
    },
    {
      id: "0e957d2c-4800-45ee-a324-5836cff506c9",
      slug: "field-cargo-pant",
      name: "Field Cargo Pant",
      price: 16499,
      category: "Bottoms",
      primaryImage: productCargo,
      gallery: [productCargo, flatlay],
      colors: ["Washed Olive", "Stone Beige", "Matte Carbon"],
      sizes: ["28", "30", "32", "34", "36"],
      rating: 4.7,
      reviewCount: 114,
      isTrending: false,
      material: "100% heavy cotton ripstop. Double-knee reinforcement overlays.",
      fit: "Straight-leg slouchy silhouette. Adjustable drawstring cuffs and articulated knees.",
      description: "Industrial utility refined for the streets. Features 3D cargo pockets with hidden snaps, customized button side adjusters, and deep utility pocket systems.",
      shipping: "In stock. Normal shipping (3-5 business days)."
    },
    {
      id: "e61e85f6-254a-484f-8b37-dcf69910cfbb",
      slug: "void-runner",
      name: "Void Runner Sneaker",
      price: 18499,
      compareAtPrice: 21999,
      category: "Footwear",
      primaryImage: productSneakers,
      gallery: [productSneakers, flatlay],
      colors: ["Bone Cream", "Triple Black", "Acid Lime"],
      sizes: ["7", "8", "9", "10", "11", "12"],
      rating: 4.9,
      reviewCount: 204,
      isTrending: true,
      material: "Recycled mesh structure, premium Italian suede panels, Vibram outsole.",
      fit: "True to size. Highly supportive cushioning profile with responsive arch molds.",
      description: "A high-performance technical runner elevated with hand-stitched luxury textures. Blends tactile architectural overlays with an ultra-lightweight carbon fiber plate.",
      shipping: "Low stock. Ships next business day."
    },
    {
      id: "b7e6c22e-b037-4cba-a844-2a1c3b393bfc",
      slug: "pleat-mini",
      name: "Pleated Wool Mini",
      price: 7499,
      category: "Bottoms",
      primaryImage: productSkirt,
      gallery: [productSkirt, flatlay],
      colors: ["Ink Black", "Charcoal Melange"],
      sizes: ["XS", "S", "M", "L"],
      rating: 4.6,
      reviewCount: 61,
      isTrending: false,
      material: "80% Virgin Wool, 20% Polyester. Antistatic silk-satin lining.",
      fit: "High-waisted structured fit. A-line silhouette with clean razor-sharp knife pleats.",
      description: "Classic school styling updated with raw-edge hems and a beautiful medium-weight virgin wool blend that hangs perfectly while preserving structure.",
      shipping: "In stock. Normal shipping (3-5 business days)."
    },
    {
      id: "chrome-baguette",
      slug: "chrome-baguette",
      name: "Chrome Baguette Bag",
      price: 19999,
      category: "Bags",
      primaryImage: productBag,
      gallery: [productBag, flatlay],
      colors: ["Chrome Silver", "Matte Noir"],
      sizes: ["OS"],
      rating: 4.8,
      reviewCount: 93,
      isTrending: true,
      material: "Mirror-metallic calf leather. Embossed heavy suede lining.",
      fit: "Adjustable shoulder strap with heavy industrial metal slide buckles.",
      description: "A compact sculptural baguette bag crafted to reflect ambient lighting. Features a minimalist hidden magnetic closure, internal slip organizers, and steel hardware.",
      shipping: "In stock. Ships next business day."
    },
    {
      id: "rib-tank",
      slug: "rib-tank",
      name: "Essential Rib Tank",
      price: 5499,
      category: "Tops",
      primaryImage: productTank,
      gallery: [productTank, flatlay],
      colors: ["Bone White", "Ink Black", "Ashen Grey"],
      sizes: ["XS", "S", "M", "L", "XL"],
      rating: 4.7,
      reviewCount: 167,
      isTrending: false,
      material: "95% Organic Ribbed Cotton, 5% Elastane.",
      fit: "Fitted stretch design. Deep scoop neck and athletic racerback curvature.",
      description: "The foundation of any curated outfit. Crafted from premium long-staple organic cotton yarn, offering a rich weight that is neither shear nor thin.",
      shipping: "In stock. Free shipping over ₹4,999."
    },
    {
      id: "null-shield-shades",
      slug: "null-shield-shades",
      name: "Null Shield Shades",
      price: 9999,
      category: "Accessories",
      primaryImage: productSunglasses,
      gallery: [productSunglasses, flatlay],
      colors: ["Ink Black / Dark Tint", "Clear Bone / Olive Tint"],
      sizes: ["OS"],
      rating: 4.5,
      reviewCount: 52,
      isTrending: true,
      material: "Molded bio-acetate structure. 100% UVA/UVB protective Zeiss lenses.",
      fit: "Medium structured universal fit. Durable five-barrel metal hinges.",
      description: "Futuristic mask silhouette designed with clean architectural lines. Offers full panoramic coverage with a thick modern frame profile and signature metallic studs.",
      shipping: "In stock. Normal shipping (3-5 business days)."
    },
    // Mock editorial products to build Zara/Acne-density grid (total 12 pieces)
    {
      id: "selvedge-denim",
      slug: "selvedge-denim",
      name: "Raw Selvedge Denim",
      price: 17499,
      category: "Bottoms",
      primaryImage: productCargo, // Fallback high quality
      gallery: [productCargo, flatlay],
      colors: ["Indigo Selvedge", "Washed Charcoal"],
      sizes: ["30", "32", "34", "36"],
      rating: 4.9,
      reviewCount: 75,
      isTrending: true,
      material: "100% Japanese Selvedge Cotton Denim, 14.5oz heavy ring-spun.",
      fit: "Relaxed mid-rise with a subtle taper. Clean finished red-line selvedge cuffs.",
      description: "Sourced from Okayama mills, this unwashed denim is engineered to break in uniquely according to your posture, leg creases, and lifestyle patterns.",
      shipping: "Low stock. Pre-ordered slots shipping in 5 days."
    },
    {
      id: "cashmere-knit",
      slug: "cashmere-knit",
      name: "Grade-A Cashmere Knit",
      price: 23999,
      compareAtPrice: 28999,
      category: "Tops",
      primaryImage: heroModel, // Fallback high quality
      gallery: [heroModel, flatlay],
      colors: ["Warm Sand", "Oatmeal", "Ink Black"],
      sizes: ["S", "M", "L", "XL"],
      rating: 4.9,
      reviewCount: 42,
      isTrending: true,
      material: "100% pure Grade-A Mongolian Cashmere, 2-ply dense knit.",
      fit: "Subtly boxy body, dropped sleeve profile, reinforced thick crewneck ribbing.",
      description: "Unrivaled loft and skin-soft comfort. Hand-brushed and finished with classic flatlock fashion details for a modern unstructured aesthetic.",
      shipping: "In stock. Free 2-day delivery."
    },
    {
      id: "weekend-tote",
      slug: "weekend-tote",
      name: "Slouchy Weekend Tote",
      price: 14999,
      category: "Bags",
      primaryImage: productBag, // Fallback
      gallery: [productBag, flatlay],
      colors: ["Olive Canvas / Black Leather", "Triple Black Canvas"],
      sizes: ["OS"],
      rating: 4.8,
      reviewCount: 39,
      isTrending: false,
      material: "24oz double-fill heavy duck cotton canvas. Veg-tan leather handles.",
      fit: "Extremely spacious tote with reinforced flat bottom and interior zip secure pocket.",
      description: "An unstructured daily carry designed to withstand decades. Hand-pressed copper rivet reinforcements at strain points and clean bound internal seams.",
      shipping: "In stock. Normal shipping (3-5 business days)."
    },
    {
      id: "wool-scarf",
      slug: "wool-scarf",
      name: "Static Wool Scarf",
      price: 6499,
      category: "Accessories",
      primaryImage: flatlay, // Fallback
      gallery: [flatlay, heroModel],
      colors: ["Bone & Charcoal Grid", "Monochrome Wave"],
      sizes: ["OS"],
      rating: 4.6,
      reviewCount: 28,
      isTrending: false,
      material: "90% Merino Wool, 10% Alpaca hairy blend.",
      fit: "Extra-long rectangular cut with heavy hand-twisted raw fringe trim.",
      description: "Thick, textured insulating wrap featuring a beautiful pixelated static noise grid. Crafted to inject visual dimension into clean monochrome outerwear.",
      shipping: "In stock. Normal shipping (3-5 business days)."

    },
    {
      id: "banarasi-saree",
      slug: "banarasi-saree",
      name: "Silk Blend Banarasi Saree",
      price: 18999,
      category: "Womens",
      primaryImage: heroModel,
      gallery: [heroModel, flatlay],
      colors: ["Emerald Green", "Ruby Red", "Royal Blue"],
      sizes: ["OS"],
      rating: 4.9,
      reviewCount: 154,
      isTrending: true,
      material: "Premium Silk Blend with Zari woven motifs.",
      fit: "Traditional drape with unstitched blouse piece.",
      description: "A breathtaking Banarasi saree featuring intricate golden zari work. Perfect for festive occasions and weddings.",
      shipping: "In stock. Ships next business day."
    },
    {
      id: "embroidered-kurta",
      slug: "embroidered-kurta",
      name: "Embroidered Kurta Set",
      price: 4499,
      compareAtPrice: 5999,
      category: "Mens",
      primaryImage: heroModel,
      gallery: [heroModel, flatlay],
      colors: ["Ivory White", "Mustard Yellow"],
      sizes: ["S", "M", "L", "XL"],
      rating: 4.7,
      reviewCount: 89,
      isTrending: true,
      material: "100% Cotton Viscose blend with thread embroidery.",
      fit: "Regular fit, knee-length kurta with matching churidar.",
      description: "A comfortable and stylish kurta set featuring subtle thread embroidery on the placket and collar.",
      shipping: "In stock. Normal shipping (3-5 business days)."
    },
    {
      id: "raw-silk-sherwani",
      slug: "raw-silk-sherwani",
      name: "Raw Silk Sherwani",
      price: 24999,
      category: "Mens",
      primaryImage: heroModel,
      gallery: [heroModel, flatlay],
      colors: ["Dusty Rose", "Champagne Gold"],
      sizes: ["38", "40", "42", "44"],
      rating: 4.9,
      reviewCount: 42,
      isTrending: true,
      material: "Premium Raw Silk with hand-stitched zardozi work.",
      fit: "Tailored structured fit with padded shoulders.",
      description: "An exquisite groom's sherwani featuring intricate zardozi embroidery and a rich raw silk texture.",
      shipping: "Made to order. Ships in 14 days."
    },
    {
      id: "festive-lehenga",
      slug: "festive-lehenga",
      name: "Festive Lehenga",
      price: 32999,
      compareAtPrice: 39999,
      category: "Womens",
      primaryImage: heroModel,
      gallery: [heroModel, flatlay],
      colors: ["Blush Pink", "Mint Green"],
      sizes: ["XS", "S", "M", "L"],
      rating: 4.8,
      reviewCount: 112,
      isTrending: true,
      material: "Net and Georgette with heavy sequin and thread work. Silk lining.",
      fit: "Voluminous flared skirt with a fitted crop top blouse.",
      description: "A stunning festive lehenga set that sparkles with every movement. Complete with a matching sheer dupatta.",
      shipping: "In stock. Free 2-day delivery."
    }
  ];

  // If Supabase returns products, update product pricing/properties to align with live data
  useEffect(() => {
    if (dbProducts) {
      dbProducts.forEach(dbItem => {
        const matchingIdx = products.findIndex(p => p.slug === dbItem.slug || p.id === dbItem.id);
        if (matchingIdx > -1) {
          products[matchingIdx].price = Number(dbItem.price);
          products[matchingIdx].name = dbItem.name;
          if (dbItem.images && dbItem.images[0]) {
            products[matchingIdx].primaryImage = getImageAsset(dbItem.images[0]);
          }
        }
      });
    }
  }, [dbProducts]);

  // Open Quick View drawer and register in Recently Viewed
  const handleOpenDrawer = (product: RichProduct) => {
    setActiveDrawerProduct(product);
    setDrawerSize(product.sizes[0] || "");
    setDrawerColor(product.colors[0] || "");
    setActiveImageIdx(0);
    setIsDrawerOpen(true);

    // Track recently viewed without duplicates
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p.slug !== product.slug);
      return [product, ...filtered].slice(0, 4);
    });
  };

  // Quick Add function directly connected to shopping cart
  const handleQuickAdd = (product: RichProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.primaryImage,
      size: product.sizes[0] || "OS",
      color: product.colors[0] || "Default",
      slug: product.slug
    });

    // Fire micro notifications
    setAddedToCartNotify(true);
    setTimeout(() => setAddedToCartNotify(false), 2500);
  };

  // Drawer Add function
  const handleDrawerAddToCart = () => {
    if (!activeDrawerProduct) return;

    addToCart({
      id: activeDrawerProduct.id,
      name: activeDrawerProduct.name,
      price: activeDrawerProduct.price,
      image: activeDrawerProduct.primaryImage,
      size: drawerSize || "OS",
      color: drawerColor || "Default",
      slug: activeDrawerProduct.slug
    });

    setAddedToCartNotify(true);
    setTimeout(() => {
      setAddedToCartNotify(false);
      setIsDrawerOpen(false);
    }, 1500);
  };

  // ── AI STYLIST INTERACTIVE CHAT PLAYGROUND ──────────────────
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "stylist"; text: string; products?: RichProduct[] }>>([
    {
      sender: "stylist",
      text: "Welcome to Fashion Store Wardrobe Intelligence. Choose a prompt chip below or tell me your aesthetic target, and I will engineer the perfect fit."
    }
  ]);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const stylistPrompts = [
    { label: "Style a Festive Wedding Look", query: "Wedding" },
    { label: "Spring Monochrome Outfit", query: "Monochrome" },
    { label: "Streetwear look for rainy weather", query: "Streetwear" },
    { label: "Creative Professional look", query: "Professional" }
  ];

  const handlePromptClick = (query: string) => {
    if (isTyping) return;
    
    // Add user message
    const userMsg = query === "Wedding" ? "How should I style an outfit for a modern Indian wedding?" 
                  : query === "Monochrome" ? "Design a premium spring monochrome look."
                  : query === "Streetwear" ? "Give me a textured soft streetwear capsule."
                  : "Help me assemble a look for a creative gallery opening.";

    setChatMessages(prev => [...prev, { sender: "user", text: userMsg }]);
    setIsTyping(true);

    // Simulate luxury stylist analysis
    setTimeout(() => {
      let reply = "";
      let recommended: RichProduct[] = [];

      if (query === "Wedding") {
        reply = "Look 014 — Modern Indian Wedding. For a premium festive aesthetic, I recommend the Silk Blend Banarasi Saree for womenswear, featuring intricate zari motifs. For menswear, the Raw Silk Sherwani in Champagne Gold creates a commanding, tailored silhouette. Pair these with minimal accessories to let the textures speak.";
        recommended = [
          products.find(p => p.slug === "banarasi-saree")!,
          products.find(p => p.slug === "raw-silk-sherwani")!,
          products.find(p => p.slug === "festive-lehenga")!,
          products.find(p => p.slug === "embroidered-kurta")!
        ].filter(Boolean) as RichProduct[];
      } else if (query === "Monochrome") {
        reply = "Curating Capsule: Bone & Ink. High contrast monochrome represents the peak of modern minimalism. Start with the Grade-A Cashmere Knit in Warm Sand to establish soft texture, paired with the Razor knife-pleated Pleat Mini or structural Raw Selvedge Denim in Washed Charcoal. Top it off with the Chrome Baguette Bag and the bio-acetate Null Shield Shades to introduce metallic highlights.";
        recommended = [
          products.find(p => p.slug === "cashmere-knit")!,
          products.find(p => p.slug === "pleat-mini")!,
          products.find(p => p.slug === "chrome-baguette")!,
          products.find(p => p.slug === "null-shield-shades")!
        ].filter(Boolean) as RichProduct[];
      } else if (query === "Streetwear") {
        reply = "Streetwear Uniform — Tactile Utility. To avoid a generic look, focus heavily on fabric weights and silhouette drape. The 460gsm heavy Portuguese loopback Acid Static Hoodie creates a structured, architectural upper body. Team this with relaxed articulated Field Cargo Pants in Stone Beige and wrap the alpaca-blend Static Wool Scarf around the neck to inject visual gridded noise. Complete the outfit with our custom hand-paneled Void Runners.";
        recommended = [
          products.find(p => p.slug === "acid-static-hoodie")!,
          products.find(p => p.slug === "field-cargo-pant")!,
          products.find(p => p.slug === "wool-scarf")!,
          products.find(p => p.slug === "void-runner")!
        ].filter(Boolean) as RichProduct[];
      } else {
        reply = "Creative Professional — Unstructured Tailoring. Stand out through soft draping and relaxed cuts rather than clinical corporate lines. The Grade-A Cashmere Knit in Oatmeal paired with the box-cut double-faced jacket layers offers premium sophistication. Balance the outfit with washed charcoal raw-selvedge denim and the slouchy weekend tote bag. Shield the eyes with matte bio-acetate shades to establish creative authority.";
        recommended = [
          products.find(p => p.slug === "cashmere-knit")!,
          products.find(p => p.slug === "selvedge-denim")!,
          products.find(p => p.slug === "weekend-tote")!,
          products.find(p => p.slug === "null-shield-shades")!
        ].filter(Boolean) as RichProduct[];
      }

      setChatMessages(prev => [...prev, { sender: "stylist", text: reply, products: recommended }]);
      setIsTyping(false);
    }, 1800);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isTyping]);

  return (
    <div className="min-h-screen relative" style={{ background: "var(--s-base)", color: "var(--t-pri)", overflowX: "hidden" }}>
      <Nav />

      {/* Floating Add Toast Notification */}
      {addedToCartNotify && (
        <div className="fixed bottom-6 right-6 z-50 glass rounded-xl px-5 py-4 flex items-center gap-3 animate-fade-in border border-[var(--acid)] glow-sm">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--acid)] text-[var(--acid-foreground)]">
            <Check className="h-4 w-4" />
          </div>
          <div>
            <p className="font-sans text-xs font-semibold" style={{ color: "var(--t-pri)" }}>Added to Wardrobe</p>
            <p className="font-mono text-[9px] uppercase tracking-wider mt-0.5" style={{ color: "var(--t-ter)" }}>Item placed in cart</p>
          </div>
        </div>
      )}

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative min-h-[calc(100vh-68px)] flex items-center border-b border-[var(--b-1)]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="gradient-radial-glow absolute inset-0" />
        </div>

        <div className="relative mx-auto w-full max-w-[1440px] px-6 lg:px-10 pt-16 pb-24">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 items-center">
            
            {/* Left Column */}
            <div className="flex flex-col gap-8">
              <div className="flex items-center gap-2.5">
                <span className="pulse-dot" />
                <span className="text-eyebrow">Autumn Winter 2026 / Drop 014</span>
              </div>

              <h1 className="text-display leading-[0.85] tracking-tight" style={{ fontSize: "clamp(3.5rem, 8.5vw, 7.5rem)", letterSpacing: "-0.03em" }}>
                Dress
                <br />
                like the <span className="font-display italic text-[var(--t-sec)]">intelligence</span>
                <br />
                <span className="text-[var(--acid)]">designed you.</span>
              </h1>

              <p className="max-w-md text-sm md:text-base leading-relaxed text-[var(--t-ter)]">
                Fashion Store weaves real textiles, custom drop-shoulder tailoring, and premium luxury textures through organic fit algorithms. Curated drops generated for your body profile.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    const el = document.getElementById("stylist-chat");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="group inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-sans text-sm font-semibold transition-all duration-200 hover:scale-[1.02] bg-[var(--ink)] text-[var(--s-base)] cursor-pointer"
                >
                  Consult Stylist
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <button
                  onClick={() => {
                    const el = document.getElementById("product-grid-section");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-sans text-sm font-medium transition-all duration-200 border border-[var(--b-1)] text-[var(--t-ter)] hover:bg-[var(--s-input)] cursor-pointer"
                >
                  Explore Collection
                </button>
              </div>

              {/* Verified Metrics banner */}
              <div className="grid grid-cols-3 gap-6 pt-8 mt-2 border-t border-[var(--b-1)]">
                {[
                  { k: "14.5oz", v: "Japanese Selvedge" },
                  { k: "98.4%", v: "Fit precision rating" },
                  { k: "460gsm", v: "French loopback cotton" },
                ].map((s) => (
                  <div key={s.v}>
                    <p className="text-display text-2xl md:text-3xl text-[var(--t-pri)]">{s.k}</p>
                    <p className="text-[9px] font-mono uppercase tracking-widest text-[var(--t-quat)] mt-1">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Premium Photography Card */}
            <div className="relative">
              <div className="relative overflow-hidden rounded-2xl aspect-[4/5] surface shadow-2xl">
                <img
                  src={heroModel}
                  alt="Editorial portrait of model wearing warm beige heavyweight cashmere knit"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-102"
                />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 60%)" }} />

                <div className="absolute left-5 top-5 flex items-center gap-2 glass rounded-full px-3.5 py-1.5 border border-[var(--b-2)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--acid)]" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--t-pri)] font-bold">
                    Capsule 014 · Cashmere
                  </span>
                </div>
                
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-sec)] block mb-1">Featured Outerwear</span>
                    <h4 className="font-display text-2xl text-[var(--t-pri)]">The Cashmere Editorial Knit</h4>
                  </div>
                  <button 
                    onClick={() => handleOpenDrawer(products.find(p => p.slug === "cashmere-knit")!)}
                    className="flex items-center justify-center w-10 h-10 rounded-full bg-[var(--acid)] text-[var(--acid-foreground)] cursor-pointer hover:scale-105 active:scale-95 transition-all"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── MARQUEE ───────────────────────────────────────── */}
      <div className="py-5 overflow-hidden border-b border-[var(--b-1)] bg-[var(--s-1)]">
        <Marquee />
      </div>

      {/* ── FEATURED COLLECTIONS (Curated Capsules Track) ──────────────── */}
      <section className="py-24 border-b border-[var(--b-1)] overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-eyebrow mb-2">/ Curated drops</p>
            <h2 className="text-display text-4xl md:text-6xl">Visual Capsules</h2>
          </div>
          <p className="max-w-md text-xs md:text-sm text-[var(--t-ter)] leading-relaxed">
            Curated collections of structural geometry, organic cotton, and vegetable-dyed lambskin designed to fit perfectly together as a cohesive styling uniform.
          </p>
        </div>

        {/* Scrollable Track */}
        <div className="flex gap-6 overflow-x-auto px-6 lg:px-10 pb-6 scrollbar-hide" style={{ WebkitOverflowScrolling: "touch" }}>
          {[
            {
              title: "Minimal Essentials",
              desc: "Built for daily transition. Organic heavy fabrics in warm cream, charcoal, and stone beige.",
              tag: "Lookbook 01",
              img: flatlay,
              items: "12 Pieces"
            },
            {
              title: "Monochrome Fits",
              desc: "Deep rich blacks and premium bone whites. An absolute masterclass in visual contrast.",
              tag: "Lookbook 02",
              img: productHoodie,
              items: "8 Pieces"
            },
            {
              title: "Soft Streetwear",
              desc: "Portuguese heavy loopback hood loops, slouchy cargos, double-knee panels, and raw hems.",
              tag: "Lookbook 03",
              img: productCargo,
              items: "10 Pieces"
            },
            {
              title: "Weekend Uniform",
              desc: "Spacious heavy duck canvas bags, textured accessories, bio-acetate eyewear, and supportive runners.",
              tag: "Lookbook 04",
              img: productBag,
              items: "6 Pieces"
            }
          ].map((col, idx) => (
            <div 
              key={idx} 
              className="flex-shrink-0 w-[290px] md:w-[380px] rounded-2xl overflow-hidden border border-[var(--b-1)] surface group cursor-pointer hover:border-[var(--b-2)] transition-all duration-300"
              onClick={() => {
                const el = document.getElementById("product-grid-section");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <div className="relative aspect-[3/2] overflow-hidden bg-[var(--s-2)]">
                <img 
                  src={col.img} 
                  alt={col.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-104"
                />
                <span className="absolute top-4 left-4 font-mono text-[9px] uppercase tracking-widest text-[var(--t-pri)] glass border border-[var(--b-1)] rounded-full px-2.5 py-1">
                  {col.tag}
                </span>
                <span className="absolute bottom-4 right-4 font-mono text-[9px] uppercase tracking-widest text-[var(--acid-foreground)] bg-[var(--acid)] rounded-full px-2.5 py-1 font-bold">
                  {col.items}
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl text-[var(--t-pri)] mb-2">{col.title}</h3>
                <p className="text-xs text-[var(--t-ter)] leading-relaxed">{col.desc}</p>
                <div className="mt-5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)] group-hover:text-[var(--t-pri)] transition-colors">
                  Explore capsule <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SHOP BY AESTHETIC (Discovery Grid) ────────────────── */}
      <section className="py-24 border-b border-[var(--b-1)] bg-[var(--s-1)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 mb-14 text-center">
          <p className="text-eyebrow mb-2">/ Discover your profile</p>
          <h2 className="text-display text-4xl md:text-6xl">Shop by Aesthetic</h2>
          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {["Festive Indian", "Streetwear", "Quiet Luxury", "Monochrome", "Creative Professional"].map((aes) => (
              <button
                key={aes}
                onClick={() => setSelectedAesthetic(aes)}
                className={`font-mono text-xs uppercase tracking-widest px-5 py-2.5 rounded-full border transition-all cursor-pointer ${selectedAesthetic === aes ? "bg-[var(--acid)] text-[var(--acid-foreground)] border-[var(--acid)] font-bold shadow-sm" : "border-[var(--b-1)] text-[var(--t-ter)] hover:bg-[var(--s-input)] hover:border-[var(--b-2)]"}`}
              >
                {aes}
              </button>
            ))}
          </div>
        </div>

        {/* Aesthetic Description and Curated Card Output */}
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products
            .filter((p) => {
              if (selectedAesthetic === "Festive Indian") return ["womens", "mens", "accessories"].includes(p.category.toLowerCase()) || p.name.includes("Saree") || p.name.includes("Kurta") || p.name.includes("Sherwani") || p.name.includes("Lehenga");
              if (selectedAesthetic === "Streetwear") return ["tops", "bottoms", "footwear"].includes(p.category.toLowerCase());
              if (selectedAesthetic === "Quiet Luxury") return ["outerwear", "bags", "tops"].includes(p.category.toLowerCase()) && p.price > 150;
              if (selectedAesthetic === "Monochrome") return p.colors.some(c => c.toLowerCase().includes("black") || c.toLowerCase().includes("white") || c.toLowerCase().includes("charcoal") || c.toLowerCase().includes("noir"));
              return ["outerwear", "tops", "bags", "accessories"].includes(p.category.toLowerCase());
            })
            .slice(0, 3)
            .map((p) => (
              <div 
                key={p.slug}
                onClick={() => handleOpenDrawer(p)}
                className="group border border-[var(--b-1)] rounded-2xl overflow-hidden surface cursor-pointer hover:border-[var(--b-2)] transition-all duration-300 transform hover:scale-[1.01]"
              >
                <div className="relative aspect-[4/5] bg-[var(--s-2)] overflow-hidden">
                  <img 
                    src={p.primaryImage} 
                    alt={p.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-103"
                  />
                  {p.isTrending && (
                    <span className="absolute top-4 left-4 font-mono text-[9px] font-bold uppercase tracking-widest text-[var(--acid-foreground)] bg-[var(--acid)] px-2.5 py-1 rounded-full">
                      Trending
                    </span>
                  )}
                  <button 
                    onClick={(e) => toggleWishlist(p.slug, e)}
                    className="absolute top-4 right-4 flex items-center justify-center w-8 h-8 rounded-full glass border border-[var(--b-1)] hover:bg-[var(--s-glass-hover)] transition-all"
                  >
                    <Heart className={`h-3.5 w-3.5 ${wishlist.includes(p.slug) ? "fill-[var(--acid)] text-[var(--acid)]" : "text-[var(--t-pri)]"}`} />
                  </button>
                </div>
                <div className="p-5 border-t border-[var(--b-1)] flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--t-ter)]">{p.category}</span>
                    <h3 className="font-display text-xl text-[var(--t-pri)] mt-1">{p.name}</h3>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm text-[var(--t-pri)]">₹{p.price.toLocaleString('en-IN')}</p>
                    <button 
                      onClick={(e) => handleQuickAdd(p, e)}
                      className="mt-2 text-[10px] font-mono uppercase tracking-widest bg-[var(--s-input)] hover:bg-[var(--s-input-hover)] text-[var(--t-sec)] border border-[var(--b-1)] hover:border-[var(--b-2)] px-3 py-1 rounded-full transition-all cursor-pointer"
                    >
                      Quick Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* ── HIGH DENSITY PRODUCT GRID ───────────────────────── */}
      <section id="product-grid-section" className="py-24 border-b border-[var(--b-1)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-eyebrow mb-2">/ Online catalog</p>
            <h2 className="text-display text-4xl md:text-6xl">Essential Wardrobe</h2>
          </div>
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--t-quat)] border border-[var(--b-1)] rounded-full px-4 py-2">
            12 of 12 Curated Pieces Available
          </span>
        </div>

        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <div 
              key={p.slug}
              onClick={() => handleOpenDrawer(p)}
              className="group border border-[var(--b-1)] rounded-2xl overflow-hidden surface cursor-pointer hover:border-[var(--b-2)] hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
            >
              {/* Product Card Image Container */}
              <div className="relative aspect-[4/5] overflow-hidden bg-[var(--s-2)]">
                <img 
                  src={p.primaryImage} 
                  alt={p.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-103"
                />
                
                {/* Visual badges */}
                {p.compareAtPrice && (
                  <span className="absolute top-4 left-4 font-mono text-[9px] font-bold uppercase tracking-widest bg-[var(--ink)] text-[var(--s-base)] px-2.5 py-1 rounded-full border border-[var(--b-1)]">
                    Sale
                  </span>
                )}
                {!p.compareAtPrice && p.isTrending && (
                  <span className="absolute top-4 left-4 font-mono text-[9px] font-bold uppercase tracking-widest text-[var(--acid-foreground)] bg-[var(--acid)] px-2.5 py-1 rounded-full">
                    Trending
                  </span>
                )}

                {/* Wishlist Button */}
                <button 
                  onClick={(e) => toggleWishlist(p.slug, e)}
                  className="absolute top-4 right-4 flex items-center justify-center w-8 h-8 rounded-full glass border border-[var(--b-1)] hover:bg-[var(--s-glass-hover)] transition-all"
                  aria-label="Wishlist"
                >
                  <Heart className={`h-3.5 w-3.5 ${wishlist.includes(p.slug) ? "fill-[var(--acid)] text-[var(--acid)]" : "text-[var(--t-pri)]"}`} />
                </button>

                {/* Interactive Color Indicators */}
                <div className="absolute bottom-4 left-4 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {p.colors.map((col, idx) => (
                    <span 
                      key={idx}
                      className="w-2.5 h-2.5 rounded-full border border-[var(--t-pri)]" 
                      style={{ 
                        background: col.toLowerCase().includes("acid") ? "var(--acid)" 
                                  : col.toLowerCase().includes("white") || col.toLowerCase().includes("cream") || col.toLowerCase().includes("sand") ? "#EBE6DD" 
                                  : col.toLowerCase().includes("olive") ? "#4E5C3D"
                                  : col.toLowerCase().includes("grey") || col.toLowerCase().includes("charcoal") || col.toLowerCase().includes("carbon") ? "#5C5C5C"
                                  : "#111111"
                      }}
                      title={col}
                    />
                  ))}
                </div>

                {/* Quick Add Overlay Button */}
                <div className="absolute inset-x-4 bottom-4 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <button 
                    onClick={(e) => handleQuickAdd(p, e)}
                    className="w-full flex items-center justify-center gap-2 rounded-full py-2.5 bg-[var(--acid)] text-[var(--acid-foreground)] font-mono text-[10px] font-bold uppercase tracking-widest transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Quick Add
                  </button>
                </div>
              </div>

              {/* Product Info Block */}
              <div className="p-4 border-t border-[var(--b-1)]">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg text-[var(--t-pri)] leading-tight">{p.name}</h3>
                  <div className="text-right">
                    <p className="font-mono text-xs text-[var(--t-pri)] font-semibold">₹{p.price.toLocaleString('en-IN')}</p>
                    {p.compareAtPrice && (
                      <p className="font-mono text-[9px] text-[var(--t-quat)] line-through">₹{p.compareAtPrice.toLocaleString('en-IN')}</p>
                    )}
                  </div>
                </div>
                
                <div className="mt-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)]">
                  <span>★ {p.rating} · {p.reviewCount} reviews</span>
                  <span className="text-[var(--t-quint)]">{p.category}</span>
                </div>
              </div>

            </div>
          ))}
        </div>
      </section>

      {/* ── TRENDING FITS (Layered Styling Highlights) ──────────────── */}
      <section className="py-24 border-b border-[var(--b-1)] bg-[var(--s-1)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 mb-16 text-center">
          <p className="text-eyebrow mb-2">/ Styled algorithms</p>
          <h2 className="text-display text-4xl md:text-6xl">Trending Looks</h2>
          <p className="max-w-md mx-auto text-xs md:text-sm text-[var(--t-ter)] leading-relaxed mt-3">
            Click any highlight chip within the curated outfits to quick-view that specific component and assemble your wardrobe.
          </p>
        </div>

        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 grid gap-10 md:grid-cols-2">
          {/* Look 1 */}
          <div className="border border-[var(--b-1)] rounded-3xl p-6 md:p-8 surface flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--acid)] font-bold">Look 014 · Refined Street</span>
                <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)]">3 Items Cohesive</span>
              </div>
              <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-[var(--s-2)] mb-6">
                <img 
                  src={flatlay} 
                  alt="Flatlay layout of Look 014 components"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.15)" }} />
              </div>
              <h3 className="font-display text-3xl text-[var(--t-pri)] mb-3">The Heavyweight Uniform</h3>
              <p className="text-xs text-[var(--t-ter)] leading-relaxed mb-6">
                A structured, drop-shoulder loopback static hoodie contrasted against industrial double-knee field cargo pants and technical bone runners. Designed for high tactile contrast.
              </p>
            </div>
            
            <div className="space-y-2 border-t border-[var(--b-1)] pt-5">
              {[
                { name: "Acid Static Hoodie", price: "₹12,499", slug: "acid-static-hoodie" },
                { name: "Field Cargo Pant", price: "₹16,499", slug: "field-cargo-pant" },
                { name: "Void Runner Sneaker", price: "₹18,499", slug: "void-runner" }
              ].map((lookItem, index) => (
                <div 
                  key={index} 
                  onClick={() => handleOpenDrawer(products.find(p => p.slug === lookItem.slug)!)}
                  className="flex items-center justify-between p-3 rounded-xl bg-[var(--s-base)] hover:bg-[var(--s-input-hover)] border border-[var(--b-1)] hover:border-[var(--b-2)] transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[9px] uppercase text-[var(--t-quint)]">0{index + 1}</span>
                    <span className="font-sans text-xs font-semibold text-[var(--t-pri)]">{lookItem.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[var(--t-ter)]">{lookItem.price}</span>
                    <ArrowUpRight className="h-3 w-3 text-[var(--t-quat)]" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Look 2 */}
          <div className="border border-[var(--b-1)] rounded-3xl p-6 md:p-8 surface flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--acid)] font-bold">Look 015 · Editorial Minimalist</span>
                <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)]">3 Items Cohesive</span>
              </div>
              <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-[var(--s-2)] mb-6">
                <img 
                  src={heroModel} 
                  alt="Model showcasing Look 015 editorial layers"
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.15)" }} />
              </div>
              <h3 className="font-display text-3xl text-[var(--t-pri)] mb-3">Structured Cashmere & Shades</h3>
              <p className="text-xs text-[var(--t-ter)] leading-relaxed mb-6">
                Supple cashmere textures meet architectural frames. Pairing our long-staple crewneck sand knit with heavy bio-acetate shield sunglasses and custom metal baguette bags.
              </p>
            </div>
            
            <div className="space-y-2 border-t border-[var(--b-1)] pt-5">
              {[
                { name: "Grade-A Cashmere Knit", price: "₹23,999", slug: "cashmere-knit" },
                { name: "Chrome Baguette Bag", price: "₹19,999", slug: "chrome-baguette" },
                { name: "Null Shield Shades", price: "₹9,999", slug: "null-shield-shades" }
              ].map((lookItem, index) => (
                <div 
                  key={index} 
                  onClick={() => handleOpenDrawer(products.find(p => p.slug === lookItem.slug)!)}
                  className="flex items-center justify-between p-3 rounded-xl bg-[var(--s-base)] hover:bg-[var(--s-input-hover)] border border-[var(--b-1)] hover:border-[var(--b-2)] transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[9px] uppercase text-[var(--t-quint)]">0{index + 1}</span>
                    <span className="font-sans text-xs font-semibold text-[var(--t-pri)]">{lookItem.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[var(--t-ter)]">{lookItem.price}</span>
                    <ArrowUpRight className="h-3 w-3 text-[var(--t-quat)]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── AI STYLIST SHOWCASE (Interactive Chat Playground) ────────── */}
      <section id="stylist-chat" className="py-24 border-b border-[var(--b-1)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] items-start">
            
            {/* Left Column: Storytelling & Prompt Selection */}
            <div className="flex flex-col gap-6">
              <div>
                <p className="text-eyebrow mb-2">/ Wardrobe synthesis</p>
                <h2 className="text-display text-4xl md:text-5xl">AI Stylist Chat</h2>
              </div>
              <p className="text-sm text-[var(--t-ter)] leading-relaxed">
                Connect directly with the styling engine. Click one of the dynamic prompt chips below to watch our stylist analyze visual weights, drapes, and fabric combinations in real-time.
              </p>
              
              <div className="flex flex-col gap-2.5 mt-4">
                <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)] mb-1 block">Quick Query Prompts:</span>
                {stylistPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handlePromptClick(p.query)}
                    disabled={isTyping}
                    className="flex items-center justify-between text-left p-3.5 rounded-xl border border-[var(--b-1)] hover:border-[var(--b-2)] bg-[var(--s-1)] hover:bg-[var(--s-2)] font-mono text-[10px] uppercase tracking-widest text-[var(--t-sec)] hover:text-[var(--t-pri)] transition-all cursor-pointer disabled:opacity-50"
                  >
                    <span>{p.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--acid)]" />
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Interactive Chat Interface Box */}
            <div className="border border-[var(--b-1)] rounded-3xl overflow-hidden shadow-xl surface">
              <div className="p-5 border-b border-[var(--b-1)] flex items-center justify-between bg-[var(--s-2)]">
                <div className="flex items-center gap-3">
                  <div className="relative w-8 h-8 rounded-full bg-[var(--acid)] flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-[var(--acid-foreground)] animate-pulse" />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[var(--s-2)]" />
                  </div>
                  <div>
                    <h4 className="font-sans text-xs font-bold text-[var(--t-pri)]">Fashion Store Stylist v4.2</h4>
                    <p className="font-mono text-[8px] uppercase tracking-widest text-emerald-500 font-bold mt-0.5">Online · Adaptive Engine</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--t-quint)]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--t-quint)]" />
                </div>
              </div>

              {/* Messages Panel */}
              <div className="p-6 h-[400px] overflow-y-auto flex flex-col gap-4 bg-[var(--s-base)] scrollbar-hide">
                {chatMessages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex flex-col max-w-[85%] ${msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
                  >
                    <div 
                      className={`p-4 rounded-2xl text-xs leading-relaxed ${msg.sender === "user" ? "bg-[var(--ink)] text-[var(--s-base)] font-medium rounded-tr-none" : "bg-[var(--s-1)] border border-[var(--b-1)] text-[var(--t-sec)] rounded-tl-none"}`}
                    >
                      {msg.text}
                    </div>
                    
                    {/* Render Recommended products inside chat box */}
                    {msg.products && (
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 w-full">
                        {msg.products.map(p => (
                          <div 
                            key={p.slug}
                            onClick={() => handleOpenDrawer(p)}
                            className="p-3 border border-[var(--b-1)] hover:border-[var(--b-2)] rounded-xl bg-[var(--s-2)] hover:bg-[var(--s-3)] transition-all cursor-pointer flex items-center gap-3"
                          >
                            <img 
                              src={p.primaryImage} 
                              alt={p.name} 
                              className="w-10 h-12 object-cover rounded-lg bg-[var(--s-1)]"
                            />
                            <div className="min-w-0">
                              <h5 className="font-display text-xs text-[var(--t-pri)] truncate">{p.name}</h5>
                              <p className="font-mono text-[9px] text-[var(--t-quat)] mt-0.5">₹{p.price.toLocaleString('en-IN')}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                
                {/* Typing effect */}
                {isTyping && (
                  <div className="flex items-center gap-2 bg-[var(--s-1)] border border-[var(--b-1)] p-4 rounded-2xl rounded-tl-none mr-auto max-w-[80%]">
                    <span className="w-1.5 h-1.5 bg-[var(--t-ter)] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-[var(--t-ter)] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-[var(--t-ter)] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 border-t border-[var(--b-1)] bg-[var(--s-1)] flex gap-2.5 items-center">
                <input 
                  type="text" 
                  disabled
                  placeholder="Chat with adaptive engine... (Use quick prompt chips above)"
                  className="flex-1 bg-transparent px-3 py-2 text-xs focus:outline-none text-[var(--t-ter)] italic cursor-not-allowed"
                />
                <button 
                  disabled
                  className="w-8 h-8 rounded-full bg-[var(--b-1)] text-[var(--t-quint)] flex items-center justify-center cursor-not-allowed"
                  aria-label="Send message"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ── PERSONALIZED DISCOVERY & WARDROBE SUGGESTIONS ────────── */}
      <section className="py-24 border-b border-[var(--b-1)] bg-[var(--s-1)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[1fr_2fr] items-center">
            
            {/* Wardrobe Profile Card */}
            <div className="border border-[var(--b-1)] rounded-3xl p-6 md:p-8 surface relative overflow-hidden shadow-lg">
              <div className="pointer-events-none absolute inset-0">
                <div style={{
                  position: "absolute", top: -50, right: -50,
                  width: 150, height: 150, borderRadius: "50%",
                  background: "color-mix(in srgb, var(--acid) 6%, transparent)",
                  filter: "blur(30px)",
                }} />
              </div>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-[var(--s-input)] flex items-center justify-center border border-[var(--b-1)]">
                  <UserCheck className="h-4.5 w-4.5 text-[var(--acid)]" />
                </div>
                <div>
                  <h4 className="font-sans text-xs font-bold text-[var(--t-pri)]">Your Aesthetic Profile</h4>
                  <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-ter)] mt-0.5">ID: FS_BETA_2431</p>
                </div>
              </div>

              <p className="text-xs text-[var(--t-sec)] leading-relaxed mb-6">
                Based on your sizing profile, browse behavior, and stylist interactions, your wardrobe index is fully calculated.
              </p>

              {/* Progress bars of aesthetics */}
              <div className="space-y-4 border-t border-[var(--b-1)] pt-5">
                {[
                  { label: "Minimal Essentials", value: "70%" },
                  { label: "Soft Streetwear", value: "30%" }
                ].map((ae, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between font-mono text-[9px] uppercase tracking-widest text-[var(--t-ter)]">
                      <span>{ae.label}</span>
                      <span>{ae.value}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--s-input)] overflow-hidden border border-[var(--b-1)]">
                      <div className="h-full bg-[var(--acid)]" style={{ width: ae.value }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recently Viewed Track */}
            <div className="flex flex-col gap-6">
              <div>
                <p className="text-eyebrow mb-2">/ Customized suggestions</p>
                <h3 className="font-display text-3xl md:text-4xl text-[var(--t-pri)]">Recommended for You</h3>
              </div>
              
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products
                  .filter(p => p.isTrending)
                  .slice(0, 3)
                  .map(p => (
                    <div 
                      key={p.slug}
                      onClick={() => handleOpenDrawer(p)}
                      className="border border-[var(--b-1)] hover:border-[var(--b-2)] rounded-2xl overflow-hidden bg-[var(--s-base)] hover:bg-[var(--s-input)] transition-all cursor-pointer p-4 flex flex-col justify-between h-[210px] group"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <img 
                          src={p.primaryImage} 
                          alt={p.name}
                          className="w-14 h-16 object-cover rounded-lg bg-[var(--s-2)]"
                        />
                        <span className="font-mono text-[8px] uppercase tracking-widest text-[var(--acid)] font-bold">98% match</span>
                      </div>
                      <div className="mt-4">
                        <span className="font-mono text-[8px] uppercase tracking-widest text-[var(--t-quat)]">{p.category}</span>
                        <h4 className="font-display text-base text-[var(--t-pri)] truncate mt-0.5">{p.name}</h4>
                        <div className="flex justify-between items-center mt-3">
                          <span className="font-mono text-xs text-[var(--t-sec)] font-bold">₹{p.price.toLocaleString('en-IN')}</span>
                          <span className="font-mono text-[8px] uppercase tracking-widest text-[var(--t-quat)] group-hover:text-[var(--t-pri)] transition-colors">Quick view →</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Dynamic Recently Viewed strip */}
              {recentlyViewed.length > 0 && (
                <div className="border-t border-[var(--b-1)] pt-6 mt-4">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)] mb-4">Recently Viewed Pieces:</p>
                  <div className="flex gap-4">
                    {recentlyViewed.map(p => (
                      <div 
                        key={p.slug}
                        onClick={() => handleOpenDrawer(p)}
                        className="flex items-center gap-3 cursor-pointer p-2 rounded-xl hover:bg-[var(--s-2)] transition-all border border-transparent hover:border-[var(--b-1)]"
                      >
                        <img src={p.primaryImage} alt={p.name} className="w-8 h-10 object-cover rounded-md bg-[var(--s-2)]" />
                        <span className="font-sans text-xs font-semibold text-[var(--t-ter)] hover:text-[var(--t-pri)] transition-colors truncate w-[100px]">{p.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ── EDITORIAL CONTENT (Fashion Styling Journal) ─────────────── */}
      <section className="py-24 border-b border-[var(--b-1)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 mb-16 text-center">
          <p className="text-eyebrow mb-2">/ Editorial thoughts</p>
          <h2 className="text-display text-4xl md:text-6xl">Styling Journal</h2>
        </div>

        <div className="mx-auto max-w-[1440px] px-6 lg:px-10 grid gap-8 md:grid-cols-3">
          {[
            {
              n: "04", date: "May 20, 2026", title: "The Art of Cashmere",
              desc: "A deep dive into Grade-A cashmere construct, flatlock stitched borders, crewneck dimensions, and hand-combing techniques for double-faced structures.",
              tag: "Knitwear"
            },
            {
              n: "05", date: "May 18, 2026", title: "Tensors & Textiles",
              desc: "How we align modern generative geometry with hand-pressed raw cotton grain, organic washes, and structural drop-shoulder military aviation silhouettes.",
              tag: "Curation"
            },
            {
              n: "06", date: "May 12, 2026", title: "The Box-Cut Silhouette",
              desc: "Why wide shoulders and sharp cropped waists define modern streetwear shapes, creating clean vertical layers and visual depth without massive volumes.",
              tag: "Drape Guide"
            }
          ].map((story) => (
            <div 
              key={story.n}
              className="group flex flex-col justify-between p-8 rounded-2xl border border-[var(--b-1)] hover:border-[var(--b-2)] surface cursor-pointer hover:shadow-lg transition-all duration-300"
              onClick={() => {
                const el = document.getElementById("product-grid-section");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <div>
                <div className="flex justify-between items-center font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)] mb-6">
                  <span>{story.date}</span>
                  <span className="text-[var(--acid)] font-bold">{story.tag}</span>
                </div>
                <h3 className="font-display text-2xl text-[var(--t-pri)] group-hover:text-[var(--acid)] transition-colors mb-4">{story.title}</h3>
                <p className="text-xs text-[var(--t-ter)] leading-relaxed mb-6">{story.desc}</p>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-ter)] group-hover:text-[var(--t-pri)] mt-4 flex items-center gap-1.5 transition-colors">
                Read Story <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── CUSTOMER SOCIAL PROOF & TRUST METRICS ────────────────────── */}
      <section className="py-24 border-b border-[var(--b-1)] bg-[var(--s-1)]">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] items-center">
            
            {/* Core Metrics */}
            <div className="flex flex-col gap-6">
              <div>
                <p className="text-eyebrow mb-2">/ Verified metrics</p>
                <h3 className="font-display text-4xl md:text-5xl text-[var(--t-pri)]">Customer Styling Trust</h3>
              </div>
              <p className="text-xs md:text-sm text-[var(--t-ter)] leading-relaxed">
                By pairing visual three-photo calibration with authentic Portuguese knits and Japanese selvedge mills, we guarantee size fit accuracy and premium styling outcomes.
              </p>
              
              <div className="grid grid-cols-2 gap-4 mt-4">
                {[
                  { metric: "98.4%", label: "Fit accuracy rate" },
                  { metric: "12,400+", label: "Stylists queries analyzed" },
                  { metric: "4.95 / 5", label: "Average outfit rating" },
                  { metric: "24h Max", label: "Door delivery window" }
                ].map((m, idx) => (
                  <div key={idx} className="p-5 border border-[var(--b-1)] rounded-2xl bg-[var(--s-base)]">
                    <p className="text-display text-2xl md:text-3xl text-[var(--t-pri)] font-bold">{m.metric}</p>
                    <p className="font-mono text-[8px] uppercase tracking-widest text-[var(--t-quat)] mt-1.5">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials Track */}
            <div className="space-y-4">
              {[
                {
                  quote: "The cashmere crewneck fits like custom tailoring. Dropped shoulders fall beautifully, and the oatmeal tone matches perfectly against washed cargo pants.",
                  author: "Alexander K.",
                  handle: "@alex_k",
                  fit: "Fit precision: Perfect"
                },
                {
                  quote: "I clicked the gallery styling prompt and got a structured uniform recommendation. Added all 3 to cart. They arrived next morning, Portuguese cotton weight is unbelievable.",
                  author: "Elena R.",
                  handle: "@elenar",
                  fit: "Fit precision: Articulated fit"
                }
              ].map((t, idx) => (
                <div key={idx} className="p-6 md:p-8 border border-[var(--b-1)] rounded-2xl surface">
                  <div className="flex items-center gap-1 text-[var(--acid)] mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="font-sans text-xs md:text-sm leading-relaxed text-[var(--t-pri)] italic mb-6">
                    "{t.quote}"
                  </p>
                  <div className="flex items-center justify-between border-t border-[var(--b-1)] pt-4">
                    <div>
                      <h5 className="font-sans text-xs font-bold text-[var(--t-pri)]">{t.author}</h5>
                      <span className="font-mono text-[9px] text-[var(--t-quat)] mt-0.5 block">{t.handle}</span>
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--acid)] font-bold border border-[var(--b-1)] rounded-full px-2.5 py-1">
                      {t.fit}
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* ── EXPANDED CTA BANNER ────────────────────────────────────── */}
      <section className="mx-auto max-w-[1440px] px-6 lg:px-10 py-24">
        <div className="relative overflow-hidden rounded-3xl p-12 md:p-20 surface border border-[var(--b-1)] shadow-xl">
          <div className="pointer-events-none absolute inset-0">
            <div className="gradient-radial-glow absolute inset-0" />
          </div>

          <div className="relative grid items-center gap-12 md:grid-cols-[1.3fr_1fr]">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] mb-4 block text-[var(--acid)] font-bold animate-pulse">
                Beta access · Join 2,431 on the list
              </span>
              <h3 className="text-display" style={{ fontSize: "clamp(2.5rem, 5vw, 5rem)", lineHeight: "0.9" }}>
                Curated curation
                <br />
                <em className="font-display italic text-[var(--acid)]">to your doorstep.</em>
              </h3>
              <p className="mt-4 text-xs text-[var(--t-ter)] leading-relaxed max-w-sm">
                Sign up to receive private capsule drops every Friday, styled exclusively for your body and aesthetic.
              </p>
            </div>

            <form className="flex w-full flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
              <label className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--t-quat)]">
                Email address
              </label>
              <div
                className="flex overflow-hidden rounded-full p-1"
                style={{ background: "var(--s-input)", border: "1px solid var(--b-1)" }}
              >
                <input
                  type="email"
                  required
                  placeholder="you@drip.ai"
                  className="flex-1 bg-transparent px-5 py-4 text-xs focus:outline-none text-[var(--t-pri)] placeholder-[var(--t-quat)]"
                />
                <button
                  type="submit"
                  className="flex-shrink-0 rounded-full px-7 py-3 font-mono text-xs font-bold uppercase tracking-widest transition-all bg-[var(--acid)] text-[var(--acid-foreground)] hover:opacity-90 cursor-pointer active:scale-95"
                >
                  Join
                </button>
              </div>
              <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--t-quint)]">
                No spam. Just drops.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Rich Expanded Footer */}
      <Footer />

      {/* ── PRODUCT DETAIL DRAWER / QUICK VIEW SHEET ────────── */}
      {isDrawerOpen && activeDrawerProduct && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop blur */}
          <div
            className="fixed inset-0 backdrop-blur-md transition-opacity duration-300"
            style={{ background: "color-mix(in srgb, var(--void) 65%, transparent)" }}
            onClick={() => setIsDrawerOpen(false)}
          />
          
          {/* Slide-over panel */}
          <div
            className="relative flex h-full w-full max-w-[560px] flex-col p-8 md:p-10 shadow-2xl border-l border-[var(--b-1)] overflow-y-auto scrollbar-hide animate-slide-in"
            style={{ 
              background: "var(--s-1)", 
              zIndex: 51,
              animation: "slideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards"
            }}
          >
            {/* CSS Animation injector inside drawer context */}
            <style>{`
              @keyframes slideIn {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
              }
            `}</style>

            {/* Header / Close button */}
            <div className="flex items-center justify-between mb-8 pb-5 border-b border-[var(--b-1)]">
              <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)]">
                Product Detail Preview
              </span>
              <button 
                onClick={() => setIsDrawerOpen(false)}
                className="w-8 h-8 rounded-full border border-[var(--b-1)] bg-[var(--s-input)] hover:bg-[var(--s-input-hover)] text-[var(--t-pri)] flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Image Gallery Showcase */}
            <div className="space-y-4 mb-8">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-[var(--s-2)] border border-[var(--b-1)]">
                <img 
                  src={activeDrawerProduct.gallery[activeImageIdx] || activeDrawerProduct.primaryImage} 
                  alt={activeDrawerProduct.name}
                  className="w-full h-full object-cover transition-all duration-300"
                />
                
                {/* Image zoom indicator / matching match rating */}
                <div className="absolute top-4 left-4 flex items-center gap-1.5 glass border border-[var(--b-1)] rounded-full px-3 py-1 font-mono text-[8px] uppercase tracking-widest text-[var(--t-pri)]">
                  <Star className="h-3 w-3 fill-[var(--acid)] text-[var(--acid)]" />
                  <span>★ {activeDrawerProduct.rating}</span>
                </div>
              </div>
              
              {/* Thumbnail tracks */}
              <div className="flex gap-2">
                {activeDrawerProduct.gallery.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-14 h-16 rounded-lg overflow-hidden border bg-[var(--s-2)] transition-all cursor-pointer ${activeImageIdx === idx ? "border-[var(--acid)] glow-sm scale-[1.02]" : "border-[var(--b-1)] hover:border-[var(--b-2)]"}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Specifications Info Block */}
            <div className="space-y-6">
              <div>
                <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--acid)] font-bold">
                  {activeDrawerProduct.category} · In Stock
                </span>
                <h3 className="font-display text-3xl text-[var(--t-pri)] mt-2">{activeDrawerProduct.name}</h3>
                <p className="font-mono text-xl text-[var(--t-pri)] font-bold mt-2">₹{activeDrawerProduct.price.toLocaleString('en-IN')}</p>
              </div>

              <p className="text-xs text-[var(--t-sec)] leading-relaxed">
                {activeDrawerProduct.description}
              </p>

              {/* Color swatches */}
              <div className="space-y-2 border-t border-[var(--b-1)] pt-4">
                <label className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)]">
                  Select Color: <span className="text-[var(--t-pri)] font-bold">{drawerColor}</span>
                </label>
                <div className="flex gap-2 mt-1">
                  {activeDrawerProduct.colors.map(col => (
                    <button
                      key={col}
                      onClick={() => setDrawerColor(col)}
                      className={`font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full border transition-all cursor-pointer ${drawerColor === col ? "bg-[var(--t-pri)] text-[var(--s-base)] border-[var(--t-pri)]" : "border-[var(--b-1)] text-[var(--t-ter)] hover:bg-[var(--s-input)]"}`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selectors */}
              <div className="space-y-2 border-t border-[var(--b-1)] pt-4">
                <label className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)]">
                  Select Size: <span className="text-[var(--t-pri)] font-bold">{drawerSize}</span>
                </label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {activeDrawerProduct.sizes.map(sz => (
                    <button
                      key={sz}
                      onClick={() => setDrawerSize(sz)}
                      className={`w-11 h-11 flex items-center justify-center font-mono text-[10px] uppercase tracking-widest rounded-full border transition-all cursor-pointer ${drawerSize === sz ? "bg-[var(--acid)] text-[var(--acid-foreground)] border-[var(--acid)] font-bold shadow-sm scale-105" : "border-[var(--b-1)] text-[var(--t-ter)] hover:bg-[var(--s-input)]"}`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Materials Spec Block */}
              <div className="space-y-2 border-t border-[var(--b-1)] pt-5 font-sans">
                <h5 className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)]">Fabric Details</h5>
                <p className="text-xs text-[var(--t-ter)] leading-relaxed mt-1">
                  {activeDrawerProduct.material}
                </p>
              </div>

              {/* Articulated fit info */}
              <div className="space-y-2 border-t border-[var(--b-1)] pt-4 font-sans">
                <h5 className="font-mono text-[9px] uppercase tracking-widest text-[var(--t-quat)]">Fit Guide</h5>
                <p className="text-xs text-[var(--t-ter)] leading-relaxed mt-1">
                  {activeDrawerProduct.fit}
                </p>
              </div>

              {/* Fulfillment info card */}
              <div className="p-4 rounded-2xl bg-[var(--s-input)] border border-[var(--b-1)] text-[var(--t-ter)] text-xs leading-relaxed space-y-1">
                <p className="font-semibold text-[var(--t-pri)] flex items-center gap-1.5">
                  <Check className="h-4.5 w-4.5 text-[var(--acid)]" /> Free Priority Fulfillment
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase text-[var(--t-quat)]">
                  {activeDrawerProduct.shipping}
                </p>
              </div>

              {/* Add to Cart button */}
              <div className="pt-6 border-t border-[var(--b-1)]">
                <button
                  onClick={handleDrawerAddToCart}
                  className="w-full flex items-center justify-center gap-2 rounded-full py-4 bg-[var(--acid)] text-[var(--acid-foreground)] font-mono text-xs font-bold uppercase tracking-widest hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-lg border border-[var(--acid)]"
                >
                  <ShoppingBag className="h-4.5 w-4.5" /> Add to Wardrobe
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
