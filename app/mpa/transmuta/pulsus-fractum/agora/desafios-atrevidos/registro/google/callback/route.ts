import { get } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';
import { getRetoSecret, hasRetoAccess, playerCookie, playerSignature, playerUuid, retoCookie, retoPath } from '../../../acceso';
import { flowCookie, googleConfig, googleCookieOptions, identityCookie, isGooglePreview, requiresGoogleRegistration, pilotPrefix, readGoogleFlow, sealGoogleIdentity, verifiedGoogleKey } from '../../../google-pilot';
import { saveRegistrationToDrive } from '../../../google-drive-roster';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(req:NextRequest){
  const config=googleConfig(req), reto=getRetoSecret();
  if(!config||!reto)return new Response(null,{status:404});
  const flow=readGoogleFlow(reto.key,req.cookies.get(flowCookie)?.value), lang=flow?.lang??'es';
  const go=(pathname:string, code?:'error'|'inactive'|'drive')=>{
    const url=new URL(retoPath+pathname,req.nextUrl);
    url.searchParams.set('lang',lang);
    if(code)url.searchParams.set('google',code);
    const r=NextResponse.redirect(url,{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
    for(const name of [flowCookie,identityCookie])r.cookies.set(name,'',{...googleCookieOptions,maxAge:0});
    return r;
  };
  if(!hasRetoAccess(req.cookies.get(retoCookie)?.value))return go('/registro');
  const code=req.nextUrl.searchParams.get('code');
  if(!flow||req.nextUrl.searchParams.get('state')!==flow.state||!code||code.length>2048||req.nextUrl.searchParams.has('error'))return go('/registro','error');
  try {
    if(!process.env.BLOB_READ_WRITE_TOKEN)return go('/registro','error');
    const identity=await verifiedGoogleKey(code,flow,config,reto.key);
    if(!identity)return go('/registro','error');
    const blob=await get((isGooglePreview()?pilotPrefix:'mpa-reto-2027/v1/')+'registry.json',{access:'private',useCache:false});
    if(blob&&blob.statusCode!==200)return go('/registro','error');
    const raw=blob?.statusCode===200&&blob.stream?await new Response(blob.stream).json():null;
    const player=(raw as {players?:{googleKey?:string;id:string;inactive?:boolean;name:string;googleRow?:number;registeredAt?:number}[]}|null)?.players?.find(p=>p.googleKey===identity.googleKey);
    if(player){
      if(player.inactive||!playerUuid.test(player.id))return go('/registro','inactive');
      try{await saveRegistrationToDrive(player,identity.email);}catch{if(requiresGoogleRegistration())return go('/registro','drive');console.error('reto: drive row not saved');}
      const r=go('/jugar/');
      r.cookies.set(playerCookie,player.id+'.'+playerSignature(player.id,reto.key),{...googleCookieOptions,maxAge:60*60*24*60});
      return r;
    }
    const r=go('/registro');
    r.cookies.set(identityCookie,sealGoogleIdentity(reto.key,identity),googleCookieOptions);
    return r;
  }catch{return go('/registro','error');}
}
