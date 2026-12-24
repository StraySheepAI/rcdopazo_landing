import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getRetoSecret, hasRetoAccess, playerCookie, readPlayerId, retoCookie, retoPath } from '../acceso';

import { googleConfig, googleIdentity, offersGoogle, requiresGoogleRegistration } from '../google-pilot';
import { correoRegistrado, registroPrefix } from '../registro-correo';
import { readJSON, storeReady } from '../reto-store';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const avatars = [["Atrevia","atrevia","¿Y si abrimos la puerta que nadie se anima a tocar?","What if we open the door nobody dares to touch?","#b864a0"],["Stray","stray","De frente ya lo viste. Vení, miremos desde otro ángulo.","You have seen it head-on. Come look at it from another angle.","#b8858f"],["Parche","bola","Siempre digo «no pasa nada». ¿Y si hoy miro qué sí pasa?","I always say nothing is happening. What if I look at what actually is?","#a18ace"],["Dima","dima","Traeme una palabra. Te muestro lo que guarda adentro.","Bring me a word. I will show you what it holds inside.","#967B45"],["Olas","olas","Me acuerdo de todo. ¿Cuál de esos recuerdos te querés llevar al otro lado?","I remember everything. Which memory do you want to take to the other side?","#bb77a4"],["Tufito","tufito","Huelo que algo cambió. ¿Miramos qué pasó antes de inventarnos el resto?","I can smell a change. Shall we see what happened before we make up the rest?","#77a0cb"]];
const baseHeaders = {
  'Cache-Control':'private, no-store',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow',
  'Referrer-Policy':'same-origin',
};

const styles = `
*{box-sizing:border-box}
:root{color-scheme:dark;--gold:#967B45;--ivory:#f6e8db;--quiet:#d6c3db;--border:#916e9a;--metal:linear-gradient(105deg,#967B45 0%,#ad925f 32%,#c1a66b 48%,#ac905c 57%,#967B45 100%);--grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#4b2d54 0%,#25162e 55%,#15101d 100%);color:var(--ivory);font:16px/1.42 system-ui,sans-serif}
main{max-width:37rem;margin:auto;padding:1.1rem clamp(.85rem,3vw,2rem) 2.4rem}
nav{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:1rem}
.google-pilot{margin:1rem 0;padding:.85rem 1rem;border:1px solid #9c678b;border-radius:.8rem;background:#322139}
.google-pilot a{display:inline-flex;align-items:center;min-height:44px;font-weight:750;color:#f9dce9;text-underline-offset:.22em}
.google-pilot p{margin:.3rem 0}
nav a{display:inline-flex;min-height:44px;align-items:center;color:#e2cdb0;text-underline-offset:.22em}
header{border-bottom:1px solid #a37c9b70;margin:0 0 .85rem;padding:0 0 .82rem}
.eyebrow{font-size:.76rem;letter-spacing:.14em;font-weight:800;color:#dbc1a1}
h1{font:600 clamp(1.85rem,6vw,2.65rem)/1.09 Georgia,serif;margin:.35rem 0 .42rem}
p{margin:.38rem 0;color:var(--quiet)}
fieldset{margin:0 0 .8rem;padding:0;border:0;min-width:0}
legend,.field{font-size:1rem;font-weight:750;margin-bottom:.5rem}
button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #d7bdd4;outline-offset:3px}
.picker{--accent:#b864a0}
.stage{display:grid;align-items:center;grid-template-columns:44px minmax(0,1fr) 44px;gap:.3rem;overflow:hidden;border:1px solid rgba(150,123,69,.72);border-radius:.9rem;background:radial-gradient(ellipse at 38% 42%,#55345e,#23182e 72%);padding:.4rem .5rem;touch-action:pan-y}
.scene{min-width:0;min-height:154px;display:grid;grid-template-columns:minmax(68px,.95fr) minmax(78px,1.05fr);align-items:center;gap:clamp(.45rem,2vw,1.2rem)}
.avatar{height:145px;position:relative;display:grid;place-items:center;isolation:isolate}
.avatar::before{content:'';position:absolute;z-index:-1;inset:15% 3%;background:radial-gradient(ellipse,var(--accent),transparent 72%);opacity:.31}
.avatar::after{content:'';position:absolute;z-index:-1;bottom:12%;width:64%;height:13%;border-radius:50%;background:#150b1d;filter:blur(4px);opacity:.85}
.avatar img{max-width:100%;width:142px;height:128px;object-fit:contain;filter:drop-shadow(0 10px 6px #0b0518b3);animation:floatAvatar 3.1s ease-in-out infinite;pointer-events:none}
@keyframes floatAvatar{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.speech{margin:0;position:relative;min-width:0;padding:.64rem .68rem;background:#eee0c9;color:#35223f;border-radius:.68rem;font:700 clamp(.8rem,2.6vw,1.04rem)/1.28 Georgia,serif;overflow-wrap:break-word;box-shadow:0 3px 12px #170e1c6e}
.speech::before{content:'';position:absolute;left:-7px;top:50%;transform:translateY(-50%);border-right:8px solid #eee0c9;border-top:6px solid transparent;border-bottom:6px solid transparent}
.stage .arrow{width:44px;min-height:44px;margin:0;padding:0;border:1px solid #ac926e;border-radius:.55rem;background:#24162e;color:#f1e3d2;font-size:1.5rem}
.pickrow{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin:.42rem 0 .2rem}
.identity{display:flex;flex-direction:column;min-width:0;gap:.02rem}.identity small{color:var(--quiet);font-size:.77rem}
.pickrow button{margin:0;min-height:44px;}
#chosen-status{font-size:.86rem;color:#e7d0b6;margin:.3rem 0 0}
#chosen-status:empty{display:none}
@media(max-width:355px){.stage{padding:.3rem;gap:.16rem}.scene{gap:.32rem}.avatar img{height:105px}.speech{padding:.47rem .48rem}}
@media(prefers-reduced-motion:reduce){.avatar img{animation:none}}
.field{display:block}
input[type=text]{font:inherit;color:var(--ivory);background:#201627;border:1px solid var(--border);border-radius:.55rem;min-height:44px;width:100%;padding:.58rem .72rem}
.hint{font-size:.82rem}
button{display:inline-flex;align-items:center;justify-content:center;position:relative;isolation:isolate;overflow:hidden;font:750 1rem system-ui;min-height:46px;border:1px solid #ad9160;border-radius:.57rem;background:var(--metal);color:#130e17;padding:.65rem 1rem;margin:.65rem 0 0;cursor:pointer;box-shadow:inset 0 1px #dbc59161}
button:not(.arrow)::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:var(--grain);mix-blend-mode:overlay;opacity:.28}
button.arrow::before{content:none}
button:disabled{opacity:.65;cursor:not-allowed}
.primary{width:100%}#request-seat[hidden]{display:none}
details{border-top:1px solid #a37c9b70;margin-top:.9rem;padding:.28rem 0}
summary{color:#ddc7a9;font-weight:700;padding:.6rem 0;min-height:44px;cursor:pointer}
details p{font-size:.9rem;margin:0 0 .5rem}
#message{font-size:.9rem;color:#ffd0c0;margin:.2rem 0}
#message:empty{display:none}
`;

export async function GET(req:NextRequest){
  const en=req.nextUrl.searchParams.get('lang')==='en';
  const lang=en?'en':'es', query='?lang='+lang;
  if(!hasRetoAccess(req.cookies.get(retoCookie)?.value)){
    return NextResponse.redirect(new URL(retoPath+query+'&destino=registro',req.nextUrl),{headers:baseHeaders});
  }
  const config=getRetoSecret();
  const existing=config?readPlayerId(req.cookies.get(playerCookie)?.value,config.key):null;
  if(existing){
    try{
      if(!storeReady())return new NextResponse(en?'Registration is temporarily unavailable.':'El registro no está disponible en este momento.',{status:503,headers:baseHeaders});
      const roster=await readJSON<{players:{id:string;inactive?:boolean}[]}>(registroPrefix()+'registry.json');
      const player=roster?.value.players.find(p=>p.id===existing);
      if(!player){
        const again=NextResponse.redirect(new URL(retoPath+'/registro'+query,req.nextUrl),{headers:baseHeaders});
        again.cookies.set(playerCookie,'',{path:retoPath,maxAge:0});return again;
      }
      if(player.inactive)return new NextResponse(en?'This token is on pause.':'Tu ficha está pausada. Consultá con la administradora.',{status:403,headers:baseHeaders});
      if(await correoRegistrado(existing))return NextResponse.redirect(new URL(retoPath+'/jugar/'+query,req.nextUrl),{headers:baseHeaders});
      // A legacy token keeps its identifier, character and progress; only email is missing.
      const nonce=randomBytes(18).toString('base64'), googleRequired=requiresGoogleRegistration(), connected=Boolean(config&&googleIdentity(req,config.key));
      const description=en?'Your token and progress stay unchanged. Add your private email to enter the board.':'Tu ficha y tu avance se conservan. Completá tu correo privado para entrar al tablero.';
      const emailForm=googleRequired&&!connected?'<p><a href="'+retoPath+'/registro/google?lang='+lang+'">'+(en?'Continue with Google':'Continuar con Google')+'</a></p>':'<form id="email-only"><label for="email">'+(en?'Your email':'Tu correo electrónico')+'</label>'+(connected?'':'<input id="email" name="email" required type="email" autocomplete="email" maxlength="254">')+'<button class="primary">'+(en?'Save and enter':'Guardar y entrar')+'</button></form>';
      const code='const f=document.getElementById("email-only");if(f)f.addEventListener("submit",async(e)=>{e.preventDefault();const b=f.querySelector("button");b.disabled=true;try{const r=await fetch('+JSON.stringify(retoPath+'/jugar/grupo')+',{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"complete-email",email:new FormData(f).get("email")})});const o=await r.json();if(r.ok&&o.me){location.replace('+JSON.stringify(retoPath+'/jugar/'+query)+');return;}document.getElementById("message").textContent='+JSON.stringify(en?'Could not save your email. Try again.':'No pudimos guardar tu correo. Volvé a intentar.')+';}catch{document.getElementById("message").textContent='+JSON.stringify(en?'Check your connection.':'Revisá tu conexión.')+';}finally{b.disabled=false;}});';
      return new NextResponse('<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+ (en?'Complete your registration':'Completá tu registro')+'</title><style nonce="'+nonce+'">'+styles+'</style></head><body><main><header><span class="eyebrow">MAGIA PARA ATREVIDOS · 2027</span><h1>'+(en?'Complete your registration':'Completá tu registro')+'</h1><p>'+description+'</p></header>'+emailForm+'<p id="message" role="status"></p><a href="/privacidad">'+(en?'Privacy':'Privacidad')+'</a></main><script nonce="'+nonce+'">'+code+'</script></body></html>',{headers:{...baseHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'nonce-"+nonce+"'; script-src 'nonce-"+nonce+"'; img-src 'self' data:; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}});
    }catch{return new NextResponse(en?'Registration is temporarily unavailable.':'No se pudo verificar el registro. Probá de nuevo.',{status:503,headers:baseHeaders});}
  }
  const googleRequired=requiresGoogleRegistration();
  const googleOffered=offersGoogle();
  const google=Boolean(googleConfig(req));
  const connected=Boolean(config&&googleIdentity(req,config.key));
  const googleError=req.nextUrl.searchParams.get('google');
  const askEmail=!googleRequired&&!connected;
  const googleFallback=false; // email entry remains visible rather than hidden behind Google
  const googleStatus=googleError==='drive'?(en?'We could not save your registration to Drive. Try signing in with Google again.':'No pudimos guardar tu registro en Drive. Volvé a entrar con Google.'):googleError==='inactive'?(en?'Your token is paused. Ask the organizer.':'Tu ficha está pausada. Consultá con la administradora.'):googleError==='error'?(en?'Google sign-in did not finish. Try signing in with Google again.':'No se completó el acceso con Google. Volvé a intentar con Google.'):'';
  const fallbackNote=googleRequired?'':(en?' Or create your token below without Google.':' O creá tu ficha acá abajo, sin Google.');
  const nonce=randomBytes(18).toString('base64');
  const game= retoPath+'/jugar/';
  const txt=en?{
    back:'Back to the challenge', other:'Español', heading:'Create your token', page:'Join the game',
    lead:'Choose a token and a nickname once. Then you can enter the shared board.',
    choose:'1. Choose your character', prev:'Previous character', next:'Next character', select:'Choose', selected:'Your character: ', required:'Choose a character to continue.', alias:'2. Name your token', placeholder:'Your nickname',
    privacy:connected?'Your verified email is saved privately for challenge registration. Other players only see your nickname, character and position.':'Other players can see your nickname, character and position. We don’t ask for your phone or email, and your writing stays with you.',
    start:'Register and enter the board', returning:'I already have a token', recover:'Recover your progress with the private code you saved on your other device.', code:'Recovery code', resume:'Restore and enter',
    full:'All player spots are taken. You can ask the organizer for a spot.', request:'Request a spot', requested:'Your request was saved. Try registering again once the organizer adds a spot.', seat:'A spot is available now. Try registering again.', inactive:'This token is inactive. Ask the organizer before trying again.', busy:'Connecting…', invalid:'Check your nickname or recovery code and try again.', failed:'Your token could not be saved. Check your connection and try again.',
  }:{
    back:'Volver al desafío', other:'English', heading:'Creá tu ficha', page:'Entrá al juego',
    lead:'Elegí una ficha y un apodo una sola vez. Después entrás al tablero compartido.',
    choose:'1. Elegí tu personaje', prev:'Personaje anterior', next:'Personaje siguiente', select:'Elegir', selected:'Tu personaje: ', required:'Elegí un personaje para seguir.', alias:'2. Poné un apodo', placeholder:'Tu apodo',
    privacy:connected?'Tu correo verificado queda en el registro privado del reto. El grupo solo ve tu apodo, personaje y casilla.':'El grupo ve tu apodo, personaje y casilla. No te pedimos teléfono ni mail, y lo que escribís queda con vos.',
    start:'Registrarme y entrar al tablero', returning:'Ya tengo una ficha', recover:'Recuperá tu avance con el código privado que guardaste en tu otro dispositivo.', code:'Código de recuperación', resume:'Recuperar y entrar',
    full:'Se llenaron los lugares del reto. Podés pedirle un lugar a la administradora.', request:'Pedir un lugar', requested:'Tu pedido quedó anotado. Cuando la administradora habilite un lugar, volvé a intentar el registro.', seat:'Ya hay un lugar disponible. Volvé a intentar el registro.', inactive:'Esta ficha está inactiva. Consultá con la administradora.', busy:'Conectando…', invalid:'Revisá el apodo o el código e intentá de nuevo.', failed:'No pude guardar la ficha. Revisá la conexión y probá de nuevo.',
  };
  const roster=avatars.map(([name,asset,es,eng,accent])=>[name,game+'avatars/'+asset+'.png'+(asset==='olas'||asset==='tufito'?'?v=personajes-2':''),en?eng:es,accent]);
  const picker=`<div class="picker" id="picker"><div class="stage" id="stage"><button class="arrow" id="previous" type="button" aria-label="${txt.prev}">‹</button><div class="scene"><div class="avatar"><img id="portrait" src="${roster[0][1]}" alt="" width="142" height="128" draggable="false"></div><p class="speech" id="speech" aria-live="polite">${roster[0][2]}</p></div><button class="arrow" id="next" type="button" aria-label="${txt.next}">›</button></div><div class="pickrow"><span class="identity"><strong id="character-name">${roster[0][0]}</strong><small id="character-index">1 / ${roster.length}</small></span><button id="choose" type="button" aria-describedby="character-name">${txt.select}</button></div><input id="avatar" name="avatar" type="hidden" value=""><p id="chosen-status" role="status"></p></div>`;
  const client = `
const game=${JSON.stringify(game)}, lang=${JSON.stringify(query)}, msg=${JSON.stringify({busy:txt.busy,invalid:txt.invalid,failed:txt.failed,required:txt.required,selected:txt.selected,full:txt.full,requested:txt.requested,seat:txt.seat,inactive:txt.inactive})};
const alertBox=document.getElementById('message');
const seatRequest=document.getElementById('request-seat');
let busy=false, active=0, touchX=null, touchY=null;
const roster=${JSON.stringify(roster)};
const pick=document.getElementById('picker'), stage=document.getElementById('stage');
const choice=document.getElementById('avatar');
const get=id=>document.getElementById(id);
function selectView(next) {
  active=(next+roster.length)%roster.length;
  const [name,src,voice,accent]=roster[active];
  get('portrait').src=src;
  get('speech').textContent=voice;
  get('character-name').textContent=name;
  get('character-index').textContent=(active+1)+' / '+roster.length;
  pick.style.setProperty('--accent',accent);
}
get('previous').onclick=()=>selectView(active-1);
get('next').onclick=()=>selectView(active+1);
get('choose').onclick=()=>{
  choice.value=String(active);
  get('chosen-status').textContent=msg.selected+roster[active][0];
  if(!get('alias').value.trim())get('alias').focus({preventScroll:true});
};
stage.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();selectView(active+(e.key==='ArrowLeft'?-1:1));}
});
stage.addEventListener('touchstart',e=>{
  touchX=e.changedTouches[0].clientX; touchY=e.changedTouches[0].clientY;
},{passive:true});
stage.addEventListener('touchend',e=>{
  if(touchX===null||touchY===null)return;
  const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;
  touchX=touchY=null;
  if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy))selectView(active+(dx<0?1:-1));
},{passive:true});
for (const form of document.querySelectorAll('form[data-action]')) form.addEventListener('submit', async e=>{
  e.preventDefault();
  if (busy) return;
  const fields=new FormData(form);
  const restore=form.dataset.action==='restore';
  if(!restore&&choice.value===''){get('chosen-status').textContent=msg.required;get('choose').focus();return;}
  const data=restore?{kind:'restore',code:String(fields.get('code')||'').trim()}:
    {kind:'player',name:String(fields.get('alias')||'').trim(),avatar:Number(fields.get('avatar')),day:0,...(fields.has('email')?{email:String(fields.get('email')||'').trim()}:{})};
  if(!restore&&!data.name){alertBox.textContent=msg.invalid;form.elements.alias.focus();return;}
  busy=true;
  for(const button of document.querySelectorAll('button'))button.disabled=true;
  alertBox.textContent=msg.busy;
  seatRequest.hidden=true;
  try{
    const res=await fetch(game+'grupo',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(data),signal:AbortSignal.timeout(16000)});
    const out=await res.json().catch(()=>({}));
    if(!res.ok){
      if(!restore&&res.status===409&&out.error==='capacity'){seatRequest.hidden=false;alertBox.textContent=msg.full;seatRequest.scrollIntoView({block:'nearest',behavior:'instant'});return;}
      if(out.error==='drive-registration'){alertBox.textContent=lang==='en'?'Could not save the email to Drive. Try again.':'No se pudo guardar el correo en Drive. Volvé a intentar.';return;}
      if(out.error==='google-required'||out.error==='email-registration-required'){location.reload();return;}
      if(out.error==='storage'){alertBox.textContent=msg.failed;return;}
      if(out.error==='email'){alertBox.textContent=lang==='en'?'Check your email and try again.':'Revisá tu mail y volvé a intentar.';form.elements.email?.focus();return;}
      if(out.error==='inactive'){alertBox.textContent=msg.inactive;return;}
      alertBox.textContent=res.status===400?msg.invalid:msg.failed;return;
    }
    if(!out.me){alertBox.textContent=msg.failed;return;}
    try{localStorage.removeItem('mpa-reto-2027-partida-v1');}catch{}
    location.replace(game+lang);
  }catch{alertBox.textContent=msg.failed;}
  finally{busy=false;for(const button of document.querySelectorAll('button'))button.disabled=false;}
});
seatRequest.onclick=async()=>{
  if(busy)return;
  const name=get('alias').value.trim();
  if(!name){alertBox.textContent=msg.invalid;get('alias').focus();return;}
  busy=true;seatRequest.disabled=true;alertBox.textContent=msg.busy;
  try{
    const res=await fetch(game+'grupo',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({kind:'request-seat',name}),signal:AbortSignal.timeout(16000)});
    const out=await res.json().catch(()=>({}));
    if(res.ok&&out.requested){seatRequest.hidden=true;alertBox.textContent=msg.requested;}
    else if(out.error==='seat-available'){seatRequest.hidden=true;alertBox.textContent=msg.seat;}
    else{alertBox.textContent=msg.failed;}
  }catch{alertBox.textContent=msg.failed;}
  finally{busy=false;seatRequest.disabled=false;}
};
`;
  return new NextResponse(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${txt.page} · Magia para Atrevidos</title><style nonce="${nonce}">${styles}</style></head><body><main><nav aria-label="Magia para Atrevidos"><a href="${retoPath+query}">‹ ${txt.back}</a><a href="${retoPath}/registro?lang=${en?'es':'en'}" lang="${en?'es':'en'}">${txt.other}</a></nav><header><span class="eyebrow">MAGIA PARA ATREVIDOS · 2027</span><h1>${txt.heading}</h1><p>${txt.lead}</p></header>${googleOffered?`<aside class="google-pilot" aria-label="Google"><strong>${en?'Sign in with Google':'Ingresá con Google'}</strong>
<p>${en?'Your verified email stays in the private challenge register. It is not visible on the board.':'Tu correo verificado queda en el registro privado del reto. No se muestra en el tablero.'}</p>
${googleStatus?`<p role="alert">${googleStatus}${fallbackNote}</p>`:''}
${connected?`<p role="status">${en?'Google account confirmed. Now pick your character and nickname.':'Cuenta de Google confirmada. Ahora elegí tu personaje y apodo.'}</p>`:google?`<a href="${retoPath}/registro/google?lang=${lang}">${en?'Continue with Google →':'Continuar con Google →'}</a><p>${en?'Use this same Google account when you come back.':'Cuando vuelvas, usá la misma cuenta para recuperar tu ficha.'}</p>`:`<p>${en?'Google sign-in is not available right now.':'El registro con Google todavía no está disponible.'}${fallbackNote}</p>`}</aside>`:''}${googleFallback?`<details class="google-fallback"><summary>${en?'Can’t use Google? Create your token without it':'¿No podés entrar con Google? Creá tu ficha sin Google'}</summary>`:''}<form method="post" data-action="register"${googleRequired&&!connected?' hidden inert':''}><fieldset><legend>${txt.choose}</legend>${picker}</fieldset><label for="alias" class="field">${txt.alias}</label><input id="alias" name="alias" type="text" required maxlength="20" autocomplete="off" placeholder="${txt.placeholder}" aria-describedby="privacy">${askEmail?`<label for="email" class="field">${en?'3. Your email':'3. Tu mail'}</label><input id="email" name="email" type="email" required maxlength="254" autocomplete="email" inputmode="email" placeholder="${en?'you@email.com':'tu@mail.com'}" aria-describedby="email-note"><p id="email-note" class="hint">${en?'We use it once to add you to the game group. It stays private and is not shown on the board.':'Lo usamos para sumarte al grupo del juego. Queda privado y no se muestra en el tablero.'}</p>`:''}<p id="privacy" class="hint">${askEmail?(en?'Other players only see your nickname, character and position. Your writing stays with you.':'El grupo solo ve tu apodo, personaje y casilla. Lo que escribís queda con vos.'):txt.privacy} <a href="/privacidad">${en?'Privacy':'Privacidad'}</a></p><button class="primary">${txt.start}</button></form>${googleFallback?'</details>':''}<details><summary>${txt.returning}</summary><p>${txt.recover}</p><form method="post" data-action="restore"><label for="code" class="field">${txt.code}</label><input id="code" name="code" type="text" required maxlength="48" autocapitalize="none" autoCorrect="off" autocomplete="off" spellcheck="false"><button>${txt.resume}</button></form></details><p id="message" role="status" aria-live="polite"></p><button id="request-seat" type="button" hidden>${txt.request}</button></main><script nonce="${nonce}">${client}</script></body></html>`,{headers:{
    ...baseHeaders,
    'Content-Type':'text/html; charset=utf-8',
    'Content-Security-Policy':`default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; img-src 'self' data:; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
  }});
}

