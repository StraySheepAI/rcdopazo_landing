import { NextRequest } from 'next/server';
import { readFile } from 'node:fs/promises';
import { createDecipheriv } from 'node:crypto';
import path from 'node:path';
import { getRetoSecret, hasRetoAccess, retoCookie } from '../../acceso';

export const runtime = 'nodejs';
const resources = {
  video: { name: 'video', parts: 12, type: 'video/mp4', disposition: 'inline' },
  guia: { name: 'guia', parts: 1, type: 'application/pdf', disposition: 'attachment; filename="Dale_la_espalda_a_tu_realidad_Guia_MPA.pdf"' },
} as const;
const baseHeaders = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
export async function GET(request: NextRequest, ctx: { params: Promise<{ kind: string }> }) {
  const config = getRetoSecret();
  if (!config || !hasRetoAccess(request.cookies.get(retoCookie)?.value)) return new Response(null, { status: 401, headers: baseHeaders });
  const { kind } = await ctx.params;
  const item = kind === 'video' ? resources.video : kind === 'guia' ? resources.guia : null;
  if (!item) return new Response(null, { status: 404, headers: baseHeaders });
  let body: Buffer;
  try {
    const dir = path.join(process.cwd(), 'private', 'mpa-reto');
    const pieces = await Promise.all(Array.from({ length: item.parts }, (_, i) => readFile(path.join(dir, item.name + '-' + i + '.bin'))));
    const encrypted = Buffer.concat(pieces);
    const decipher = createDecipheriv('aes-256-gcm', config.key, encrypted.subarray(0, 12));
    decipher.setAuthTag(encrypted.subarray(12, 28));
    body = Buffer.concat([decipher.update(encrypted.subarray(28)), decipher.final()]);
  } catch {
    return new Response(null, { status: 503, headers: baseHeaders });
  }
  const headers = new Headers({ ...baseHeaders, 'Content-Type': item.type, 'Content-Disposition': item.disposition, 'Accept-Ranges': 'bytes' });
  const range = request.headers.get('range');
  if (range) {
    const match = range.match(/^bytes=(\d*)-(\d*)$/);
    const suffix = match && !match[1] && match[2] ? Math.min(Number(match[2]), body.length) : null;
    const start = match ? (suffix === null ? Number(match[1]) : body.length - suffix) : NaN;
    const end = match ? (suffix === null && match[2] ? Math.min(Number(match[2]), body.length - 1) : body.length - 1) : NaN;
    if (!match || (!match[1] && !match[2]) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= body.length || end < start) {
      headers.set('Content-Range', 'bytes */' + body.length);
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + body.length);
    headers.set('Content-Length', String(end - start + 1));
    let pos = start;
    return new Response(new ReadableStream({
      pull(controller) {
        if (pos > end) return controller.close();
        const next = Math.min(pos + 262144, end + 1);
        controller.enqueue(body.subarray(pos, next)); pos = next;
      },
    }), { status: 206, headers });
  }
  headers.set('Content-Length', String(body.length));
  let pos = 0;
  return new Response(new ReadableStream({
    pull(controller) {
      if (pos >= body.length) return controller.close();
      const next = Math.min(pos + 262144, body.length);
      controller.enqueue(body.subarray(pos, next)); pos = next;
    },
  }), { headers });
}
