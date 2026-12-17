import { getStore } from '@netlify/blobs';
import { BlobPreconditionFailedError, get, list, put } from '@vercel/blob';

// Guardado del juego "Un día del otro lado".
// Desde el 17/12/2026 el guardado vive en Netlify Blobs (incluido en el plan de Netlify):
// el plan gratis de Vercel Blob se quedó sin escrituras. Lo que todavía no está en Netlify
// se lee una vez desde Vercel y, al guardarse, pasa a Netlify; así no se pierde ninguna ficha.
// Sin NETLIFY_BLOBS_SITE_ID y NETLIFY_BLOBS_TOKEN sigue funcionando como antes, con Vercel.

export class StoreConflict extends Error { constructor() { super('store-conflict'); } }
export type Stored<T> = { value: T; etag: string | null };

function netlify() {
  const siteID = process.env.NETLIFY_BLOBS_SITE_ID?.trim();
  const token = process.env.NETLIFY_BLOBS_TOKEN?.trim();
  if (!siteID || !token) return null;
  const apiURL = process.env.NETLIFY_BLOBS_API_URL?.trim(); // solo para pruebas locales
  // Next.js intercepta fetch y lo cachea; el guardado tiene que ir siempre directo.
  // Además, Next.js deja colgada la respuesta "no existe" si nadie lee su cuerpo: la leemos y la rearmamos.
  const fetch: typeof globalThis.fetch = async (input, init) => {
    const response = await globalThis.fetch(input, { ...init, cache: 'no-store' });
    if (response.ok) return response;
    const body = await response.arrayBuffer();
    return new Response(body.byteLength ? body : null, { status: response.status, statusText: response.statusText, headers: response.headers });
  };
  return getStore({ name: 'mpa-reto', siteID, token, consistency: 'strong', fetch, ...(apiURL ? { apiURL } : {}) });
}
export const storeReady = () => Boolean(netlify() || process.env.BLOB_READ_WRITE_TOKEN);

async function readVercel<T>(key: string): Promise<Stored<T> | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  // Con Netlify activo y MPA_RETO_SIN_VERCEL=1, lo viejo de Vercel no se lee (por ejemplo, si Vercel lo bloqueó).
  if (netlify() && process.env.MPA_RETO_SIN_VERCEL === '1') return null;
  try {
    const result = await get(key, { access: 'private', useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    return { value: await new Response(result.stream).json() as T, etag: result.blob.etag ?? null };
  } catch (e) {
    if (e && typeof e === 'object' && 'statusCode' in e && e.statusCode === 404) return null;
    throw e;
  }
}

/** Lee un JSON. Con Netlify activo, etag null significa "todavía no está en Netlify". */
export async function readJSON<T>(key: string): Promise<Stored<T> | null> {
  const store = netlify();
  if (!store) return readVercel<T>(key);
  const found = await store.getWithMetadata(key, { type: 'json' });
  if (found) return { value: found.data as T, etag: found.etag ?? '' };
  const legacy = await readVercel<T>(key);
  return legacy ? { value: legacy.value, etag: null } : null;
}

/**
 * Guarda un JSON.
 * ifEtag: string → solo si nadie lo cambió; null → solo si todavía no existe; undefined → siempre.
 */
export async function writeJSON(key: string, value: unknown, ifEtag?: string | null) {
  const store = netlify();
  if (store) {
    const result = ifEtag === undefined ? await store.setJSON(key, value)
      : ifEtag === null ? await store.setJSON(key, value, { onlyIfNew: true })
      : await store.setJSON(key, value, { onlyIfMatch: ifEtag });
    if (!result.modified) throw new StoreConflict();
    return;
  }
  try {
    await put(key, JSON.stringify(value), {
      access: 'private', addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60,
      allowOverwrite: ifEtag !== null, ...(ifEtag ? { ifMatch: ifEtag } : {}),
    });
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError) throw new StoreConflict();
    // Alta simultánea del primer registro: Vercel avisa con un conflicto genérico.
    if (ifEtag === null && await readVercel(key)) throw new StoreConflict();
    throw e;
  }
}

/** Claves bajo un prefijo (sin duplicados entre Netlify y lo viejo de Vercel). */
export async function listKeys(prefix: string, max = 100): Promise<string[]> {
  const store = netlify();
  const keys = new Set<string>();
  if (store) {
    // Se filtra acá en vez de pedirle el prefijo a Netlify: es poca información y así no depende de cómo
    // interpreta las barras cada versión del servicio.
    const { blobs } = await store.list();
    for (const b of blobs) if (b.key.startsWith(prefix)) keys.add(b.key);
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try { for (const b of (await list({ prefix, limit: max })).blobs) keys.add(b.pathname); }
      catch { /* Vercel sin operaciones disponibles: alcanza con lo de Netlify */ }
    }
  } else {
    for (const b of (await list({ prefix, limit: max })).blobs) keys.add(b.pathname);
  }
  return [...keys].slice(0, max);
}
