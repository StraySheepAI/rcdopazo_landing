import { get, put, list } from '@vercel/blob';
import { NextRequest, NextResponse } from 'next/server';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { readCampusRole } from '@/lib/campus-auth';
import { getRetoSecret, hasRetoAccess, retoCookie, retoPath } from '../../acceso';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const prefix='mpa-reto-2027/v1/';
const playerCookie='mpa_reto_player_v1';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const checkpoints=[3,6,9,12,15,18,21,24,27];
const duoDays=[6,18];
const opts={headers:{'Cache-Control':'private, no-store'}};
type Player={id:string; name:string; avatar:number; day:number; opened:number[]; black:number[]; reviewed?:number[]; integrated?:number[]; done:boolean; editedAt:number};
type Pair={from:string; to:string; day:number};
const json=(payload:unknown,status=200)=>NextResponse.json(payload,{...opts,status});
const signature=(id:string,key:Buffer)=>createHmac('sha256',key).update('lado-jugador-v1.'+id).digest('hex');
function recoveryCode(id:string,key:Buffer) {
  const proof=createHmac('sha256',key).update('lado-recuperar-v1.'+id).digest().subarray(0,16);
  return Buffer.concat([Buffer.from(id.replace(/-/g,''),'hex'),proof]).toString('base64url');
}
function recoverId(value:unknown,key:Buffer) {
  if(typeof value!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(value.trim()))return null;
  const supplied=value.trim(), raw=Buffer.from(supplied,'base64url').subarray(0,16).toString('hex');
  const id=raw.replace(/^(........)(....)(....)(....)(............)$/,'$1-$2-$3-$4-$5');
  if(!uuid.test(id))return null;
  return timingSafeEqual(Buffer.from(supplied),Buffer.from(recoveryCode(id,key)))?id:null;
}
const avatars=['Atrevia','Stray','Parche','Dima','Olas','Tufito'];
function csvField(input:unknown) {
  const raw=String(input);
  const value=/^\s*[=+@-]/.test(raw)?"'"+raw:raw;
  return '"'+value.replaceAll('"','""')+'"';
}
async function rosterExport(request:NextRequest) {
  if(readCampusRole(request)!=='architect')return json({error:'admin'},403);
  if(!process.env.BLOB_READ_WRITE_TOKEN)return json({error:'storage'},503);
  try {
    const all=await scan<Player>('players/');
    const rows=[['Apodo','Ficha','Casilla actual','Cofres abiertos','Cofres en equipo','Terminó','Última actividad UTC','ID de ficha']];
    for(const p of all.sort((a,b)=>b.day-a.day||a.name.localeCompare(b.name,'es'))) {
      rows.push([p.name,avatars[p.avatar]??'',String(p.day),String(p.opened.length),String(p.black.length),p.done?'Sí':'No',new Date(p.editedAt).toISOString(),p.id.slice(0,8)]);
    }
    return new Response('\uFEFF'+rows.map(row=>row.map(csvField).join(',')).join('\r\n')+'\r\n',{headers:{...opts.headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="MPA-registro-jugadores.csv"','X-Content-Type-Options':'nosniff'}});
  }catch {return json({error:'storage'},503)}
}
function ownId(request:NextRequest,key:Buffer) {
  const [id,proof,...rest]=(request.cookies.get(playerCookie)?.value??'').split('.');
  if (rest.length || !uuid.test(id??'') || !/^[a-f0-9]{64}$/.test(proof??'')) return null;
  return timingSafeEqual(Buffer.from(proof),Buffer.from(signature(id,key)))?id:null;
}
async function read<T>(path:string):Promise<T|null> {
  try{const result=await get(prefix+path,{access:'private',useCache:false});if(!result||result.statusCode!==200||!result.stream)return null;return await new Response(result.stream).json() as T;}
  catch(e){if(e&&typeof e==='object'&&'statusCode' in e&&e.statusCode===404)return null;throw e;}
}
async function write(path:string,data:unknown) {
  await put(prefix+path,JSON.stringify(data),{access:'private',allowOverwrite:true,addRandomSuffix:false,contentType:'application/json',cacheControlMaxAge:60});
}
async function scan<T>(path:string,max=100) {
  const {blobs}=await list({prefix:prefix+path,limit:max});
  const result = await Promise.all(blobs.map(b=>read<T>(b.pathname.slice(prefix.length))));
  return result.filter(b=>b!==null) as T[];
}
const rosterPath=(id:string)=>'players/'+id+'.json';
const recordPath=(to:string,day:number,from:string)=>'in/'+to+'/'+day+'-'+from+'.json';
const outboundPath=(from:string,day:number,to:string)=>'out/'+from+'/'+day+'-'+to+'.json';
function gate(request:NextRequest) {
  const config=getRetoSecret();
  return config&&hasRetoAccess(request.cookies.get(retoCookie)?.value)?config:null;
}
function cookie(response:NextResponse,id:string,key:Buffer) {
  response.cookies.set(playerCookie,id+'.'+signature(id,key),{path:retoPath,httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:60*60*24*60});
  return response;
}
export async function GET(request:NextRequest) {
  if(request.nextUrl.searchParams.get('export')==='csv')return rosterExport(request);
  const config=gate(request);if(!config)return json({error:'access'},401);
  if(!process.env.BLOB_READ_WRITE_TOKEN)return json({error:'storage'},503);
  const id=ownId(request,config.key);
  if(!id)return json({me:null,others:[],pairs:[]});
  try{
    const [me,all,incoming,outgoing]=await Promise.all([read<Player>(rosterPath(id)),scan<Player>('players/'),scan<Pair>('in/'+id+'/'),scan<Pair>('out/'+id+'/')]);
    const others=all.filter(p=>p.id!==id).map(({id,name,avatar,day})=>({id,name,avatar,day}));
    const combine=new Map<string,{day:number;name:string;peer:string;mine:boolean;theirs:boolean}>();
    for(const row of [...incoming,...outgoing]){
      if(!row||!duoDays.includes(row.day)||(row.to!==id&&row.from!==id))continue;
      const peer=row.to===id?row.from:row.to, name=others.find(x=>x.id===peer)?.name;
      if(!name)continue;
      const k=row.day+':'+peer, current=combine.get(k)??{day:row.day,peer,name,mine:false,theirs:false};
      current.mine ||= row.from===id;
      current.theirs ||= row.to===id;
      combine.set(k,current);
    }
    return json({me,others,pairs:[...combine.values()]});
  }catch{return json({error:'storage'},503)}
}
export async function POST(request:NextRequest) {
  const config=gate(request);if(!config)return json({error:'access'},401);
  if(!process.env.BLOB_READ_WRITE_TOKEN)return json({error:'storage'},503);
  const origin=request.headers.get('origin');
  if(origin&&origin!==request.nextUrl.origin&&origin!=='https://www.rociodopazo.com'&&origin!=='https://rociodopazo.com')return json({error:'origin'},403);
  if(Number(request.headers.get('content-length')??0)>4096)return json({error:'size'},413);
  let payload;try{const raw=await request.text(); if(raw.length>4096)return json({error:'size'},413);payload=JSON.parse(raw)}catch{return json({error:'json'},400)}
  if(!payload||typeof payload!=='object')return json({error:'json'},400);
  let id=ownId(request,config.key);
  try {
    const prev=id?await read<Player>(rosterPath(id)):null;
    if(payload.kind==='community') {
      if(!id||!prev)return json({error:'profile'},403);
      const url=process.env.MPA_RETO_WHATSAPP_INVITE?.trim()??'';
      if(!/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{15,40}$/.test(url))return json({error:'not-configured'},404);
      return json({url});
    }
    if(payload.kind==='recovery-code') {
      if(!id||!prev)return json({error:'profile'},403);
      return json({code:recoveryCode(id,config.key)});
    }
    if(payload.kind==='restore') {
      const recovered=recoverId(payload.code,config.key);
      if(!recovered)return json({error:'code'},400);
      if(prev&&id!==recovered)return json({error:'occupied'},409);
      const saved=await read<Player>(rosterPath(recovered));
      if(!saved)return json({error:'code'},400);
      return cookie(json({me:saved}),recovered,config.key);
    }
    if(payload.kind==='player') {
      const name=typeof payload.name==='string'?payload.name.trim().replace(/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g,'').slice(0,20):'';
      const avatar=Number(payload.avatar);
      if(!name||!Number.isInteger(avatar)||avatar<0||avatar>5)return json({error:'profile'},400);
      if(!id)id=randomUUID();
      const claim=Number(payload.day);
      const day=prev?Math.max(prev.day,Math.min(prev.day+1,(Number.isInteger(claim)&&claim>=0&&claim<=27)?claim:prev.day)):0;
      const opened=Array.isArray(payload.opened)?payload.opened.filter((d:unknown)=>typeof d==='number'&&checkpoints.includes(d)&&d<=day):[];
      const done=day===27&&Boolean(prev?.done||payload.done===true);
      const eligible=(value:unknown,allowed:number[])=>Array.isArray(value)?value.filter((n:unknown):n is number=>typeof n==='number'&&allowed.includes(n)):[];
      const reviewed=[...new Set([...(prev?.reviewed??[]),...eligible(payload.reviewed,[0,1,2].filter(i=>i*9+3<=day))])];
      const integrated=[...new Set([...(prev?.integrated??[]),...eligible(payload.integrated,checkpoints.filter(d=>d<=day))])];
      const out:Player={id,name,avatar,day,opened:[...new Set([...(prev?.opened??[]),...opened])] as number[],black:prev?.black??[],reviewed,integrated,done,editedAt:Date.now()};
      await write(rosterPath(id),out);
      return cookie(json({me:out}),id,config.key);
    }
    if(!id||!prev)return json({error:'profile'},403);
    if(payload.kind==='key'||payload.kind==='black') {
      const d=Number(payload.day), peer=typeof payload.peer==='string'?payload.peer:'';
      if(!duoDays.includes(d)||!uuid.test(peer)||peer===id)return json({error:'pair'},400);
      const other=await read<Player>(rosterPath(peer));
      if(!other)return json({error:'pair'},404);
      const otherKey=await read<Pair>(recordPath(id,d,peer));
      if(payload.kind==='key'){
        if(prev.day<d&&!otherKey)return json({error:'not-ready'},409);
        const mark={from:id,to:peer,day:d};
        await Promise.all([write(recordPath(peer,d,id),mark),write(outboundPath(id,d,peer),mark)]);
        return json({mine:true,theirs:Boolean(otherKey)});
      }
      const mine=await read<Pair>(recordPath(peer,d,id));
      if(!mine||!otherKey||prev.day<d)return json({error:'missing-key'},409);
      const out={...prev,black:[...new Set([...prev.black,d])],editedAt:Date.now()};
      await write(rosterPath(id),out);
      return json({me:out});
    }
    return json({error:'action'},400);
  }catch{return json({error:'storage'},503)}
}
