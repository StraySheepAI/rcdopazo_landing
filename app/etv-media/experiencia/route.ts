import { readFile } from "node:fs/promises";
import { join } from "node:path";
export const dynamic = "force-static";
export async function GET() {
  const file = await readFile(join(process.cwd(), "public", "etv", "assets", "etv-experiencia-movimiento.mp4"));
  return new Response(new Uint8Array(file), { headers: { "Content-Type": "video/mp4", "Content-Length": String(file.length), "Cache-Control": "public, max-age=86400" } });
}
