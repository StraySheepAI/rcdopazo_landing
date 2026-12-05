import {createHmac,randomBytes,scryptSync,timingSafeEqual} from "node:crypto";
export const COOKIE="etv_session";
const signature=(value:string)=>createHmac("sha256",process.env.ETV_SESSION_SECRET||"disabled").update(value).digest("hex");
export function validSession(token?:string){if(!process.env.ETV_SESSION_SECRET||!token)return false;const [until,nonce,sig]=token.split(".");if(!/^\d+$/.test(until)||Number(until)<Date.now()||!nonce||!sig)return false;const expected=signature(until+"."+nonce);return sig.length===expected.length&&timingSafeEqual(Buffer.from(sig),Buffer.from(expected));}
export function session(){const value=String(Date.now()+8*60*60*1000)+"."+randomBytes(16).toString("hex");return value+"."+signature(value);}
export function checkPassword(value:string){const setting=process.env.ETV_PASSWORD_HASH;if(!setting||value.length>200)return false;const [salt,hash]=setting.split(":");if(!salt||!hash)return false;const actual=scryptSync(value,salt,32);const expected=Buffer.from(hash,"hex");return actual.length===expected.length&&timingSafeEqual(actual,expected);}
export function sameOrigin(request:Request){const origin=request.headers.get("origin");return !!origin&&origin===new URL(request.url).origin;}
export const cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax" as const,path:"/mpa/enciende-tu-voz",maxAge:8*60*60};
