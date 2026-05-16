// Maps DB-stored image filenames to bundled asset URLs.
const modules = import.meta.glob("@/assets/product-*.{jpg,png}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const byFile: Record<string, string> = {};
for (const [path, url] of Object.entries(modules)) {
  const file = path.split("/").pop()!;
  byFile[file] = url;
}

export function productImage(filename: string | undefined | null): string {
  if (!filename) return "";
  return byFile[filename] ?? filename;
}
