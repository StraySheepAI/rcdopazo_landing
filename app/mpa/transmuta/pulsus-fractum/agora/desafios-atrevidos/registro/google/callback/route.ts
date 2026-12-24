import { readJSON, storeReady, writeJSON } from '../../../reto-store';
import { NextRequest, NextResponse } from 'next/server';
import { getRetoSecret, hasRetoAccess, playerCookie, playerSignature, playerUuid, retoCookie, retoPath } from '../../../acceso';
import { flowCookie, googleConfig, googleCookieOptions, identityCookie, isGooglePreview, pilotPrefix, readGoogleFlow, sealGoogleIdentity, verifiedGoogleKey } from '../../../google-pilot';
import { driveReady, saveRegistrationToDrive } from '../../../google-drive-roster';
import { correoRegistrado, registroPrefix } from '../../../registro-correo';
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
  if(!hasRetoAccess(req.cookies.get(retoCookie)?.value)){console.error('reto google: no passcode cookie at return');return go('/registro');}
  const code=req.nextUrl.searchParams.get('code');
  if(!flow||req.nextUrl.searchParams.get('state')!==flow.state||!code||code.length>2048||req.nextUrl.searchParams.has('error')){console.error('reto google: return rejected',!flow?'no-flow':req.nextUrl.searchParams.get('state')!==flow.state?'state':!code?'no-code':'google-error:'+(req.nextUrl.searchParams.get('error')??''));return go('/registro','error');}
  try {
    if(!storeReady())return go('/registro','error');
    const identity=await verifiedGoogleKey(code,flow,config,reto.key);
    if(!identity)return go('/registro','error');
    const raw=(await readJSON((isGooglePreview()?pilotPrefix:'mpa-reto-2027/v1/')+'registry.json'))?.value??null;
    const player=(raw as {players?:{googleKey?:string;id:string;inactive?:boolean;name:string;googleRow?:number;registeredAt?:number}[]}|null)?.players?.find(p=>p.googleKey===identity.googleKey);
    if(player){
      if(player.inactive||!playerUuid.test(player.id))return go('/registro','inactive');
      if(driveReady()&&player.googleRow){try{await saveRegistrationToDrive(player,identity.email);}catch{return go('/registro','drive');}}
      if(!await correoRegistrado(player.id))await writeJSON(registroPrefix()+'correos/'+player.id+'.json',{id:player.id,name:player.name,email:identity.email,via:'google',registeredAt:player.registeredAt??Date.now()});
      const r=go('/jugar/');
      r.cookies.set(playerCookie,player.id+'.'+playerSignature(player.id,reto.key),{...googleCookieOptions,maxAge:60*60*24*60});
      return r;
    }
    const r=go('/registro');
    r.cookies.set(identityCookie,sealGoogleIdentity(reto.key,identity),googleCookieOptions);
    return r;
  }catch(e){console.error('reto google: callback failed',e instanceof Error?e.message:String(e));return go('/registro','error');}
}
