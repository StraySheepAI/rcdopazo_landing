import { NextRequest } from 'next/server';
import { readFile } from 'node:fs/promises';
import { createDecipheriv } from 'node:crypto';
import path from 'node:path';
import { getRetoSecret, hasRetoAccess, retoCookie } from '../../acceso';

export const runtime = 'nodejs';
const resources = {
  video: { name: 'video', parts: 12, type: 'video/mp4', disposition: 'inline' },
  tutorial: { name: 'tutorial', parts: 4, type: 'video/mp4', disposition: 'inline' },
  'hoja-1': { name: 'hoja-1', parts: 1, type: 'application/pdf', disposition: 'attachment; filename="01-Despeja.pdf"' },
  'hoja-2': { name: 'hoja-2', parts: 1, type: 'application/pdf', disposition: 'attachment; filename="02-Prueba-de-coherencia.pdf"' },
  'hoja-3': { name: 'hoja-3', parts: 1, type: 'application/pdf', disposition: 'attachment; filename="03-Dale-lugar-a-la-practica.pdf"' },
  guia: { name: 'guia', parts: 1, type: 'application/pdf', disposition: 'attachment; filename="Dale_la_espalda_a_tu_realidad_Guia_MPA.pdf"' },
} as const;
const baseHeaders = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
export async function GET(request: NextRequest, ctx: { params: Promise<{ kind: string }> }) {
  const config = getRetoSecret();
  if (!config || !hasRetoAccess(request.cookies.get(retoCookie)?.value)) return new Response(null, { status: 401, headers: baseHeaders });
  const { kind } = await ctx.params;
  if (kind === 'tutorial-sub-en') return new Response(tutorialCaptions, { headers: { ...baseHeaders, 'Content-Type': 'text/vtt; charset=utf-8' } });
  const item = Object.hasOwn(resources, kind) ? resources[kind as keyof typeof resources] : null;
  if (!item) return new Response(null, { status: 404, headers: baseHeaders });
  let body: Buffer;
  try {
    const added = kind === 'tutorial' || kind.startsWith('hoja-');
    const mediaKey = process.env.MPA_RETO_GAME_MEDIA_KEY;
    if (added && !/^[a-f0-9]{64}$/.test(mediaKey ?? '')) return new Response(null, { status: 503, headers: baseHeaders });
    const key = added ? Buffer.from(mediaKey!, 'hex') : config.key;
    const dir = path.join(process.cwd(), 'private', 'mpa-reto');
    const pieces = await Promise.all(Array.from({ length: item.parts }, (_, i) => readFile(path.join(dir, item.name + '-' + i + '.bin'))));
    const encrypted = Buffer.concat(pieces);
    const decipher = createDecipheriv('aes-256-gcm', key, encrypted.subarray(0, 12));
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


const tutorialCaptions = `WEBVTT

00:00:00.000 --> 00:00:06.260
In Turn Your Back on Your Reality 2027?
This is A Day on the Other Side.

00:00:06.318 --> 00:00:10.040
Choose a character, pick a nickname,
and start the game.

00:00:10.094 --> 00:00:14.170
There’s a PDF beside each level.
Download it and write in your notebook or on the worksheet.

00:00:14.190 --> 00:00:18.250
The game only tracks your progress.

00:00:18.315 --> 00:00:24.410
Finished your practice? Zoom in on your level
and move your token to the next tile.

00:00:24.473 --> 00:00:28.340
If a chest lights up,
you can open it or keep going.

00:00:28.360 --> 00:00:33.000
Gold gives you an idea.
Violet gives you something to try.

00:00:33.066 --> 00:00:36.290
No need to finish first.
Play at your own pace.
`;
