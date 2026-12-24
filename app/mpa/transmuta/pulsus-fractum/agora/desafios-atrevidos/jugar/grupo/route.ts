import { listKeys, readJSON, StoreConflict, storeReady, writeJSON } from '../../reto-store';
import { NextRequest, NextResponse } from 'next/server';
import { createHmac, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { readCampusRole } from '@/lib/campus-auth';
import { getRetoSecret, hasRetoAccess, retoCookie, retoPath, playerCookie, playerUuid as uuid, readPlayerId, playerSignature } from '../../acceso';
import { googleIdentity, identityCookie, googleCookieOptions, isGooglePreview, pilotPrefix, requiresGoogleRegistration, validEmail } from '../../google-pilot';
import { driveReady, saveRegistrationToDrive } from '../../google-drive-roster';
import { correoRegistrado } from '../../registro-correo';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const prefix=isGooglePreview()?pilotPrefix:'mpa-reto-2027/v1/';
const checkpoints=[3,6,9,12,15,18,21,24,27];
const duoDays=[6,18];
const dieFaces=['custos','reconfigurador','arquitecto','stray','egosum','mpa'] as const;
const houses=['custos','reconfigurador','arquitecto'] as const;
type DieFace=typeof dieFaces[number];
type DieHouse=typeof houses[number];
type DieOutcome='tried'|'skipped';
type DieResult={day:number;face:DieFace;status:'pending'|DieOutcome;house?:DieHouse;medal:boolean};
type DieAction='die-roll'|'die-house'|'die-resolve';
const opts={headers:{'Cache-Control':'private, no-store'}};
type Player={id:string; advancedOn?:string; googleKey?:string; googleRow?:number; registeredAt?:number; name:string; avatar:number; day:number; opened:number[]; black:number[]; reviewed?:number[]; integrated?:number[]; done:boolean; editedAt:number; dice?:Record<number,DieResult>; inactive?:boolean; priorIdentity?:{name:string;avatar:number}};
type Pair={from:string; to:string; day:number};
const json=(payload:unknown,status=200)=>NextResponse.json(payload,{...opts,status});
const argentinaDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires'}).format(new Date());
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
const ledgerKey='registry.json', initialCapacity=11, maxCapacity=100;
type SeatRequest={id:string;name:string;requestedAt:number};
type Registry={capacity:number;players:Player[];requests:SeatRequest[]};
type Versioned={value:Registry;etag:string|null};
const cleanName=(v:unknown)=>typeof v==='string'?v.replace(/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g,'').trim().slice(0,20):'';
const readAvatar=(v:unknown)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=5?v:null;
const occupied=(r:Registry)=>r.players.filter(p=>!p.inactive).length;
const folded=(v:string)=>v.toLocaleLowerCase('es');
class RegistryError extends Error{
  constructor(readonly code:string,readonly status:number,readonly details:object={}){super(code)}
}
const failure=(e:unknown)=>{if(e instanceof RegistryError)return json({error:e.code,...e.details},e.status);console.error('reto: storage failure',e instanceof Error?e.name+': '+e.message:String(e));return json({error:'storage'},503);};
const showPlayer=(p:Player)=>{const {inactive,priorIdentity,googleKey,googleRow,registeredAt,...data}=p;void inactive;void priorIdentity;void googleKey;void googleRow;void registeredAt;return data};
const adminView=(r:Registry)=>({capacity:r.capacity,active:occupied(r),maxCapacity,requests:r.requests,players:r.players.map(({id,name,avatar,day,inactive,done})=>({id,name,avatar,day,inactive:Boolean(inactive),done}))});
async function registry():Promise<Versioned>{
  const existing=await readJSON<Registry>(prefix+ledgerKey);
  if(existing)return existing;
  // Copy the original saves only when first creating the ledger.
  return {value:{capacity:initialCapacity,players:await scan<Player>('players/',1000),requests:[]},etag:null};
}
async function transact<T>(change:(r:Registry)=>T):Promise<T>{
  for(let attempt=0;attempt<22;attempt++){
    const {value,etag}=await registry(), output=change(value);
    try{
      await writeJSON(prefix+ledgerKey,value,etag);
      return output;
    }catch(e){
      if(!(e instanceof StoreConflict))throw e;
      await new Promise(resolve=>setTimeout(resolve,8+Math.random()*25+attempt*3));
    }
  }
  throw new RegistryError('busy',503);
}
function requireActive(p:Player|undefined){
  if(!p)throw new RegistryError('profile',403);
  if(p.inactive)throw new RegistryError('inactive',403);
  return p;
}

async function dieAction(player:Player, action:DieAction, payload:{day?:unknown;house?:unknown;outcome?:unknown}){
  const day=payload.day;
  if(typeof day!=='number'||!checkpoints.includes(day))throw new RegistryError('die-checkpoint',400);
  const house=houses.find(value=>value===payload.house);
  const outcome:DieOutcome|null=payload.outcome==='tried'||payload.outcome==='skipped'?payload.outcome:null;
  if(action==='die-house'&&!house)throw new RegistryError('die-choice',400);
  if(action==='die-resolve'&&!outcome)throw new RegistryError('die-outcome',400);
  const current=player.dice?.[day];
  const response=(p:Player,die:DieResult)=>({die,me:showPlayer(p)});
  // Read-only answer for repeated requests from a reloaded page or another device.
  if(current&&(action==='die-roll'||(action==='die-house'&&current.house===house)||(action==='die-resolve'&&current.status===outcome)))return response(player,current);
  let face:DieFace|undefined;
  return transact(r=>{
    const p=requireActive(r.players.find(record=>record.id===player.id));
    const prior=p.dice?.[day];
    let next:DieResult;
    if(action==='die-roll'){
      if(prior)return response(p,prior);
      if(p.day!==day||p.done)throw new RegistryError('die-not-ready',409);
      // Retain the random result on retries of this request after a compare-and-swap conflict.
      face??=dieFaces[randomInt(dieFaces.length)];
      next={day,face,status:'pending',medal:false};
    }else{
      if(!prior)throw new RegistryError('die-missing',409);
      if(action==='die-house'){
        if(prior.face!=='mpa'||!house)throw new RegistryError('die-choice',400);
        if(prior.house===house)return response(p,prior);
        if(prior.status!=='pending'||prior.house)throw new RegistryError('die-closed',409);
        next={...prior,house};
      }else{
        if(!outcome)throw new RegistryError('die-outcome',400);
        if(prior.status===outcome)return response(p,prior);
        if(prior.status!=='pending')throw new RegistryError('die-closed',409);
        if(outcome==='tried'&&prior.face==='mpa'&&!prior.house)throw new RegistryError('die-house-required',409);
        next={...prior,status:outcome,medal:outcome==='tried'};
      }
    }
    p.dice={...p.dice,[day]:next};
    p.editedAt=Date.now();
    return response(p,next);
  });
}

const avatars=['Atrevia','Stray','Parche','Dima','Olas','Tufito'];
function csvField(input:unknown) {
  const raw=String(input);
  const value=/^\s*[=+@-]/.test(raw)?"'"+raw:raw;
  return '"'+value.replaceAll('"','""')+'"';
}
async function rosterExport(request:NextRequest) {
  if(readCampusRole(request)!=='architect')return json({error:'admin'},403);
  if(!storeReady())return json({error:'storage'},503);
  try {
    const {value:{players:all}}=await registry();
    const rows=[['Apodo','Ficha','Casilla actual','Cofres abiertos','Cofres en equipo','Terminó','Última actividad UTC','ID de ficha','Estado']];
    for(const p of all.sort((a,b)=>b.day-a.day||a.name.localeCompare(b.name,'es'))) {
      rows.push([p.name,avatars[p.avatar]??'',String(p.day),String(p.opened.length),String(p.black.length),p.done?'Sí':'No',new Date(p.editedAt).toISOString(),p.id.slice(0,8),p.inactive?'Pausada':'Activa']);
    }
    return new Response('\uFEFF'+rows.map(row=>row.map(csvField).join(',')).join('\r\n')+'\r\n',{headers:{...opts.headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="MPA-registro-jugadores.csv"','X-Content-Type-Options':'nosniff'}});
  }catch {return json({error:'storage'},503)}
}
// Solo para la Arquitecta: los mails de quienes se registraron para jugar (para sumarlos al grupo).
async function emailExport(request:NextRequest) {
  if(readCampusRole(request)!=='architect')return json({error:'admin'},403);
  if(!storeReady())return json({error:'storage'},503);
  try {
    const {value:{players:all}}=await registry();
    const keys=await listKeys(prefix+'correos/',1000);
    const items=(await Promise.all(keys.map(k=>read<{id:string;name:string;email:string;via:string;registeredAt:number}>(k.slice(prefix.length))))).filter(x=>x!==null) as {id:string;name:string;email:string;via:string;registeredAt:number}[];
    const rows=[['Apodo','Mail','Cómo se registró','Fecha de registro UTC','Estado','ID de ficha']];
    for(const c of items.sort((a,b)=>a.registeredAt-b.registeredAt)){
      const p=all.find(x=>x.id===c.id);
      rows.push([p?.name??c.name,c.email,c.via==='google'?'Google':'Mail escrito',new Date(c.registeredAt).toISOString(),!p?'Borrada':p.inactive?'Pausada':'Activa',c.id.slice(0,8)]);
    }
    return new Response('\uFEFF'+rows.map(row=>row.map(csvField).join(',')).join('\r\n')+'\r\n',{headers:{...opts.headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="MPA-mails-jugadores.csv"','X-Content-Type-Options':'nosniff'}});
  }catch(e){console.error('reto: email export failed',e instanceof Error?e.message:String(e));return json({error:'storage'},503)}
}
async function read<T>(path:string):Promise<T|null> {
  return (await readJSON<T>(prefix+path))?.value??null;
}
async function write(path:string,data:unknown) {
  await writeJSON(prefix+path,data);
}
async function scan<T>(path:string,max=100) {
  const keys=await listKeys(prefix+path,max);
  const result = await Promise.all(keys.map(k=>read<T>(k.slice(prefix.length))));
  return result.filter(b=>b!==null) as T[];
}
const recordPath=(to:string,day:number,from:string)=>'in/'+to+'/'+day+'-'+from+'.json';
const outboundPath=(from:string,day:number,to:string)=>'out/'+from+'/'+day+'-'+to+'.json';
function gate(request:NextRequest) {
  const config=getRetoSecret();
  return config&&hasRetoAccess(request.cookies.get(retoCookie)?.value)?config:null;
}
function cookie(response:NextResponse,id:string,key:Buffer) {
  response.cookies.set(playerCookie,id+'.'+playerSignature(id,key),{path:retoPath,httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:60*60*24*60});
  return response;
}
export async function GET(request:NextRequest) {
  const query=request.nextUrl.searchParams;
  if(query.get('export')==='csv')return rosterExport(request);
  if(query.get('export')==='correos')return emailExport(request);
  if(query.get('admin')==='1'){
    if(readCampusRole(request)!=='architect')return json({error:'admin'},403);
    if(!storeReady())return json({error:'storage'},503);
    try{return json(adminView((await registry()).value));}catch(e){return failure(e)}
  }
  if(query.get('resumen')==='1'){
    // Cartelera intentionally exposes an aggregate only; all player records stay behind the existing gate.
    if(!storeReady())return json({error:'storage'},503);
    try {
      const {value}=await registry();
      return NextResponse.json({active:occupied(value)},{headers:{'Cache-Control':'public, max-age=0, s-maxage=45, stale-while-revalidate=30','X-Content-Type-Options':'nosniff'}});
    }catch{return json({error:'storage'},503)}
  }
  const config=gate(request);if(!config)return json({error:'access'},401);
  if(!storeReady())return json({error:'storage'},503);
  const id=readPlayerId(request.cookies.get(playerCookie)?.value,config.key);
  if(!id)return json({me:null,others:[],pairs:[]});
  try{
    if(!await correoRegistrado(id))return json({error:'email-registration-required'},403);
    const [{value},incoming,outgoing]=await Promise.all([registry(),scan<Pair>('in/'+id+'/'),scan<Pair>('out/'+id+'/')]);
    const me=value.players.find(p=>p.id===id);
    if(me?.inactive)return json({error:'inactive'},403);
    const others=value.players.filter(p=>!p.inactive&&p.id!==id).map(({id,name,avatar,day})=>({id,name,avatar,day}));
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
    return json({me:me?showPlayer(me):null,others,pairs:[...combine.values()]});
  }catch{return json({error:'storage'},503)}
}
export async function POST(request:NextRequest) {
  const isAdmin=request.nextUrl.searchParams.get('admin')==='1';
  if(isAdmin&&readCampusRole(request)!=='architect')return json({error:'admin'},403);
  const config=isAdmin?null:gate(request);
  if(!isAdmin&&!config)return json({error:'access'},401);
  if(!storeReady())return json({error:'storage'},503);
  const origin=request.headers.get('origin');
  if(origin&&origin!==request.nextUrl.origin&&origin!=='https://www.rociodopazo.com'&&origin!=='https://rociodopazo.com')return json({error:'origin'},403);
  if(Number(request.headers.get('content-length')??0)>4096)return json({error:'size'},413);
  let payload;try{const raw=await request.text(); if(raw.length>4096)return json({error:'size'},413);payload=JSON.parse(raw)}catch{return json({error:'json'},400)}
  if(!payload||typeof payload!=='object')return json({error:'json'},400);
  try{
    if(isAdmin){
      const action=payload.kind;
      if(!['add-seats','edit-player','set-active','dismiss-request','delete-player'].includes(action))return json({error:'action'},400);
      // Solo la Arquitecta: borrar una ficha. Sale del tablero de todos, y queda una copia en 'borradas/' como registro.
      if(action==='delete-player'){
        if(typeof payload.id!=='string'||!uuid.test(payload.id))return json({error:'profile'},400);
        let removed:Player|null=null;
        const view=await transact(r=>{
          const p=r.players.find(x=>x.id===payload.id);
          if(!p)throw new RegistryError('profile',404);
          removed=p;r.players=r.players.filter(x=>x.id!==payload.id);
          return adminView(r);
        });
        const gone=removed as Player|null;
        if(gone){try{await writeJSON(prefix+'borradas/'+gone.id+'-'+Date.now()+'.json',{...gone,deletedAt:new Date().toISOString()})}catch(e){console.error('reto: deleted copy failed',e instanceof Error?e.message:String(e))}}
        return json(view);
      }
      return json(await transact(r=>{
        if(action==='add-seats'){
          const add=payload.count;
          if(typeof add!=='number'||!Number.isInteger(add)||add<1||r.capacity+add>maxCapacity)throw new RegistryError('invalid-seats',400);
          r.capacity+=add;
        }else if(action==='dismiss-request'){
          if(typeof payload.id!=='string'||!uuid.test(payload.id))throw new RegistryError('request',400);
          r.requests=r.requests.filter(x=>x.id!==payload.id);
        }else{
          const p=r.players.find(p=>p.id===payload.id);
          if(!p)throw new RegistryError('profile',404);
          if(action==='edit-player'){
            const name=cleanName(payload.name),avatar=readAvatar(payload.avatar);
            if(!name||avatar===null)throw new RegistryError('profile',400);
            if(p.name!==name||p.avatar!==avatar){
              p.priorIdentity={name:p.name,avatar:p.avatar};
              p.name=name;p.avatar=avatar;p.editedAt=Date.now();
            }
            // Solo la Arquitecta: mover la casilla (por ejemplo, para quien ya venía haciendo el reto).
            const moveTo=payload.day;
            if(moveTo!==undefined){
              if(typeof moveTo!=='number'||!Number.isInteger(moveTo)||moveTo<0||moveTo>27)throw new RegistryError('day',400);
              if(p.day!==moveTo){p.day=moveTo;if(moveTo<27)p.done=false;p.editedAt=Date.now();}
            }
          }else{
            if(typeof payload.active!=='boolean')throw new RegistryError('profile',400);
            if(payload.active&&p.inactive&&occupied(r)>=r.capacity)throw new RegistryError('capacity',409,{capacity:r.capacity});
            p.inactive=!payload.active;
          }
        }
        return adminView(r);
      }));
    }
    if(!config)return json({error:'access'},401);
    const id=readPlayerId(request.cookies.get(playerCookie)?.value,config.key);
    if(payload.kind==='request-seat'){
      const name=cleanName(payload.name);
      if(!name)return json({error:'profile'},400);
      await transact(r=>{
        if(r.players.some(p=>p.id===id&&!p.inactive))return;
        if(occupied(r)<r.capacity)throw new RegistryError('seat-available',409);
        if(r.requests.some(x=>folded(x.name)===folded(name)))return;
        if(r.requests.length>=100)throw new RegistryError('request-limit',429);
        r.requests.push({id:randomUUID(),name,requestedAt:Date.now()});
      });
      return json({requested:true});
    }
    if(payload.kind==='complete-email'){
      if(!id)return json({error:'profile'},403);
      const prior=await correoRegistrado(id);
      if(prior){const current=requireActive((await registry()).value.players.find(p=>p.id===id));return json({me:showPlayer(current)});}
      const verified=googleIdentity(request,config.key);
      if(requiresGoogleRegistration()&&!verified)return json({error:'google-required'},401);
      const email=(verified?.email??String(payload.email??'')).trim().toLowerCase();
      if(!validEmail(email))return json({error:'email'},400);
      const player=await transact(r=>{
        const p=requireActive(r.players.find(x=>x.id===id));
        if(verified&&r.players.some(x=>x.id!==id&&x.googleKey===verified.googleKey))throw new RegistryError('occupied',409);
        if(verified)p.googleKey=verified.googleKey;
        if(!p.googleRow)p.googleRow=1+Math.max(1,...r.players.map(x=>x.googleRow??1));
        p.registeredAt=p.registeredAt??Date.now();return p;
      });
      if(driveReady()) {try{await saveRegistrationToDrive(player,email);}catch{return json({error:'drive-registration'},503);}}
      await write('correos/'+id+'.json',{id,name:player.name,email,via:verified?'google':'mail',registeredAt:player.registeredAt});
      const response=json({me:showPlayer(player)});
      if(verified)response.cookies.set(identityCookie,'',{...googleCookieOptions,maxAge:0});
      return response;
    }
    if(payload.kind==='player'){
      if(id&&!await correoRegistrado(id))return json({error:'email-registration-required'},403);
      const name=cleanName(payload.name),avatar=readAvatar(payload.avatar);
      if(!name||avatar===null)return json({error:'profile'},400);
      const verified=id?null:googleIdentity(request,config.key);
      // Sin Google: quien se inscribe por primera vez deja su mail escrito.
      if(!id&&requiresGoogleRegistration()&&!verified)return json({error:'google-required'},401);
      const typed=!id&&!verified&&!requiresGoogleRegistration()?String(payload.email??'').trim().toLowerCase():null;
      if(typed!==null&&!validEmail(typed))return json({error:'email'},400);
      const email=verified?.email??typed;
      const playerId=id??randomUUID();
      const next=await transact(r=>{
        if(verified){
          const linked=r.players.find(p=>p.googleKey===verified.googleKey);
          if(linked)return requireActive(linked);
        }
        const prev=r.players.find(p=>p.id===playerId);
        if(!prev&&requiresGoogleRegistration()&&!verified)throw new RegistryError('google-required',401);
        if(prev?.inactive)throw new RegistryError('inactive',403);
        if(!prev&&occupied(r)>=r.capacity)throw new RegistryError('capacity',409,{capacity:r.capacity});
      const claim=Number(payload.day);
      // Una casilla por día (día de Argentina). Salir de la largada no cuenta. Quien ya avanzó hoy, queda donde está.
      const today=argentinaDay();
      const asked=prev?Math.max(prev.day,Math.min(prev.day+1,(Number.isInteger(claim)&&claim>=0&&claim<=27)?claim:prev.day)):0;
      const blockedToday=Boolean(prev&&asked>prev.day&&prev.day>0&&prev.advancedOn===today);
      const day=blockedToday&&prev?prev.day:asked;
      const advancedOn=prev&&day>prev.day&&prev.day>0?today:prev?.advancedOn;
      const opened=Array.isArray(payload.opened)?payload.opened.filter((d:unknown)=>typeof d==='number'&&checkpoints.includes(d)&&d<=day):[];
      const done=day===27&&Boolean(prev?.done||payload.done===true);
      const eligible=(value:unknown,allowed:number[])=>Array.isArray(value)?value.filter((n:unknown):n is number=>typeof n==='number'&&allowed.includes(n)):[];
      const reviewed=[...new Set([...(prev?.reviewed??[]),...eligible(payload.reviewed,[0,1,2].filter(i=>i*9+3<=day))])];
      const integrated=[...new Set([...(prev?.integrated??[]),...eligible(payload.integrated,checkpoints.filter(d=>d<=day))])];
      const prior=prev?.priorIdentity;
        const oldIdentity=Boolean(prior&&prior.name===name&&prior.avatar===avatar);
        const keepPrior=oldIdentity||Boolean(prior&&prev?.name===name&&prev.avatar===avatar);
        const savedIdentity=prev&&(prev.googleKey||prev.googleRow)?{...(prev.googleKey?{googleKey:prev.googleKey}:{}),...(prev.googleRow?{googleRow:prev.googleRow,registeredAt:prev.registeredAt}:{})}:verified?{googleKey:verified.googleKey,googleRow:1+Math.max(1,...r.players.map(p=>p.googleRow??1)),registeredAt:Date.now()}:typed&&!prev?{googleRow:1+Math.max(1,...r.players.map(p=>p.googleRow??1)),registeredAt:Date.now()}:{};
        const out:Player={id:playerId,...(advancedOn?{advancedOn}:{}),...savedIdentity,name:oldIdentity&&prev?prev.name:name,avatar:oldIdentity&&prev?prev.avatar:avatar,day,opened:[...new Set([...(prev?.opened??[]),...opened])] as number[],black:prev?.black??[],reviewed,integrated,done,editedAt:Date.now(),...(prev?.dice?{dice:prev.dice}:{}),...(keepPrior&&prior?{priorIdentity:prior}:{})};

        if(prev)r.players[r.players.indexOf(prev)]=out;else r.players.push(out);
        if(!prev)r.requests=r.requests.filter(x=>folded(x.name)!==folded(name));
        return out;
      });
      // Issue the saved player cookie even on a temporary registration failure,
      // so retry can complete the SAME token. The game still refuses it until mail is durable.
      if(email){
        if(driveReady()&&next.googleRow){try{await saveRegistrationToDrive(next,email);}catch{return cookie(json({error:'drive-registration'},503),next.id,config.key);}}
        try{await write('correos/'+next.id+'.json',{id:next.id,name:next.name,email,via:verified?'google':'mail',registeredAt:next.registeredAt??Date.now()});}
        catch{return cookie(json({error:'storage'},503),next.id,config.key);}
      }
      const response=cookie(json({me:showPlayer(next)}),next.id,config.key);
      if(verified)response.cookies.set(identityCookie,'',{...googleCookieOptions,maxAge:0});
      return response;
    }
    const {value}=await registry(),prev=value.players.find(p=>p.id===id);
    if(payload.kind==='restore'){
      const recovered=recoverId(payload.code,config.key);
      if(!recovered)return json({error:'code'},400);
      if(prev&&id!==recovered)return json({error:'occupied'},409);
      const saved=value.players.find(p=>p.id===recovered);
      if(!saved)return json({error:'code'},400);
      if(saved.inactive)return json({error:'inactive'},403);
      return cookie(json({me:showPlayer(saved)}),recovered,config.key);
    }
    if(!id)return json({error:'profile'},403);
    if(!await correoRegistrado(id))return json({error:'email-registration-required'},403);
    const player=requireActive(prev);
    if(payload.kind==='die-roll'||payload.kind==='die-house'||payload.kind==='die-resolve'){
      return json(await dieAction(player,payload.kind,payload));
    }
    if(payload.kind==='community'){
      const url=process.env.MPA_RETO_WHATSAPP_INVITE?.trim()??'';
      if(!/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]{15,40}$/.test(url))return json({error:'not-configured'},404);
      return json({url});
    }
    if(payload.kind==='recovery-code')return json({code:recoveryCode(id,config.key)});
    if(payload.kind==='key'||payload.kind==='black'){
      const d=Number(payload.day),peer=typeof payload.peer==='string'?payload.peer:'';
      if(!duoDays.includes(d)||!uuid.test(peer)||peer===id)return json({error:'pair'},400);
      if(!value.players.some(p=>p.id===peer&&!p.inactive))return json({error:'pair'},404);
      const otherKey=await read<Pair>(recordPath(id,d,peer));
      if(payload.kind==='key'){
        if(player.day<d&&!otherKey)return json({error:'not-ready'},409);
        const mark={from:id,to:peer,day:d};
        await Promise.all([write(recordPath(peer,d,id),mark),write(outboundPath(id,d,peer),mark)]);
        return json({mine:true,theirs:Boolean(otherKey)});
      }
      const mine=await read<Pair>(recordPath(peer,d,id));
      if(!mine||!otherKey||player.day<d)return json({error:'missing-key'},409);
      const updated=await transact(r=>{
        const p=requireActive(r.players.find(x=>x.id===id));
        if(!r.players.some(x=>x.id===peer&&!x.inactive))throw new RegistryError('pair',404);
        p.black=[...new Set([...p.black,d])];p.editedAt=Date.now();return showPlayer(p);
      });
      return json({me:updated});
    }
    return json({error:'action'},400);
  }catch(e){return failure(e)}
}
