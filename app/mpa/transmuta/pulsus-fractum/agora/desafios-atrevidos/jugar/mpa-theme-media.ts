import { createDecipheriv } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const assets = {
  'audio/mpa-theme.mp3': ['mpa-theme-v1.enc', 'audio/mpeg'],
  'escena/orbe-dorado.webp': ['orbe-dorado-v1.enc', 'image/webp'],
  'escena/orbe-rosa.webp': ['orbe-rosa-v1.enc', 'image/webp'],
  'escena/ajedrecista-motion.mp4': ['ajedrecista-motion-v1.enc', 'video/mp4'],
  'escena/mundo-evigila-motion.mp4': ['mundo-evigila-motion-v1.enc', 'video/mp4'],
  'escena/mundo-evigila.webp': ['mundo-evigila-v1.enc', 'image/webp'],
  'escena/medallon-stray.webp': ['medallon-stray-v1.enc', 'image/webp'],
} as const;
export type MpaMedia = keyof typeof assets;
export function isMpaMedia(value: string): value is MpaMedia {
  return Object.prototype.hasOwnProperty.call(assets, value);
}
const cache: Partial<Record<MpaMedia, Promise<Buffer>>> = {};

async function readMpaMedia(media: MpaMedia) {
  const key = media === 'escena/mundo-evigila-motion.mp4'
    ? process.env.MPA_GAME_COSMOS_KEY_V1
    : media === 'escena/ajedrecista-motion.mp4'
      ? process.env.MPA_GAME_CHESS_KEY_V1
      : process.env.MPA_GAME_TRACK_KEY_V1;
  if (!key || !/^[0-9a-f]{64}$/i.test(key)) throw new Error('MPA music not configured');
  // The source repo is public; the packaged audio is encrypted at rest.
  const source = await readFile(join(process.cwd(), 'private/mpa-reto', assets[media][0]));
  const decipher = createDecipheriv('aes-256-gcm', Buffer.from(key, 'hex'), source.subarray(0, 12));
  decipher.setAuthTag(source.subarray(12, 28));
  return Buffer.concat([decipher.update(source.subarray(28)), decipher.final()]);
}

export async function mpaSoundtrackResponse(request: Request, media: MpaMedia = 'audio/mpa-theme.mp3') {
  const headers = new Headers({
    'Content-Type': assets[media][1],
    'Cache-Control': 'private, no-store',
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
  });
  let bytes: Buffer;
  try {
    cache[media] ??= readMpaMedia(media);
    bytes = await cache[media]!;
  } catch {
    delete cache[media];
    return new Response(null, { status: 503, headers });
  }
  const value = request.headers.get('range');
  if (value) {
    const match = /^bytes=(\d{1,16})?-(\d{1,16})?$/.exec(value.trim());
    const start = match?.[1] ? Number(match[1]) : Math.max(0, bytes.length - Number(match?.[2] ?? 0));
    const end = match?.[1] && match[2] ? Math.min(Number(match[2]), bytes.length - 1) : bytes.length - 1;
    if (!match || start >= bytes.length || end < start) {
      headers.set('Content-Range', 'bytes */' + bytes.length);
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + bytes.length);
    headers.set('Content-Length', String(end - start + 1));
    return new Response(new Uint8Array(bytes.subarray(start, end + 1)), { status: 206, headers });
  }
  headers.set('Content-Length', String(bytes.length));
  return new Response(new Uint8Array(bytes), { headers });
}
