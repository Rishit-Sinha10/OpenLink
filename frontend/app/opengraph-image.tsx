import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "OpenLink. Switch AI providers. Keep the same API.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// Keep the existing metadata route and the public PNG in sync at build time.
export default async function OpenGraphImage() {
  const file = join(process.cwd(), "public", "og-image.png");
  const png = await readFile(file);
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": contentType },
  });
}
