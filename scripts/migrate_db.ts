import { createClient } from "@supabase/supabase-js";
import path from "path";
import fs from "fs";

// Load env
const envPath = path.resolve(process.cwd(), ".env");
const envFile = fs.existsSync(envPath) ? envPath : path.resolve(process.cwd(), ".env.local");

if (fs.existsSync(envFile)) {
  const envConfig = fs.readFileSync(envFile, "utf-8");
  envConfig.split("\n").forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      process.env[match[1]] = match[2].replace(/(^['"]|['"]$)/g, "");
    }
  });
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Pricing map (Slug -> INR Price)
const priceUpdates = {
  "acid-static-hoodie": { price: 12499, compare: 14999 },
  "blackout-bomber": { price: 34999, compare: null },
  "field-cargo-pant": { price: 16499, compare: null },
  "void-runner": { price: 18499, compare: 21999 },
  "pleat-mini": { price: 7499, compare: null },
  "chrome-baguette": { price: 19999, compare: null },
  "rib-tank": { price: 5499, compare: null },
  "null-shield-shades": { price: 9999, compare: null },
  "selvedge-denim": { price: 17499, compare: null },
  "cashmere-knit": { price: 23999, compare: 28999 },
  "weekend-tote": { price: 14999, compare: null },
  "wool-scarf": { price: 6499, compare: null },
};

async function migrate() {
  console.log("Starting DB migration to INR...");
  
  // 1. Update existing products
  for (const [slug, { price, compare }] of Object.entries(priceUpdates)) {
    const { error } = await supabase
      .from("products")
      .update({ price: price, compare_at_price: compare })
      .eq("slug", slug);
      
    if (error) console.error(`Error updating ${slug}:`, error.message);
    else console.log(`Updated ${slug} -> ₹${price}`);
  }

  const { data: catTops } = await supabase.from("categories").select("id").eq("slug", "tops").single();
  const { data: catBottoms } = await supabase.from("categories").select("id").eq("slug", "bottoms").single();
  const { data: catOuterwear } = await supabase.from("categories").select("id").eq("slug", "outerwear").single();

  const newItems = [
    {
      slug: "banarasi-saree",
      name: "Silk Blend Banarasi Saree",
      price: 18999,
      category_id: catBottoms.id,
      description: "A breathtaking Banarasi saree featuring intricate golden zari work. Perfect for festive occasions and weddings.\n\nMaterial: Premium Silk Blend with Zari woven motifs.\nFit: Traditional drape with unstitched blouse piece.",
      images: ["hero-model.jpg", "flatlay.jpg"],
      colors: ["Emerald Green", "Ruby Red", "Royal Blue"],
      sizes: ["OS"],
      is_trending: true
    },
    {
      slug: "embroidered-kurta",
      name: "Embroidered Kurta Set",
      price: 4499,
      compare_at_price: 5999,
      category_id: catTops.id,
      description: "A comfortable and stylish kurta set featuring subtle thread embroidery on the placket and collar.\n\nMaterial: 100% Cotton Viscose blend with thread embroidery.\nFit: Regular fit, knee-length kurta with matching churidar.",
      images: ["hero-model.jpg", "flatlay.jpg"],
      colors: ["Ivory White", "Mustard Yellow"],
      sizes: ["S", "M", "L", "XL"],
      is_trending: true
    },
    {
      slug: "raw-silk-sherwani",
      name: "Raw Silk Sherwani",
      price: 24999,
      category_id: catOuterwear.id,
      description: "An exquisite groom's sherwani featuring intricate zardozi embroidery and a rich raw silk texture.\n\nMaterial: Premium Raw Silk with hand-stitched zardozi work.\nFit: Tailored structured fit with padded shoulders.",
      images: ["hero-model.jpg", "flatlay.jpg"],
      colors: ["Dusty Rose", "Champagne Gold"],
      sizes: ["38", "40", "42", "44"],
      is_trending: true
    },
    {
      slug: "festive-lehenga",
      name: "Festive Lehenga",
      price: 32999,
      compare_at_price: 39999,
      category_id: catBottoms.id,
      description: "A stunning festive lehenga set that sparkles with every movement. Complete with a matching sheer dupatta.\n\nMaterial: Net and Georgette with heavy sequin and thread work. Silk lining.\nFit: Voluminous flared skirt with a fitted crop top blouse.",
      images: ["hero-model.jpg", "flatlay.jpg"],
      colors: ["Blush Pink", "Mint Green"],
      sizes: ["XS", "S", "M", "L"],
      is_trending: true
    }
  ];

  for (const item of newItems) {
    const { data: existing } = await supabase.from("products").select("id").eq("slug", item.slug).maybeSingle();
    if (existing) {
       console.log(`${item.slug} already exists, skipping insert.`);
    } else {
       const { error } = await supabase.from("products").insert(item);
       if (error) console.error(`Error inserting ${item.slug}:`, error.message);
       else console.log(`Inserted new product: ${item.name}`);
    }
  }

  console.log("Migration complete!");
}

migrate();
