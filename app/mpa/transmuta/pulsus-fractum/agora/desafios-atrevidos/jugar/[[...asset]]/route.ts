import { readJSON, storeReady } from '../../reto-store';
import { manualPdfBase64 } from '../manual-pdf';
import { dailyLimitScript } from '../daily-limit';
import { supportScript } from '../support';
import { addMpaSpiralBoard } from '../spiral-board';
import { addMpaCheckpointDice } from '../checkpoint-dice';
import { themeAudioScript } from '../theme-audio';
import { isMpaMedia, mpaSoundtrackResponse } from '../mpa-theme-media';
import { readCampusRole } from '@/lib/campus-auth';
import { NextRequest, NextResponse } from 'next/server';
import { isGooglePreview, pilotPrefix } from '../../google-pilot';
import { correoRegistrado } from '../../registro-correo';
import { hasRetoAccess, getRetoSecret, playerCookie, readPlayerId, retoCookie, retoPath } from '../../acceso';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const noStore = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const assets = /^(?:index\.html|en\.html|(?:mpa|egosum|rd)\.png|avatars\/(?:atrevia|stray|bola|dima|olas|tufito)\.png|audio\/(?:tick|move|help|launch|finish|review)\.wav)$/;
const sheets: Record<string,string> = {
  'guias/01-despeja.pdf': 'hoja-1',
  'guias/02-prueba-de-coherencia.pdf': 'hoja-2',
  'guias/03-dale-lugar-a-la-practica.pdf': 'hoja-3',
};

// Keep the multiplayer view next to the same-origin gateway. Netlify still
// supplies the original game and assets; progress stays in the private store.
const partyBoard = String.raw`
function sharedPlayerLabel(player) {
  const group=[...(remoteGroup.me?[remoteGroup.me]:[]),...remoteGroup.others];
  const repeated=group.some(other=>other.id!==player.id&&other.name.trim().toLocaleLowerCase()===player.name.trim().toLocaleLowerCase());
  return player.name+(repeated?' · '+player.id.slice(0,5):'');
}
function partyMarkers(level, pointFor, compact) {
  const days = new Map();
  for (const player of remoteGroup.others) {
    if (levelOf(player.day) !== level) continue;
    const here = days.get(player.day) || [];
    here.push(player);
    days.set(player.day, here);
  }
  let output = '';
  for (const [day, party] of days) {
    const point = pointFor(day);
    if (!point) continue;
    const [x, y] = point, m = party[0], left = x - (compact ? 21 : 30);
    const at = y - (compact ? 22 : 27);
    const caption = party.length === 1
      ? m.name.slice(0,10)
      : '+' + party.length;
    const label = party.map(sharedPlayerLabel).join(', ');
    const visible = party.slice(0,compact?2:3).map((player,i)=>sprite(player.avatar,left-12+i*9,at-15-(i%2)*4,24,30)).reverse().join('');
    output += '<g pointer-events="none" data-party-size="'+party.length+'" data-party-day="'+day+'"><title>'+safeText(label)+'</title>'
      +visible
      +'<rect x="'+(left-16)+'" y="'+(at-21)+'" width="32" height="13" rx="5" fill="#35203e" stroke="#c1a66b"/>'
      +'<text x="'+left+'" y="'+(at-12)+'" text-anchor="middle" fill="#fff1dd" font-size="8.5" font-weight="750">'
      +safeText(caption)+'</text></g>';
  }
  return output;
}
let groupPollBusy = false, groupPollAt = 0;
async function pollSharedGroup(force = false) {
  const isChest = $('blackDialog').open;
  if (document.hidden || groupPollBusy || (!force && Date.now() - groupPollAt < (isChest ? 6000 : 25000))) return;
  groupPollBusy = true;
  groupPollAt = Date.now();
  const day = isChest ? Number(($('blackMeta').textContent.match(/\d+$/)||[])[0]) : 0;
  try {
    await readGroup(!isChest);
    if (isChest && $('blackDialog').open && blackDays.includes(day)) assistBlack(day,word(blackES[day],blackEN[day]));
  } finally { groupPollBusy = false; }
}
`;
const tokenMarkup = String.raw`<style>
#myToken{margin:.55rem 0 1rem;padding:.4rem .75rem;border:1px solid #806a83;border-radius:10px;color:#ead5e5;background:#2c2036}
#myToken summary{cursor:pointer;min-height:40px;display:flex;align-items:center;gap:.5rem;font-weight:650;color:#f6dca6}
#myToken summary::before{content:'◇'}
#myToken p{font-size:.88rem;margin:.2rem 0 .55rem}
#myToken input{box-sizing:border-box;width:min(100%,27rem);font-size:16px;margin:.15rem 0 .55rem}
#myToken button,#mpaCommunity a,#myTokenEdit{min-height:44px;margin-right:.35rem}
.chooser[hidden]{display:none!important}
#mpaEntry>.chooser{max-width:34rem;margin:.3rem auto 1rem}
#mpaProfileBar{display:flex;flex-wrap:wrap;gap:.45rem .7rem;align-items:center;margin:.4rem 0}
#mpaProfileBar span{color:#ead9e4;font-size:.9rem}
#mpaProfileBar[hidden]{display:none!important}
#myToken :focus-visible,#myTokenEdit:focus-visible,#mpaCommunity a:focus-visible{outline:2px solid #f2c984;outline-offset:3px}
@media(prefers-reduced-motion:reduce){.avatarCenter img,.float-token,.magic-star,.magic-halo{animation:none!important}.token{transition:none!important}}
#myToken [hidden],#mpaCommunity[hidden]{display:none!important}
#mpaCommunity{margin:.1rem .2rem .65rem;display:flex;flex-wrap:wrap;gap:.4rem;align-items:center}#mpaCommunity a{display:inline-flex;align-items:center;min-height:42px;padding:0 .65rem;border:1px solid #b49370;border-radius:8px;color:#ffe0a7;text-decoration:none;background:#332142}
</style>
<div id="mpaProfileBar" hidden><button id="myTokenEdit" type="button"></button><span id="mpaMyCollection"></span></div><div id="mpaCommunity" hidden><a id="mpaCommunityLink" rel="noopener noreferrer" target="_blank"></a></div><details id="myToken"><summary id="myTokenTitle"></summary><p id="myTokenIntro"></p><button id="myTokenCode" type="button"></button><input id="myTokenValue" type="text" readonly hidden><button id="myTokenCopy" type="button" hidden></button><form id="myTokenRestore" hidden><label for="myTokenInput" id="myTokenLabel"></label><br><input id="myTokenInput" type="text" maxlength="48" autocapitalize="none" autocomplete="off" spellcheck="false" required><br><button id="myTokenLoad" type="submit"></button></form><p id="myTokenStatus" role="status" aria-live="polite"></p></details><div id="mpaEntry"></div>
`;
const tokenScript = String.raw`const tokenDetails=$('myToken'), tokenStatus=$('myTokenStatus'), tokenValue=$('myTokenValue'), tokenCode=$('myTokenCode'), tokenCopy=$('myTokenCopy'), tokenRestore=$('myTokenRestore'), tokenLoad=$('myTokenLoad');
let tokenBusy=false, communityAsked=false, editingToken=false;
const entryChooser=document.querySelector('.chooser'), initialChooserParent=entryChooser?.parentElement;
const entry=$('mpaEntry'), editToken=$('myTokenEdit');
editToken.onclick=()=>{
 editingToken=!editingToken;
 tokenPanel();
 if(editingToken){ entryChooser?.scrollIntoView({block:'nearest',behavior:'instant'});$('chooseAvatar').focus({preventScroll:true}); }
 else editToken.focus();
};
const communityLink=$('mpaCommunityLink');
communityLink.textContent=word('Entrar al grupo del reto ↗','Join the challenge group ↗');
async function loadChallengeCommunity(){
 if(!remoteGroup.me||communityAsked)return;
 communityAsked=true;
 try{
  const result=await apiGame({kind:'community'});
  if(typeof result.url==='string'&&result.url.startsWith('https://chat.whatsapp.com/')){
   communityLink.href=result.url;
   $('mpaCommunity').hidden=false;
  }
 }catch(error){if(!String(error).includes('404'))communityAsked=false}
}
const tokenNotice=(es,en)=>{tokenStatus.textContent=word(es,en)};
$('myTokenLabel').textContent=word('Tu código de recuperación','Your recovery code');
tokenValue.setAttribute('aria-label',word('Código privado de tu partida','Private game recovery code'));
tokenCode.textContent=word('Mostrar mi código','Show my code');
tokenCopy.textContent=word('Copiar código','Copy code');
tokenLoad.textContent=word('Recuperar ficha','Restore token');
function tokenPanel(){
 const registered=Boolean(remoteGroup.me);
 document.body.classList.toggle('mpa-play-shell',registered&&!editingToken);
 $('myTokenTitle').textContent=registered?word('Código de recuperación','Recovery code'):word('Ya tengo una ficha','I already have a token');
 $('myTokenIntro').textContent=registered
  ?word('Guardá tu código en privado. Te sirve para recuperar tu avance si cambiás de celu o navegador.','Keep this code private. Use it to recover your progress on a different phone or browser.')
  :word('Si ya te anotaste desde otro dispositivo, pegá tu código privado. Si es tu primera vez, elegí tu ficha abajo.','If you joined from another device, paste your private code. If you are new, choose your token below.');
 tokenCode.hidden=!registered;
 tokenRestore.hidden=registered;
 $('mpaProfileBar').hidden=!registered;
 const tokenSettings=$('practiceSettings');
 if(registered&&tokenSettings&&tokenDetails.parentElement!==tokenSettings)tokenSettings.append(tokenDetails);
 editToken.textContent=editingToken?word('Listo','Done'):word('Cambiar ficha o apodo','Change token or nickname');
 editToken.setAttribute('aria-expanded',String(editingToken));
 if(registered){
  const total=[0,1,2].reduce((n,l)=>n+floorCount(l),0);
  $('mpaMyCollection').textContent=word('Mi colección: ','My collection: ')+total+'/11'+word(' cofres',' chests');
 }
 const keepChooserUp=!registered||editingToken;
 if(entryChooser&&keepChooserUp&&entryChooser.parentElement!==entry)entry.append(entryChooser);
 else if(entryChooser&&!keepChooserUp&&initialChooserParent&&entryChooser.parentElement!==initialChooserParent)initialChooserParent.append(entryChooser);
 if(entryChooser)entryChooser.hidden=registered&&!editingToken;
 void loadChallengeCommunity();
}
tokenDetails.addEventListener('toggle',()=>{
 if(!tokenDetails.open){tokenValue.value='';tokenValue.hidden=true;tokenCopy.hidden=true;tokenStatus.textContent='';}
 tokenPanel();
});
tokenCode.onclick=async()=>{
 if(tokenBusy)return;
 tokenBusy=true;tokenCode.disabled=true;
 try{
  const result=await apiGame({kind:'recovery-code'});
  if(!tokenDetails.open)return;
  tokenValue.value=result.code;tokenValue.hidden=false;tokenCopy.hidden=false;tokenNotice('No lo compartas con el grupo.','Do not share it with the group.');
 }catch{tokenNotice('No pude mostrar el código. Probá de nuevo con conexión.','Could not show the code. Try again when online.')}
 finally{tokenBusy=false;tokenCode.disabled=false}
};
tokenCopy.onclick=async()=>{
 try{await navigator.clipboard.writeText(tokenValue.value);tokenNotice('Copiado. Guardalo en privado.','Copied. Keep it somewhere private.')}
 catch{tokenValue.focus();tokenValue.select();}
};
tokenRestore.onsubmit=async e=>{
 e.preventDefault();if(tokenBusy)return;
 tokenBusy=true;tokenLoad.disabled=true;
 try{
  await queue;
  const result=await apiGame({kind:'restore',code:$('myTokenInput').value.trim()});
  const me=result.me;
  const flags=arr=>Object.fromEntries((arr||[]).map(n=>[n,true]));
  Object.assign(s,{name:me.name,avatar:me.avatar,day:me.day,chosen:true,done:me.done,openedChests:flags(me.opened),blackSolved:flags(me.black),reviewed:flags(me.reviewed),integrated:flags(me.integrated),floorKeys:flags(me.opened.filter(d=>gateDays.includes(d))),block:null,reviewSeen:false});
  $('nickname').value=s.name;
  view=me.day;replaying=-1;posted=JSON.stringify(participantSnapshot());
  remoteGroup.me=me;
  try{localStorage.setItem('mpa-reto-2027-partida-v1',JSON.stringify(s))}catch{}
  $('myTokenInput').value='';
  render();
  tokenPanel();
  tokenNotice('Recuperaste tu ficha y tu avance.','Your token and progress are back.');
  await readGroup();
 }catch(error){
  const reason=String(error);
  if(reason.includes('409'))tokenNotice('Este navegador ya tiene otra ficha. Usá una ventana privada para recuperar la tuya.','This browser already has another token. Use a private window to recover yours.');
  else if(reason.includes('400'))tokenNotice('Ese código no coincide. Copialo completo desde tu otra pantalla.','That code does not match. Copy the full code from your other screen.');
  else tokenNotice('No pude conectar. Intentá de nuevo.','Could not connect. Please try again.');
 }finally{tokenBusy=false;tokenLoad.disabled=false}
};
window.mpaTokenPanel=tokenPanel;tokenPanel();
`;
function gameWithToken(html: string) {
  const token = html.includes('<div class="layout">') && html.includes('</script></html>') &&
    html.includes('function participantSnapshot()') && html.includes('if(r.me.done)s.done=true;');
  return token ? html
    .replace('<div class="layout">', tokenMarkup + '<div class="layout">')
    .replace("done:!!s.done,opened:", "done:!!s.done,reviewed:[0,1,2].filter(i=>s.reviewed?.[i]||(i===0&&s.reviewSeen)),integrated:chestDays.filter(d=>s.integrated?.[d]),opened:")
    .replace('if(r.me.done)s.done=true;', "if(r.me.done)s.done=true;s.reviewed=s.reviewed||{};for(const n of r.me.reviewed||[])s.reviewed[n]=true;s.integrated=s.integrated||{};for(const n of r.me.integrated||[])s.integrated[n]=true;s.floorKeys=s.floorKeys||{};for(const n of r.me.opened||[])if(gateDays.includes(n))s.floorKeys[n]=true;")
    .replace('roster.replaceChildren();requests.replaceChildren();','roster.replaceChildren();requests.replaceChildren();if(window.mpaTokenPanel)window.mpaTokenPanel();')
    .replace('</script></html>', tokenScript + '</script></html>')
    : html;
}
function gameForGroup(html: string) {
  const tower = /^  for\(const \[i,o\] of remoteGroup\.others\.entries\(\)\)\{[^\n]*\}$/m;
  const board = /^const fellow=remoteGroup\.others[^\n]+?(?=if\(s\.day>=offset\+4\)\{const \[x,y\]=route\[3\];)/m;
  const timer = /^setInterval\(\(\)=>\{if\(!document\.hidden\)\{const chestOpen=[^\n]*\},40000\);$/m;
  const status = /^ state\.textContent=remoteGroup\.issue\?[^\n]*;$/m;
  const start = 'const selectedPartners={};let posted=';
  const roster = 'for(const p of remoteGroup.others){const li=document.createElement';
  if (![tower,board,timer,status].every(pattern=>pattern.test(html)) || !html.includes(start) || !html.includes(roster)) {
    return html;
  }
  return html
    .replace(start, partyBoard + '\n' + start)
    .replace(tower, "  drawn+=partyMarkers(f,d=>positions[d-off]?iso(positions[d-off][0]+.43,positions[d-off][1]+.43,0):null,true);")
    .replace(board, "out+=partyMarkers(level,d=>route[d-offset],false);")
    .replace(status, ` state.textContent=remoteGroup.inactive?word('Tu ficha está pausada. Pedile a la administradora que la reactive.','Your token is paused. Ask the organizer to reactivate it.'):remoteGroup.issue?word('Sin conexión con el grupo. Tu ficha se guarda en este navegador y vuelve a intentar conectar.','Group connection unavailable. Your token stays in this browser while we retry.'):!s.name?word('Elegí tu ficha y apodo para unirte al grupo.','Choose your token and nickname to join.'):!remoteGroup.me?word('Conectando tu ficha al tablero compartido…','Connecting your token to the shared board…'):word('Tablero compartido · ','Shared board · ')+(remoteGroup.others.length+1)+word(' jugadores',' players');`)
    .replace(roster, "for(const p of [...(remoteGroup.me?[remoteGroup.me]:[]),...remoteGroup.others].sort((a,b)=>(a.id===remoteGroup.me?.id?-1:b.id===remoteGroup.me?.id?1:a.day-b.day||a.name.localeCompare(b.name)))){const li=document.createElement")
    .replace("b.textContent=p.name+' · '+(p.day?", "b.textContent=sharedPlayerLabel(p)+(p.id===remoteGroup.me?.id?word(' (vos)',' (you)'):'')+' · '+(p.day?")
    .replace('option.textContent=o.name;','option.textContent=sharedPlayerLabel(o);')
    .replace("word('Ayudar a ','Help ')+p.name", "word('Ayudar a ','Help ')+sharedPlayerLabel({id:p.peer,name:p.name})")
    .replace("Object.assign(remoteGroup,r,{ready:true,issue:false});", "Object.assign(remoteGroup,r,{ready:true,issue:false,inactive:false});if($('advance').dataset.rosterPaused){$('advance').disabled=false;delete $('advance').dataset.rosterPaused;}")
    .replace("}catch{remoteGroup.issue=true;drawGroup();}}","}catch(error){if(String(error).includes('group 403')){remoteGroup.inactive=true;$('advance').disabled=true;$('advance').dataset.rosterPaused='1';}remoteGroup.issue=true;drawGroup();}}")
    .replace("function advanceGame(skip=false){","function advanceGame(skip=false){if(remoteGroup.inactive)return;")
    .replace(timer, "setInterval(()=>void pollSharedGroup(),5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)void pollSharedGroup(true)});")
    .replace('</head>', '<style>#groupRoster{max-height:15rem;overflow:auto;overscroll-behavior:contain}#groupRoster button{text-align:left}#groupState{line-height:1.35}</style></head>');
}

const practiceBar = String.raw`<style>
.practiceJumps{display:flex;gap:.45rem;flex-wrap:wrap;margin:.3rem 0 .75rem}
.practiceJumps button{min-height:44px;line-height:1.25;padding:.42rem .66rem}
.practiceJumps .practicePrimary{border-color:#ab8c54;background:linear-gradient(106deg,#967b45,#c1a66b 49%,#967b45);color:#190f1d;font-weight:780}
#practiceVoice{display:grid;grid-template-columns:62px minmax(0,1fr);align-items:center;gap:.55rem;margin:.7rem 0 .85rem}
#practiceVoice[hidden]{display:none}
#practiceAvatar{width:62px;height:64px;object-fit:contain;filter:drop-shadow(0 5px 4px #0b0518a8)}
.side #practiceBubble{position:relative;margin:0;padding:.6rem .7rem;border-radius:.65rem;background:#eddfca;color:#392745;font:700 .98rem/1.27 Georgia,serif}
#practiceBubble::before{content:'';position:absolute;left:-8px;top:49%;border-right:9px solid #eddfca;border-top:6px solid transparent;border-bottom:6px solid transparent}
.side #practiceNext{margin:.22rem 0 .75rem;font-size:.9rem;color:#e2cab0}
#practicePanel,#practiceBoard{scroll-margin-top:1rem}
@media(min-width:801px){.layout>#practicePanel{grid-column:2;grid-row:1}.layout>#practiceBoard{grid-column:1;grid-row:1}}
@media(max-width:800px){#practicePanel{min-width:0}.side #advance{width:100%;min-height:46px}}

.mpa-play-shell .layout>#practicePanel{background:#2b1935;border-color:#795687}
.mpa-play-shell #practiceDay{color:#f5a4d3;font-weight:750;font-size:.84rem;letter-spacing:.07em;text-transform:uppercase}
.mpa-play-shell #practicePanel #advance:not(:disabled){min-height:46px;background:linear-gradient(105deg,#a88445,#e3c792 52%,#b89658);color:#241526;border-color:#dbc08d;font-weight:750}
.mpa-play-shell #jumpPractice:not([data-return]),.mpa-play-shell #practiceGuide[hidden],#practiceSettings[hidden]{display:none!important}
#practiceSettings summary,#practiceArchitect summary{cursor:pointer;min-height:44px;display:flex;align-items:center;padding-inline:.65rem;color:#eed2ac}
#practiceSettings .quick{margin:.25rem 0}#practiceSettings #mpaProfileBar{margin:.2rem .6rem}
details#practiceArchitect a{display:inline-block;padding:.65rem;color:#edd6b3}
#practiceGuide{font-size:.87rem;border-inline-start:2px solid #c1a66b;padding:.45rem .7rem;margin:.5rem 0;color:#eadbe9}
#practiceGuide button{min-height:44px}
#downloadGameManual{display:inline-flex;align-items:center;min-height:44px;padding:.45rem .65rem;border:1px solid #c1a66b;border-radius:.65rem;color:#f2dfb9;font-size:.85rem;text-decoration:none}
#downloadGameManual:hover,#downloadGameManual:focus-visible{background:#442a58;color:#fff}
@media(min-width:801px){.mpa-play-shell .layout{grid-template-columns:minmax(270px,.85fr) minmax(0,1.35fr)}.mpa-play-shell .layout>#practicePanel{grid-column:1;min-width:0}.mpa-play-shell .layout>#practiceBoard{grid-column:2}}
</style>
<div class="practiceJumps"><button id="jumpPractice" class="practicePrimary" type="button"></button><button id="jumpBoard" type="button"></button><a id="downloadGameManual" href="/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/jugar/manual.pdf" download>Descargar manual (PDF)</a><details id="practiceSettings" hidden><summary id="practiceSettingsTitle"></summary></details></div>`;
const practicePanel = String.raw`<div id="practiceVoice" hidden><img id="practiceAvatar" alt="" width="62" height="64"><p id="practiceBubble" aria-live="polite"></p></div><p id="practiceNext" hidden></p><p id="practiceDay" hidden></p><div id="practiceGuide" hidden><p id="practiceGuideText"></p><button id="practiceGuideClose" type="button"></button></div>`;
const practiceScript = String.raw`const practicePanel=$('practicePanel'),practiceBoard=$('practiceBoard');
practicePanel.parentElement.insertBefore(practicePanel,practiceBoard);
$('jumpPractice').textContent=word('Ir a mi práctica','Go to my practice');
$('jumpBoard').textContent=word('Ver el tablero','See the board');
$('downloadGameManual').textContent=word('Descargar manual (PDF)','Download manual (PDF, Spanish)');
function takeMeTo(target){
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start',behavior:'instant'});
}
$('jumpBoard').onclick=()=>takeMeTo(practiceBoard);
$('jumpPractice').onclick=()=>{view=s.day;render();takeMeTo(practicePanel)};
const settings=$('practiceSettings'), bar=$('jumpBoard').parentElement, profile=$('mpaProfileBar'), quick=document.querySelector('.quick');
$('practiceSettingsTitle').textContent=word('Ajustes','Settings');
function collapsibleQuick(){
 if(!quick)return;
 for(const item of [...quick.children]){
  const key=((item.id||'')+' '+(item.getAttribute('aria-label')||'')+' '+item.textContent.trim()).toLocaleLowerCase();
  if(item.matches('button,a')&&/help|ayuda|support/i.test(key.trim()))bar.append(item);
 }
 settings.append(quick);
}
collapsibleQuick();
if(profile)settings.append(profile);
if(remoteGroup.me&&$('myToken'))settings.append($('myToken'));
$('practiceGuideText').textContent=word('1. Leé la consigna. 2. Hacé la práctica en tu cuaderno. 3. Marcala como hecha para avanzar.','1. Read the prompt. 2. Follow it in your notebook. 3. Mark it complete to move on.');
$('practiceGuideClose').textContent=word('Entendido','Got it');
let guideSeen=false;try{guideSeen=localStorage.getItem('mpa-practice-guide-v1')==='1'}catch{}
$('practiceGuideClose').onclick=()=>{guideSeen=true;try{localStorage.setItem('mpa-practice-guide-v1','1')}catch{};$('practiceGuide').hidden=true;$('advance').focus()};
const welcomeTokens={
 0:['Tu ficha ya está. ¿Abrimos la primera escena?','Your token is ready. Shall we open the first scene?'],
 1:['¡Ya empezaste! Elegí un detalle que puedas ver: una puerta, una mesa, una ventana. Empezá por ahí.','You’ve started! Choose one thing you can see: a door, a table, a window. Start there.'],
 2:['Qué bueno que volviste. Si pasó un día, no pasa nada: seguí desde donde quedaste.','Good to see you again. If you missed a day, that’s OK. Pick up where you left off.'],
 3:['Una vuelta más. No tiene que salir como ayer: un detalle nuevo alcanza.','One more pass. It doesn’t have to be like yesterday. One new detail is enough.'],
};
function refreshPractice(){
 const here=view===s.day&&!s.done;
 const day=$('practiceDay');
 if($('practiceVoice').previousElementSibling!==day)$('practiceVoice').before(day);day.hidden=s.done;day.textContent=view>0?word('Día '+view,'Day '+view):word('La largada','The starting line');
 $('jumpPractice').toggleAttribute('data-return',!here&&!s.done);
 $('practiceGuide').hidden=guideSeen||!here||view>1;
 settings.hidden=false;
 const lines=welcomeTokens[view]||['Podés retomar desde esta casilla cuando quieras. No tenés que empezar de nuevo.','You can return to this tile whenever you want. You don’t have to start over.'];
 const voice=$('practiceVoice'), line=$('practiceBubble'), next=$('practiceNext');
 voice.hidden=!here;next.hidden=!here;
 if(!here)return;
 const art=sprites[s.avatar];
 if(art&&$('practiceAvatar').getAttribute('src')!==art)$('practiceAvatar').src=art;
 const words=word(lines[0],lines[1]);
 const label=(names[s.avatar]||'')+': '+words;
 if(line.textContent!==label)line.textContent=label;
 const advance=$('advance'),prompt=$('prompt');
 if(view===0){
  prompt.textContent=word('Empezás con una escena escrita en tu cuaderno, no en el juego. Abrí el día 1 para ver cómo.','You start with a scene in your notebook, not in the game. Open day 1 to see how.');
  next.textContent=word('Primero escribís. Después marcás el día como hecho.','Write first, then mark the day complete.');
  advance.textContent=word('Abrir la práctica del día 1','Open the day 1 practice');
 } else if(view===1||view===2){
  next.textContent=word('Tomate 12–15 minutos en tu cuaderno. Cuando termines, marcá este día como hecho.','Take 12–15 minutes in your notebook. When you finish, mark this day complete.');
  advance.textContent=word('Marcar día '+view+' como hecho','Mark day '+view+' complete');
 } else {
  next.textContent=word('Seguí la consigna de esta casilla. Los cofres suman a tu colección: no hace falta abrirlos para avanzar.','Follow the prompt for this tile. Chests are collectibles: you can advance without opening them.');
 }
 if(view>0&&!advance.disabled&&/^(avanzar(?:\s|$)|advance(?:\s|$)|marcar día|mark day|completar día|complete day)/i.test(advance.textContent.trim()))advance.textContent=word('Hice la práctica · avanzar','I did the practice · advance');
}
const renderBeforePractice=render;
render=function(){renderBeforePractice();refreshPractice();};
refreshPractice();`;
function gameWithPractice(html: string) {
  if (!html.includes('<div class="quick"') ||
      !html.includes('<section class="world" ') ||
      !html.includes('<section class="side" ') ||
      !html.includes('<p id="prompt"></p>') ||
      !html.includes('</script></html>')) return html;
  return html
    .replace('<div class="quick"', practiceBar + '<div class="quick"')
    .replace('<section class="world" ', '<section id="practiceBoard" tabindex="-1" class="world" ')
    .replace('<section class="side" ', '<section id="practicePanel" tabindex="-1" class="side" ')
    .replace('<p id="prompt"></p>', practicePanel+'<p id="prompt"></p>')
    .replace('</script></html>', '\n'+practiceScript+'\n</script></html>');
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ asset?: string[] }> }) {
  const parts = (await params).asset ?? [];
  const en = req.nextUrl.searchParams.get('lang') === 'en' || parts[0] === 'en.html';
  if (!hasRetoAccess(req.cookies.get(retoCookie)?.value)) {
    const launch = parts.length === 0 || (parts.length === 1 && ['index.html','en.html'].includes(parts[0]));
    const target = new URL(retoPath, req.nextUrl);
    if (launch) {
      target.searchParams.set('lang',en?'en':'es');
      target.searchParams.set('destino','registro');
    } else if(en) target.searchParams.set('lang','en');
    return NextResponse.redirect(target,{headers:noStore});
  }
  const key = parts.join('/') || (en ? 'en.html' : 'index.html');
  if (key === 'manual.pdf') {
    return new NextResponse(Uint8Array.from(Buffer.from(manualPdfBase64, 'base64')), {headers: {
      ...noStore, 'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Manual_de_juego_Un_dia_del_otro_lado_MPA.pdf"',
    }});
  }
  if (sheets[key]) return NextResponse.redirect(new URL(retoPath + '/material/' + sheets[key], req.nextUrl), {headers:noStore});
  const ownerTrack = isMpaMedia(key);
  if (!ownerTrack && !assets.test(key)) return new NextResponse(null,{status:404,headers:noStore});
  if (key.endsWith('.html') || ownerTrack) {
    const config=getRetoSecret();
    const id=config?readPlayerId(req.cookies.get(playerCookie)?.value,config.key):null;
    if(!id) {
      if(ownerTrack) return new NextResponse(null,{status:403,headers:noStore});
      return NextResponse.redirect(new URL(retoPath+'/registro?lang='+(en?'en':'es'),req.nextUrl),{headers:noStore});
    }
    if(!storeReady()) return new NextResponse(en?'Registration is not available right now.':'El registro no está disponible en este momento.',{status:503,headers:noStore});
    {
      try {
        const roster=await readJSON<{players:Array<{id:string;inactive?:boolean}>}>((isGooglePreview()?pilotPrefix:'mpa-reto-2027/v1/')+'registry.json');
        {
          const player=roster?.value.players.find(p=>p.id===id);
          // Ficha que ya no existe (borrada o de antes de la mudanza): vuelve a crear la suya.
          if(!player){
            const again=NextResponse.redirect(new URL(retoPath+'/registro?lang='+(en?'en':'es'),req.nextUrl),{headers:noStore});
            again.cookies.set(playerCookie,'',{path:retoPath,maxAge:0});
            return again;
          }
          if(player.inactive) return new NextResponse(en?'This token is on pause. Ask the organizer to reactivate it.':'Esta ficha está pausada. Pedile a la administradora que la reactive.',{status:403,headers:noStore});
          if(!await correoRegistrado(id)) {
            if(ownerTrack)return new NextResponse(null,{status:403,headers:noStore});
            return NextResponse.redirect(new URL(retoPath+'/registro?lang='+(en?'en':'es'),req.nextUrl),{headers:noStore});
          }
        }
      } catch {
        return new NextResponse(en?'Could not check your token. Please try again.':'No se pudo verificar tu ficha. Probá de nuevo.',{status:503,headers:noStore});
      }
    }
  }
  if (ownerTrack) return mpaSoundtrackResponse(req,key);
  const origin = process.env.MPA_RETO_NETLIFY_ORIGIN;
  const secret = process.env.MPA_GAME_ORIGIN_SECRET;
  if (!origin || !/^https:\/\/[a-z0-9-]+\.netlify\.app$/.test(origin) || !secret) return NextResponse.redirect(new URL(retoPath + '?juego=preparando' +(en?'&lang=en':''), req.nextUrl), {headers:noStore});
  // The original art files for Olas and Tufito were named the other way around.
  // Keep the public avatar IDs stable so saved tokens and each character's dialogue stay intact.
  const originKey = key === 'avatars/olas.png' ? 'avatars/tufito.png'
    : key === 'avatars/tufito.png' ? 'avatars/olas.png'
    : key;
  let upstream: Response;
  try {
    upstream = await fetch(origin + '/' + originKey, {
      headers: { 'x-mpa-game-origin':secret },
      redirect:'error', cache:'no-store', signal: AbortSignal.timeout(12000),
    });
  } catch {
    return new NextResponse(en?'Game temporarily unavailable.':'El juego no está disponible en este momento.',{status:503,headers:noStore});
  }
  if (!upstream.ok) return new NextResponse(null,{status:503,headers:noStore});
  const headers = new Headers(noStore);
  if (key.endsWith('.html')) {
    headers.set('Content-Type','text/html; charset=utf-8');
    headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'");
    let html=gameWithPractice(gameWithToken(gameForGroup(await upstream.text()))).replace(/avatars\/(olas|tufito)\.png/g,'avatars/$1.png?v=personajes-2').replace(/(<head[^>]*>)/i, '$1<base href="'+retoPath+'/jugar/">');
    html = addMpaSpiralBoard(html);
    html = addMpaCheckpointDice(html);
    html = html.replace('</head>', `<style id="mpa-play-shell-art">
body.mpa-play-shell{isolation:isolate}
body.mpa-play-shell::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(8,3,13,.61),rgba(8,3,13,.88)),url('/pulsus-agora-interior-v1.png') center 46%/cover no-repeat}
@media(max-width:600px){body.mpa-play-shell::before{background-position:center,53% center}}
</style></head>`);

    html = html.replace('</script></html>', () => '\n' + dailyLimitScript + '\n</script></html>');
    html = html.replace('</script></html>', () => '\n' + supportScript + '\n</script></html>');
    html = html.replace('</script></html>', () => '</script><script>' + themeAudioScript + '</script></html>');
    if(readCampusRole(req)==='architect'){
      const label=en?'Manage tokens and spots':'Administrar fichas y cupos';
      html=html.replace('<div class="practiceJumps">','<div class="practiceJumps"><details id="practiceArchitect"><summary>'+(en?'Organizer tools':'Herramientas de Arquitecta')+'</summary><a href="/admin-campus#registro-reto">'+label+' ↗</a></details>');
    }
    return new NextResponse(html,{headers});
  }
  headers.set('Content-Type', key.endsWith('.wav')?'audio/wav':'image/png');
  return new NextResponse(upstream.body,{headers});
}

