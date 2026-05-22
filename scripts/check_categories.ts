import { createClient } from "@supabase/supabase-js";
import path from "path";
import fs from "fs";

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

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_PUBLISHABLE_KEY);

async function check() {
  const { data } = await supabase.from("categories").select("slug, id");
  console.log(JSON.stringify(data, null, 2));
}

check();
