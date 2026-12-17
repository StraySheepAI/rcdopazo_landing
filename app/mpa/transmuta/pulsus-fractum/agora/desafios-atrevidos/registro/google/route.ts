import { NextRequest, NextResponse } from 'next/server';
import { getRetoSecret, hasRetoAccess, retoCookie, retoPath } from '../../acceso';
import { flowCookie, googleConfig, googleCookieOptions, startGoogle } from '../../google-pilot';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export function GET(req:NextRequest){
  const config=googleConfig(req), reto=getRetoSecret();
  if(!config||!reto)return new Response(null,{status:404});
  const lang=req.nextUrl.searchParams.get('lang')==='en'?'en':'es';
  if(!hasRetoAccess(req.cookies.get(retoCookie)?.value))return NextResponse.redirect(new URL(retoPath+'/registro?lang='+lang,req.nextUrl));
  const {flow,cookie,challenge}=startGoogle(reto.key,lang);
  const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search=new URLSearchParams({client_id:config.clientId, redirect_uri:config.redirectUri, response_type:'code', scope:'openid email', state:flow.state, nonce:flow.nonce, code_challenge:challenge, code_challenge_method:'S256', prompt:'select_account'}).toString();
  const res=NextResponse.redirect(url,{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
  res.cookies.set(flowCookie,cookie,googleCookieOptions);
  return res;
}
