import { NextRequest, NextResponse } from "next/server";
import { getRetoSecret, hasRetoAccess, maxAge, playerCookie, readPlayerId, renewRetoToken, retoCookie } from "./app/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/acceso";

const retoPath = "/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos";

// Cuando el reto usa Google, todo el reto vive en un único dominio:
// el que figura en el cliente de Google. Si alguien entra por otro
// (el enlace directo del deploy, el alias de la rama), lo llevamos a ese
// mismo camino en el dominio correcto, así la clave, el login y la ficha
// quedan en el mismo lugar.
function retoGoogleOrigin() {
  const value =
    process.env.VERCEL_ENV === "preview"
      ? process.env.MPA_GOOGLE_PREVIEW_ORIGIN
      : process.env.MPA_GOOGLE_REQUIRED === "1" || process.env.MPA_GOOGLE_ENABLED === "1"
        ? process.env.MPA_GOOGLE_ORIGIN
        : undefined;
  try {
    const url = value ? new URL(value.trim()) : null;
    return url?.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const hostname = request.headers.get("host")?.split(":")[0];

  if (hostname === "admin.rociodopazo.com" && request.nextUrl.pathname === "/") {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = "/admin-campus";
    return NextResponse.rewrite(adminUrl);
  }

  if (request.nextUrl.pathname.startsWith(retoPath)) {
    const canonical = retoGoogleOrigin();
    if (canonical && hostname && hostname !== canonical.hostname) {
      const target = new URL(request.nextUrl.pathname + request.nextUrl.search, canonical.origin);
      return NextResponse.redirect(target, { status: 307, headers: { "Cache-Control": "private, no-store" } });
    }
    // Tener ficha alcanza para entrar: si la clave venció, se renueva sola.
    const config = getRetoSecret();
    if (config && !hasRetoAccess(request.cookies.get(retoCookie)?.value) && readPlayerId(request.cookies.get(playerCookie)?.value, config.key)) {
      const token = renewRetoToken();
      if (token) {
        request.cookies.set(retoCookie, token);
        const response = NextResponse.next({ request: { headers: request.headers } });
        response.cookies.set(retoCookie, token, { httpOnly: true, secure: process.env.NODE_ENV !== "development", sameSite: "lax", path: retoPath, maxAge });
        return response;
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/:path*"],
};
