import { NextRequest, NextResponse } from 'next/server';
import { hasRetoAccess, retoCookie, retoPath } from '../../acceso';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const assets = /^(?:index\.html|en\.html|(?:mpa|egosum|rd)\.png|avatars\/(?:atrevia|stray|bola|dima|olas|tufito)\.png|audio\/(?:tick|move|help|launch|finish|review)\.wav)$/;
const sheets: Record<string,string> = {
  'guias/01-despeja.pdf': 'hoja-1',
  'guias/02-prueba-de-coherencia.pdf': 'hoja-2',
  'guias/03-dale-lugar-a-la-practica.pdf': 'hoja-3',
};
export async function GET(req: NextRequest, { params }: { params: Promise<{ asset?: string[] }> }) {
  const parts = (await params).asset ?? [];
  const en = req.nextUrl.searchParams.get('lang') === 'en' || parts[0] === 'en.html';
  if (!hasRetoAccess(req.cookies.get(retoCookie)?.value)) return NextResponse.redirect(new URL(retoPath + (en ? '?lang=en' : ''), req.nextUrl), {headers:noStore});
  const key = parts.join('/') || (en ? 'en.html' : 'index.html');
  if (sheets[key]) return NextResponse.redirect(new URL(retoPath + '/material/' + sheets[key], req.nextUrl), {headers:noStore});
  if (!assets.test(key)) return new NextResponse(null,{status:404,headers:noStore});
  const origin = process.env.MPA_RETO_NETLIFY_ORIGIN;
  const secret = process.env.MPA_GAME_ORIGIN_SECRET;
  if (!origin || !/^https:\/\/[a-z0-9-]+\.netlify\.app$/.test(origin) || !secret) return NextResponse.redirect(new URL(retoPath + '?juego=preparando' +(en?'&lang=en':''), req.nextUrl), {headers:noStore});
  let upstream: Response;
  try {
    upstream = await fetch(origin + '/' + key, {
      headers: { 'x-mpa-game-origin':secret },
      redirect:'error', cache:'no-store', signal: AbortSignal.timeout(12000),
    });
  } catch {
    return new NextResponse(en?'Game temporarily unavailable.':'El juego no está disponible en este momento.',{status:503,headers:noStore});
  }
  if (!upstream.ok) return new NextResponse(null,{status:503,headers:noStore});
  const headers = new Headers(noStore);
  if (key.endsWith('.html')) {
    headers.set('Content-Type','text/html; charset=utf-8');
    headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'");
    return new NextResponse((await upstream.text()).replace(/(<head[^>]*>)/i, '$1<base href="'+retoPath+'/jugar/">'), {headers});
  }
  headers.set('Content-Type', key.endsWith('.wav')?'audio/wav':'image/png');
  return new NextResponse(upstream.body,{headers});
}
