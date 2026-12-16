import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getRetoSecret, hasRetoAccess, playerCookie, readPlayerId, retoCookie, retoPath } from '../acceso';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const avatars = [['Atrevia','atrevia'],['Stray','stray'],['Parche','bola'],['Dima','dima'],['Olas','olas'],['Tufito','tufito']];
const baseHeaders = {
  'Cache-Control':'private, no-store',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow',
  'Referrer-Policy':'same-origin',
};

const styles = `
*{box-sizing:border-box}
:root{color-scheme:dark;--gold:#e6ca92;--ivory:#f6e8db;--quiet:#d6c3db;--border:#916e9a}
body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#4b2d54 0%,#25162e 55%,#15101d 100%);color:var(--ivory);font:16px/1.42 system-ui,sans-serif}
main{max-width:37rem;margin:auto;padding:1.1rem clamp(.85rem,3vw,2rem) 2.4rem}
nav{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:1rem}
nav a{display:inline-flex;min-height:44px;align-items:center;color:var(--gold);text-underline-offset:.22em}
header{border-bottom:1px solid #a37c9b70;margin:0 0 .85rem;padding:0 0 .82rem}
.eyebrow{font-size:.76rem;letter-spacing:.14em;font-weight:800;color:var(--gold)}
h1{font:600 clamp(1.85rem,6vw,2.65rem)/1.09 Georgia,serif;margin:.35rem 0 .42rem}
p{margin:.38rem 0;color:var(--quiet)}
fieldset{margin:0 0 .8rem;padding:0;border:0;min-width:0}
legend,.field{font-size:1rem;font-weight:750;margin-bottom:.5rem}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4rem}
.card{position:relative}
.card>input{position:absolute;width:1px;height:1px;opacity:0;margin:0}
.card label{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.15rem;min-height:80px;background:#36213f;border:1px solid var(--border);border-radius:.65rem;padding:.26rem .15rem;cursor:pointer;font-weight:650;font-size:.84rem}
.card img{width:clamp(45px,12vw,67px);height:clamp(45px,12vw,67px);object-fit:contain}
.card input:checked+label{color:#ffebbc;border:2px solid #e6ca92;background:#57395c}
.card input:checked+label::after{content:'✓';font-size:.85rem;position:absolute;right:.37rem;top:.22rem;color:#ffebbc}
:focus-visible,.card input:focus-visible+label{outline:3px solid #ffe0a0;outline-offset:3px}
.field{display:block}
input[type=text]{font:inherit;color:var(--ivory);background:#201627;border:1px solid var(--border);border-radius:.55rem;min-height:44px;width:100%;padding:.58rem .72rem}
.hint{font-size:.82rem}
button{display:inline-flex;align-items:center;justify-content:center;font:700 1rem system-ui;min-height:46px;border:1px solid #e6ca92;border-radius:.57rem;background:#e6ca92;color:#24182b;padding:.65rem 1rem;margin:.65rem 0 0;cursor:pointer}
button:disabled{opacity:.7;cursor:wait}
.primary{width:100%}
details{border-top:1px solid #a37c9b70;margin-top:.9rem;padding:.28rem 0}
summary{color:var(--gold);font-weight:700;padding:.6rem 0;min-height:44px;cursor:pointer}
details p{font-size:.9rem;margin:0 0 .5rem}
#message{font-size:.9rem;color:#ffd0c0;margin:.2rem 0}
#message:empty{display:none}
`;

export async function GET(req:NextRequest){
  const en=req.nextUrl.searchParams.get('lang')==='en';
  const lang=en?'en':'es', query='?lang='+lang;
  if(!hasRetoAccess(req.cookies.get(retoCookie)?.value)){
    return NextResponse.redirect(new URL(retoPath+query,req.nextUrl),{headers:baseHeaders});
  }
  const config=getRetoSecret();
  if(config&&readPlayerId(req.cookies.get(playerCookie)?.value,config.key)){
    return NextResponse.redirect(new URL(retoPath+'/jugar/'+query,req.nextUrl),{headers:baseHeaders});
  }
  const nonce=randomBytes(18).toString('base64');
  const game= retoPath+'/jugar/';
  const txt=en?{
    back:'Back to the challenge', other:'Español', heading:'Create your token', page:'Join the game',
    lead:'Choose a token and a nickname once. Then you can enter the shared board.',
    choose:'1. Choose your character', alias:'2. Name your token', placeholder:'Your nickname',
    privacy:'Other players can see your nickname, character and position. We don’t ask for your phone or email, and your writing stays with you.',
    start:'Register and enter the board', returning:'I already have a token', recover:'Recover your progress with the private code you saved on your other device.', code:'Recovery code', resume:'Restore and enter',
    busy:'Connecting…', invalid:'Check your nickname or recovery code and try again.', failed:'Your token could not be saved. Check your connection and try again.',
  }:{
    back:'Volver al desafío', other:'English', heading:'Creá tu ficha', page:'Entrá al juego',
    lead:'Elegí una ficha y un apodo una sola vez. Después entrás al tablero compartido.',
    choose:'1. Elegí tu personaje', alias:'2. Poné un apodo', placeholder:'Tu apodo',
    privacy:'El grupo ve tu apodo, personaje y casilla. No te pedimos teléfono ni mail, y lo que escribís queda con vos.',
    start:'Registrarme y entrar al tablero', returning:'Ya tengo una ficha', recover:'Recuperá tu avance con el código privado que guardaste en tu otro dispositivo.', code:'Código de recuperación', resume:'Recuperar y entrar',
    busy:'Conectando…', invalid:'Revisá el apodo o el código e intentá de nuevo.', failed:'No pude guardar la ficha. Revisá la conexión y probá de nuevo.',
  };
  const cards=avatars.map(([name,asset],i)=>`<div class="card"><input id="token-${i}" type="radio" name="avatar" value="${i}" required><label for="token-${i}"><img src="${game}avatars/${asset}.png" alt="" width="65" height="65">${name}</label></div>`).join('');
  const client = `
const game=${JSON.stringify(game)}, lang=${JSON.stringify(query)}, msg=${JSON.stringify({busy:txt.busy,invalid:txt.invalid,failed:txt.failed})};
const alertBox=document.getElementById('message');
let busy=false;
for (const form of document.querySelectorAll('form[data-action]')) form.addEventListener('submit', async e=>{
  e.preventDefault();
  if (busy) return;
  const fields=new FormData(form);
  const restore=form.dataset.action==='restore';
  const data=restore?{kind:'restore',code:String(fields.get('code')||'').trim()}:
    {kind:'player',name:String(fields.get('alias')||'').trim(),avatar:Number(fields.get('avatar')),day:0};
  if(!restore&&!data.name){alertBox.textContent=msg.invalid;form.elements.alias.focus();return;}
  busy=true;
  for(const button of document.querySelectorAll('button'))button.disabled=true;
  alertBox.textContent=msg.busy;
  try{
    const res=await fetch(game+'grupo',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(data),signal:AbortSignal.timeout(16000)});
    if(!res.ok){alertBox.textContent=res.status===400?msg.invalid:msg.failed;return;}
    const out=await res.json();
    if(!out.me){alertBox.textContent=msg.failed;return;}
    try{localStorage.removeItem('mpa-reto-2027-partida-v1');}catch{}
    location.replace(game+lang);
  }catch{alertBox.textContent=msg.failed;}
  finally{busy=false;for(const button of document.querySelectorAll('button'))button.disabled=false;}
});
`;
  return new NextResponse(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${txt.page} · Magia para Atrevidos</title><style nonce="${nonce}">${styles}</style></head><body><main><nav aria-label="Magia para Atrevidos"><a href="${retoPath+query}">‹ ${txt.back}</a><a href="${retoPath}/registro?lang=${en?'es':'en'}" lang="${en?'es':'en'}">${txt.other}</a></nav><header><span class="eyebrow">MAGIA PARA ATREVIDOS · 2027</span><h1>${txt.heading}</h1><p>${txt.lead}</p></header><form method="post" data-action="register"><fieldset><legend>${txt.choose}</legend><div class="grid">${cards}</div></fieldset><label for="alias" class="field">${txt.alias}</label><input id="alias" name="alias" type="text" required maxlength="20" autocomplete="off" placeholder="${txt.placeholder}" aria-describedby="privacy"><p id="privacy" class="hint">${txt.privacy}</p><button class="primary">${txt.start}</button></form><details><summary>${txt.returning}</summary><p>${txt.recover}</p><form method="post" data-action="restore"><label for="code" class="field">${txt.code}</label><input id="code" name="code" type="text" required maxlength="48" autocapitalize="none" autoCorrect="off" autocomplete="off" spellcheck="false"><button>${txt.resume}</button></form></details><p id="message" role="status" aria-live="polite"></p></main><script nonce="${nonce}">${client}</script></body></html>`,{headers:{
    ...baseHeaders,
    'Content-Type':'text/html; charset=utf-8',
    'Content-Security-Policy':`default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; img-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
  }});
}
