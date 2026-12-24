import { NextRequest, NextResponse } from 'next/server';
import { getRetoSecret, issueRetoToken, maxAge, retoCookie, retoPath } from '../acceso';

export async function POST(request: NextRequest) {
  const config = getRetoSecret();
  if (!config) return new Response('El acceso no está disponible en este momento.', { status: 503 });
  const data = await request.formData().catch(() => null);
  const code = data?.get('clave');
  const lang = data?.get('lang');
  const register = data?.get('destino') === 'registro';
  const token = typeof code === 'string' ? issueRetoToken(code) : null;
  const query = new URLSearchParams();
  if (lang === 'en' || lang === 'es') query.set('lang', lang);
  if (!token) {
    query.set('clave', 'incorrecta');
    if (register) query.set('destino','registro');
  }
  // La clave abre el reto. El registro se pide solo a quien viene a jugar (destino=registro).
  const path = token && register ? retoPath + '/registro' : retoPath;
  const params = query.toString();
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: path + (params ? '?' + params : ''), 'Cache-Control': 'no-store' },
  });
  if (!token) response.cookies.set(retoCookie, '', { httpOnly: true, secure: process.env.NODE_ENV !== 'development', sameSite: 'lax', path: retoPath, maxAge: 0 });
  if (token) response.cookies.set(retoCookie, token, {
    httpOnly: true, secure: process.env.NODE_ENV !== 'development', sameSite: 'lax', path: retoPath, maxAge,
  });
  return response;
}
