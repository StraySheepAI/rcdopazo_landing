import {NextResponse} from "next/server";import {COOKIE,cookieOptions,sameOrigin} from "../auth";
export async function POST(request:Request){if(!sameOrigin(request))return new Response("Origen inválido",{status:403});const r=NextResponse.redirect(new URL("/mpa/enciende-tu-voz/acceso",request.url),303);r.cookies.set(COOKIE,"",{...cookieOptions,maxAge:0});return r;}
