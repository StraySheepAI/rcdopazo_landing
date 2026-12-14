import { NextRequest, NextResponse } from 'next/server';
import { getRetoSecret, issueRetoToken, maxAge, retoCookie, retoPath } from '../acceso';

export async function POST(request: NextRequest) {
  if (!getRetoSecret()) return new Response('El acceso no está disponible en este momento.', { status: 503 });
  const code = await request.formData().then(data => data.get('clave')).catch(() => null);
  const token = typeof code === 'string' ? issueRetoToken(code) : null;
  const response = new NextResponse(null, {
    status: 303,
    headers: { Location: retoPath + (token ? '' : '?clave=incorrecta'), 'Cache-Control': 'no-store' },
  });
  if (token) response.cookies.set(retoCookie, token, {
    httpOnly: true, secure: process.env.NODE_ENV !== 'development', sameSite: 'lax', path: retoPath, maxAge,
  });
  return response;
}
