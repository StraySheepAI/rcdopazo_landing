import { createPrivateKey, createSign } from 'node:crypto';

type Row={id:string;name:string;googleRow?:number;registeredAt?:number};
let cache:{token:string;until:number;principal:string}|undefined;

function driveConfig(){
  const id=process.env.MPA_GOOGLE_SHEET_ID?.trim();
  const json=process.env.MPA_GOOGLE_SHEETS_CREDENTIALS_JSON?.trim();
  let client=process.env.MPA_GOOGLE_SHEETS_CLIENT_EMAIL?.trim();
  let key=process.env.MPA_GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g,'\n').trim();
  if(json){
    try{
      const value=JSON.parse(json);
      if(value?.type!=='service_account'||typeof value.client_email!=='string'||typeof value.private_key!=='string')return null;
      client=value.client_email.trim();
      key=value.private_key.replace(/\\n/g,'\n').trim();
    }catch{return null;}
  }
  if(!id||!/^[-\w]{20,100}$/.test(id)||!client?.endsWith('.gserviceaccount.com')||!key?.includes('BEGIN PRIVATE KEY'))return null;
  try{if(createPrivateKey(key).asymmetricKeyType!=='rsa')return null;}catch{return null;}
  return {id,client,key,tab:process.env.VERCEL_ENV==='preview'?'Pruebas':'Registro'};
}
export const driveReady=()=>Boolean(driveConfig());
async function sheetToken(c:NonNullable<ReturnType<typeof driveConfig>>){
  if(cache?.principal===c.client&&cache.until>Date.now()+60_000)return cache.token;
  const iat=Math.floor(Date.now()/1000);
  const enc=(v:unknown)=>Buffer.from(JSON.stringify(v)).toString('base64url');
  const data=enc({alg:'RS256',typ:'JWT'})+'.'+enc({iss:c.client,scope:'https://www.googleapis.com/auth/spreadsheets',aud:'https://oauth2.googleapis.com/token',iat,exp:iat+3600});
  const assertion=data+'.'+createSign('RSA-SHA256').update(data).sign(c.key,'base64url');
  const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),cache:'no-store',signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw new Error('drive-token');
  const v=await r.json();
  if(typeof v.access_token!=='string'||!Number.isFinite(v.expires_in))throw new Error('drive-token');
  cache={token:v.access_token,until:Date.now()+v.expires_in*1000,principal:c.client};return cache.token;
}
export async function saveRegistrationToDrive(p:Row,email:string){
  const c=driveConfig();
  const row=p.googleRow;
  if(!c||typeof row!=='number'||!Number.isInteger(row)||row<2||row>1000||!p.registeredAt)throw new Error('drive-config');
  const token=await sheetToken(c);
  const target=c.tab+'!A'+row+':D'+row;
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+c.id+'/values/'+encodeURIComponent(target)+'?valueInputOption=RAW';
  const r=await fetch(url,{method:'PUT',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({range:target,majorDimension:'ROWS',values:[[p.id,new Date(p.registeredAt).toISOString(),p.name,email]]}),cache:'no-store',signal:AbortSignal.timeout(7000)});
  if(!r.ok){if(r.status===401)cache=undefined;throw new Error('drive-row');}
  const result=await r.json();
  if(result.updatedRows!==1||result.updatedCells!==4)throw new Error('drive-write');
}
