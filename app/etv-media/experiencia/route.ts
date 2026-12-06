import { readFile } from "node:fs/promises";
import { join } from "node:path";
export const dynamic = "force-static";

// Move the MP4 index ahead of the media bytes so embedded browsers can decode
// the first frame without waiting for the end of the file.
function fastStart(file: Buffer): Buffer {
  const atoms: {type: string; start: number; end: number}[] = [];
  for (let p = 0; p + 8 <= file.length;) {
    const size = file.readUInt32BE(p);
    if (size < 8 || p + size > file.length) return file;
    atoms.push({type: file.toString("ascii", p + 4, p + 8), start: p, end: p + size});
    p += size;
  }
  const moov = atoms.find(a => a.type === "moov");
  const mdat = atoms.find(a => a.type === "mdat");
  if (!moov || !mdat || moov.start < mdat.start || moov.end !== file.length) return file;
  const index = Buffer.from(file.subarray(moov.start, moov.end));
  const delta = index.length;
  const mdatStart = mdat.start;
  const moovStart = moov.start;
  function patch(start: number, end: number) {
    for (let p = start; p + 8 <= end;) {
      const size = index.readUInt32BE(p);
      if (size < 8 || p + size > end) throw new Error("Invalid MP4 atom");
      const type = index.toString("ascii", p + 4, p + 8);
      if (type === "stco" || type === "co64") {
        const count = index.readUInt32BE(p + 12), stride = type === "stco" ? 4 : 8;
        if (p + 16 + count * stride > p + size) throw new Error("Invalid MP4 offsets");
        for (let n = 0; n < count; n++) {
          const pos = p + 16 + n * stride;
          if (type === "stco") {
            const offset = index.readUInt32BE(pos);
            if (offset >= mdatStart && offset < moovStart) index.writeUInt32BE(offset + delta, pos);
          } else {
            const offset = index.readBigUInt64BE(pos);
            if (offset >= BigInt(mdatStart) && offset < BigInt(moovStart)) index.writeBigUInt64BE(offset + BigInt(delta), pos);
          }
        }
      } else if (["moov","trak","mdia","minf","stbl"].includes(type)) {
        patch(p + 8, p + size);
      }
      p += size;
    }
  }
  try {
    patch(0, index.length);
    return Buffer.concat([file.subarray(0, mdat.start), index, file.subarray(mdat.start, moov.start)]);
  } catch {
    return file;
  }
}
export async function GET() {
  const file = fastStart(await readFile(join(process.cwd(), "public", "etv", "assets", "etv-experiencia-movimiento.mp4")));
  return new Response(new Uint8Array(file), { headers: { "Content-Type": "video/mp4", "Content-Length": String(file.length), "Cache-Control": "public, max-age=3600" } });
}
