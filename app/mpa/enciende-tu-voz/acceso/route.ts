import {NextResponse} from "next/server";
import {checkPassword,session,COOKIE,cookieOptions,sameOrigin} from "../auth";
export const dynamic="force-dynamic";
const page="<!doctype html><html lang=\"es-AR\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>Entrar \u00b7 Enciende tu Voz</title><link rel=\"stylesheet\" href=\"/etv/training.css\"><main style=\"max-width:540px;padding:60px 24px\"><a href=\"/mpa/enciende-tu-voz\">\u2190 Enciende tu Voz</a><p class=\"eyebrow\">MAGIA PARA ATREVIDOS</p><h1>Tu voz tiene<br><em>su lugar.</em></h1><p>Ingres\u00e1 con la contrase\u00f1a que te comparti\u00f3 Roc\u00edo.</p><form method=\"post\"><label for=\"password\">Contrase\u00f1a</label><input id=\"password\" name=\"password\" type=\"password\" autocomplete=\"current-password\" required maxlength=\"200\" style=\"width:100%;padding:16px;background:#421c31;color:white;border:1px solid #ec78aa;border-radius:12px\"><p role=\"alert\">__ERROR__</p><button class=\"primary\" style=\"width:100%;padding:15px\">Entrar al entrenamiento \u2192</button></form><p class=\"hint\">Acceso compartido de esta primera etapa. La sesi\u00f3n dura hasta 8 horas.</p></main></html>";
const attempts=new Map<string,{count:number,reset:number}>();
function html(error="",status=200){return new Response(page.replace("__ERROR__",error),{status,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex"}})}
export function GET(){return html();}
export async function POST(request:Request){
 if(!sameOrigin(request))return html("Volvé a abrir la página para ingresar.",403);
 if(Number(request.headers.get("content-length"))>4096)return html("Revisá la contraseña.",413);
 const ip=request.headers.get("x-vercel-forwarded-for")?.split(",")[0]||request.headers.get("x-forwarded-for")?.split(",")[0]||"unknown";
 const now=Date.now();if(attempts.size>1000)for(const [k,v] of attempts)if(v.reset<now)attempts.delete(k);
 const a=attempts.get(ip);if(a&&a.reset>now&&a.count>=5)return html("Demasiados intentos. Esperá 15 minutos antes de volver a probar.",429);
 const form=await request.formData();const password=form.get("password");
 if(typeof password!=="string"||!checkPassword(password)){attempts.set(ip,{count:a&&a.reset>now?a.count+1:1,reset:a&&a.reset>now?a.reset:now+15*60*1000});return html("La contraseña no coincide. Volvé a intentar.",401);}
 attempts.delete(ip);const response=NextResponse.redirect(new URL("/mpa/enciende-tu-voz/app",request.url),303);response.cookies.set(COOKIE,session(),cookieOptions);response.headers.set("Cache-Control","no-store");return response;
}
