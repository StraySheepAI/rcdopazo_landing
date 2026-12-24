import { createHash, createHmac, randomBytes, timingSafeEqual, createPublicKey, verify } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { driveReady } from './google-drive-roster';
import { retoPath } from './acceso';

export const flowCookie='mpa_reto_google_oauth_trial';
export const identityCookie='mpa_reto_google_verified_trial';
export const pilotPrefix=process.env.MPA_RETO_EMAIL_TEST==='1'?'mpa-reto-acceso-correo-test/v1/':'mpa-reto-google-piloto/v1/';
export const isGooglePreview = () => process.env.VERCEL_ENV === 'preview';
// En el ambiente de test, con MPA_GOOGLE_ENABLED=1 se comporta igual que el juego publicado (Google o mail escrito).
export const requiresGoogleRegistration = () => process.env.MPA_GOOGLE_REQUIRED === '1' || (isGooglePreview() && process.env.MPA_GOOGLE_ENABLED !== '1');
// Google ofrecido como entrada principal, con la ficha de siempre como camino alternativo.
export const offersGoogle = () => requiresGoogleRegistration() || process.env.MPA_GOOGLE_ENABLED === '1';
export const googleCookieOptions = { path: retoPath, httpOnly: true, secure: true, sameSite: 'lax' as const, maxAge: 600 };
const nonce = () => randomBytes(32).toString('base64url');
const hexKey = /^[a-f0-9]{64}$/;
const randomToken = /^[A-Za-z0-9_-]{43}$/;
type Session = { at:number; state:string; nonce:string; verifier:string; lang:'es'|'en' };
const now = () => Math.floor(Date.now()/1000);

export function googleConfig(req:NextRequest) {
  if (!offersGoogle() || !driveReady()) return null;
  const clientId=process.env.MPA_GOOGLE_CLIENT_ID?.trim();
  const clientSecret=process.env.MPA_GOOGLE_CLIENT_SECRET?.trim();
  const configuredOrigin=(isGooglePreview()?process.env.MPA_GOOGLE_PREVIEW_ORIGIN:process.env.MPA_GOOGLE_ORIGIN)?.trim();
  if(!clientId?.endsWith('.apps.googleusercontent.com')||!clientSecret||!configuredOrigin)return null;
  try{
    const origin=new URL(configuredOrigin);
    if(origin.protocol!=='https:'||origin.origin!==configuredOrigin||req.nextUrl.origin!==origin.origin)return null;
    return {clientId,clientSecret,redirectUri:origin.origin+retoPath+'/registro/google/callback'};
  }catch{return null;}
}

function seal(key:Buffer, purpose:string, payload:unknown) {
  const message=Buffer.from(JSON.stringify(payload),'utf8').toString('base64url');
  return message+'.'+createHmac('sha256',key).update(purpose+'.'+message).digest('hex');
}
function unseal(key:Buffer,purpose:string,token?:string) {
  if(!token||token.length>1200)return null;
  const items=token.split('.');
  if(items.length!==2||!/^[A-Za-z0-9_-]+$/.test(items[0])||!hexKey.test(items[1]))return null;
  const sig=createHmac('sha256',key).update(purpose+'.'+items[0]).digest();
  if(!timingSafeEqual(sig,Buffer.from(items[1],'hex')))return null;
  try{
    const data=JSON.parse(Buffer.from(items[0],'base64url').toString('utf8'));
    return Number.isInteger(data?.at)&&data.at<=now()+10&&data.at>=now()-600?data:null;
  }catch{return null;}
}
export function startGoogle(key:Buffer,lang:Session['lang']){
  const flow:Session={at:now(),lang,state:nonce(),nonce:nonce(),verifier:nonce()};
  return {flow, cookie:seal(key,'google-flow-v1',flow), challenge:createHash('sha256').update(flow.verifier).digest('base64url')};
}
export function readGoogleFlow(key:Buffer,token?:string):Session|null {
  const f=unseal(key,'google-flow-v1',token);
  return f&&randomToken.test(f.state)&&randomToken.test(f.nonce)&&randomToken.test(f.verifier)&&(f.lang==='es'||f.lang==='en')?f:null;
}
type Identity={googleKey:string; email:string};
export const validEmail=(x:unknown):x is string=>typeof x==='string'&&x.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
export const sealGoogleIdentity=(key:Buffer,value:Identity)=>seal(key,'google-player-with-email-v1',{at:now(),...value});
export function googleIdentity(req:NextRequest,key:Buffer){
  if(!googleConfig(req))return null;
  const p=unseal(key,'google-player-with-email-v1',req.cookies.get(identityCookie)?.value);
  return typeof p?.googleKey==='string'&&hexKey.test(p.googleKey)&&validEmail(p.email)?{googleKey:p.googleKey,email:p.email}:null;
}
export async function verifiedGoogleKey(code:string,flow:Session,config:NonNullable<ReturnType<typeof googleConfig>>,key:Buffer) {
  const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({
    client_id:config.clientId, client_secret:config.clientSecret, redirect_uri:config.redirectUri, grant_type:'authorization_code',code,code_verifier:flow.verifier
  }),cache:'no-store',signal:AbortSignal.timeout(8500)});
  if(!response.ok){let reason='';try{const e=await response.json();reason=String(e?.error??'')+' '+String(e?.error_description??'');}catch{}console.error('reto google: token',response.status,reason.slice(0,160));return null;}
  const {id_token:jwt}=await response.json();
  if(typeof jwt!=='string'||jwt.length>8192)return null;
  const parts=jwt.split('.');
  if(parts.length!==3||parts.some(p=>!/^[A-Za-z0-9_-]+$/.test(p)))return null;
  const header=JSON.parse(Buffer.from(parts[0],'base64url').toString('utf8'));
  if(header.alg!=='RS256'||typeof header.kid!=='string')return null;
  const jwks=await fetch('https://www.googleapis.com/oauth2/v3/certs',{cache:'no-store',signal:AbortSignal.timeout(6000)});
  if(!jwks.ok)return null;
  const {keys}=await jwks.json();
  const jwk=Array.isArray(keys)?keys.find(j=>j.kid===header.kid&&j.kty==='RSA'&&j.use==='sig'&&j.alg==='RS256'):null;
  if(!jwk||!verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),createPublicKey({key:jwk,format:'jwk'}),Buffer.from(parts[2],'base64url')))return null;
  const c=JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
  if(!['https://accounts.google.com','accounts.google.com'].includes(c.iss)||c.aud!==config.clientId||(c.azp&&c.azp!==config.clientId)||
     c.nonce!==flow.nonce||!Number.isFinite(c.exp)||c.exp<=now()||!Number.isFinite(c.iat)||c.iat>now()+60||
     typeof c.sub!=='string'||!c.sub.length||c.sub.length>255||c.email_verified!==true||!validEmail(c.email)){console.error('reto google: id token claims rejected');return null;}
  return {googleKey:createHmac('sha256',key).update('google-account-v1.'+c.sub).digest('hex'),email:c.email};
}
