import { christmasSleighMarkup, christmasSleighStyles } from './christmas-sleigh';
const spiralMarkup = "<style>\n#mpaSpiralScenery .mpa-tide{animation:mpaTide 6.4s ease-in-out infinite;animation-delay:var(--wave-delay,0s)}\n#mpaSpiralScenery .mpa-surf-streak{animation:mpaSurfStreak 5s ease-in-out infinite;animation-delay:var(--wave-delay,0s)}\n#mpaSpiralScenery .mpa-gull-flight{animation:mpaGullFlight var(--flight,21s) linear infinite;animation-delay:var(--gull-delay,0s)}\n#mpaSpiralScenery .mpa-gull-wing{transform-box:fill-box;transform-origin:50% 100%;animation:mpaGullWing 2.1s ease-in-out infinite;animation-delay:var(--gull-delay,0s)}\n@keyframes mpaTide{0%,100%{transform:translateY(-29px);opacity:.18}35%{opacity:.86}60%{transform:translateY(13px);opacity:.72}83%{opacity:.22}}\n@keyframes mpaSurfStreak{0%,100%{transform:translate(-13px,-8px);opacity:.16}54%{transform:translate(15px,8px);opacity:.64}}\n@keyframes mpaGullFlight{0%{transform:translate(-64px,17px);opacity:0}12%,85%{opacity:.94}100%{transform:translate(556px,-44px);opacity:0}}\n@keyframes mpaGullWing{0%,45%,100%{transform:scaleY(1)}20%{transform:scaleY(.21)}}\n@media(prefers-reduced-motion:reduce){\n #mpaSpiralScenery :is(.mpa-tide,.mpa-surf-streak,.mpa-gull-flight,.mpa-gull-wing){animation:none}\n #mpaSpiralScenery .mpa-gull-flight{transform:translateX(var(--still-x,126px));opacity:.8}\n}</style>\n<style>\n#practiceBoard.spiral-active .mpa-only-classic-art{display:none!important}#angle[data-spiral-redundant]{display:none!important}\n#mpaSpiral[hidden]{display:none!important}\n#mpaSpiral{width:100%;box-sizing:border-box;padding:clamp(.45rem,2.5vw,1rem);min-width:0;color:#efe7ed}\n#mpaSpiral .spiral-toolbar .keyboard-tool:not(:focus-visible){position:absolute;clip-path:inset(50%);inline-size:1px;block-size:1px;min-height:0;padding:0;overflow:hidden;white-space:nowrap} #mpaSpiral .spiral-toolbar{display:flex;gap:.35rem .55rem;flex-wrap:wrap;align-items:center;margin:.25rem 0 .55rem}\n#mpaSpiral .spiral-toolbar button,#mpaSpiralCommit,#mpaLegacySwitch{min-height:44px;padding:.4rem .62rem;border:1px solid #8d7156;border-radius:.6rem;background:#392742;color:#ead2df;font:650 .84rem/1.2 system-ui,sans-serif;cursor:pointer}\n#mpaSpiral .spiral-toolbar button[aria-pressed=true]{background:#563550;border-color:#c19991;color:#fff1ee}\n#mpaSpiral button:focus-visible,#mpaLegacySwitch:focus-visible,#mpaSpiral svg [tabindex]:focus-visible{outline:2px solid #e7c5eb;outline-offset:3px} #mpaSpiral svg [tabindex]:focus-visible{outline:none}#mpaSpiral svg .spiral-tile:focus-visible .spiral-top{stroke:#fff0dd;stroke-width:3.2}#mpaSpiral svg [data-spiral-player=self]:focus-visible .spiral-token-ring{stroke:#f7e6ff;stroke-width:3.4}\n#mpaSpiral h2{margin:.1rem .2rem .35rem;font:650 clamp(1.2rem,5vw,1.8rem)/1.15 Georgia,serif;color:#ebd2df}\n#mpaSpiral p{margin:.28rem .2rem .4rem;font:.84rem/1.4 system-ui,sans-serif;color:#e8d5ec}\n#mpaSpiral .spiral-canvas{position:relative;min-width:0;border-radius:.75rem;overflow:hidden;border:1px solid #927098;background:#20162e;isolation:isolate;}\n#mpaSpiral .spiral-canvas svg{display:block;width:100%;height:auto;aspect-ratio:1.2;touch-action:pan-y;overflow:hidden;user-select:none;cursor:grab;-webkit-user-select:none}\n#mpaSpiralScenery{position:absolute;inset:0;z-index:-1;pointer-events:none}#mpaSpiralScenery svg{height:100%;width:100%;aspect-ratio:auto}#mpaSpiral .spiral-canvas>svg{z-index:1}#mpaSpiral svg:active{cursor:grabbing}\n#mpaSpiral svg [data-spiral-day]{cursor:pointer}\n#mpaSpiral svg text{pointer-events:none;font-family:system-ui,sans-serif;paint-order:stroke;stroke-width:2px;stroke:#201628;stroke-linejoin:round}\n#mpaSpiral svg .spiral-day-number{stroke:none;letter-spacing:.015em}\n#mpaSpiral svg .spiral-player{pointer-events:none}\n#mpaSpiral svg .spiral-tile:hover .spiral-top,#mpaSpiral svg .spiral-tile:focus .spiral-top{stroke:#efd5ef;stroke-width:2.4}\n#mpaSpiral .spiral-status{min-height:1.6em;margin-top:.45rem}\n#mpaSpiral .spiral-status strong{color:#efc9ea}\n#mpaLegacySwitch{margin:.15rem .85rem .65rem}\n@media(max-width:430px){#mpaSpiral .spiral-toolbar button{font-size:.79rem;padding:.35rem .49rem}#mpaSpiral svg{aspect-ratio:1.05}}\n\n#mpaSpiral svg .spiral-player[data-spiral-player=\"self\"]{pointer-events:all;cursor:grab;touch-action:none}\n#mpaSpiral svg .spiral-player[data-spiral-player=\"self\"]:active,#mpaSpiral .spiral-canvas.is-moving{cursor:grabbing}\n#mpaSpiral .spiral-move-destination .spiral-top{stroke:#efd1ef;stroke-width:2.8}\n#mpaSpiral .spiral-ghost{width:46px;height:46px;position:absolute;z-index:3;pointer-events:none;transform:translate(-50%,-80%);filter:drop-shadow(0 0 8px #d3a3e3);object-fit:contain}\n#mpaSpiral .spiral-ghost[hidden],#mpaSpiralCommit[hidden]{display:none!important}\n#mpaSpiralMove{min-inline-size:10rem}#mpaSpiral .spiral-actions{margin:.3rem 0}#mpaSpiralCommit:not([hidden]){background:linear-gradient(115deg,#583552,#784668,#5f3b58);border-color:#dcafd2;color:#fff2fc}\n#mpaSpiral .spiral-move-note{color:#f1cce7;font-weight:650;min-height:1.5em;margin:.25rem .2rem}\n#mpaSpiral .spiral-milestone{transform-box:fill-box;transform-origin:center;animation:mpaSpiralPulse .93s ease-out both} @keyframes mpaSpiralPulse{0%{opacity:.98;transform:scale(.66)}100%{opacity:0;transform:scale(1.65)}}\n@media(prefers-reduced-motion:reduce){#mpaSpiral .magic-arc,#mpaSpiral .magic-dust{animation:none}}\n\n#mpaSpiralScenery .mpa-nebula-breathe{animation:mpaNebula 18s ease-in-out infinite alternate}\n#mpaSpiralScenery .mpa-scene-glint{animation:mpaGlint var(--pace,9s) ease-in-out infinite;animation-delay:var(--delay,0s)}\n#mpaSpiralScenery .mpa-scene-meteor{opacity:0;animation:mpaMeteor var(--pace,23s) linear infinite;animation-delay:var(--delay,0s)}\n#mpaSpiralScenery .mpa-scene-snow{opacity:0;animation:mpaSnow var(--pace,18s) linear infinite;animation-delay:var(--delay,0s)}\n#mpaSpiralScenery .mpa-ocean-light{animation:mpaOcean var(--pace,8s) ease-in-out infinite alternate;animation-delay:var(--delay,0s)}\n#mpaSpiral .mpa-arrival-star{transform-box:fill-box;transform-origin:center;animation:mpaArrival .7s ease-out both}\n@keyframes mpaNebula{from{opacity:.65}to{opacity:1}}\n@keyframes mpaGlint{0%,100%{opacity:.19}45%{opacity:.72}70%{opacity:.36}}\n@keyframes mpaMeteor{0%,66%{opacity:0;transform:translate(20px,-12px)}71%{opacity:.78}78%,100%{opacity:0;transform:translate(-112px,64px)}}\n@keyframes mpaSnow{0%{opacity:0;transform:translate(0,-22px)}14%,77%{opacity:.57}100%{opacity:0;transform:translate(24px,112px)}}\n@keyframes mpaOcean{from{opacity:.10;transform:translate(-6px,1px)}to{opacity:.59;transform:translate(9px,-1px)}}\n@keyframes mpaArrival{0%{opacity:0;transform:translateY(5px) scale(.42)}27%{opacity:.9}100%{opacity:0;transform:translateY(-20px) scale(1.25)}}\n@media(prefers-reduced-motion:reduce){\n #mpaSpiralScenery .mpa-nebula-breathe,#mpaSpiralScenery .mpa-scene-glint,#mpaSpiralScenery .mpa-scene-meteor,#mpaSpiralScenery .mpa-scene-snow,#mpaSpiralScenery .mpa-ocean-light,#mpaSpiral .mpa-arrival-star{animation:none!important}\n}\n\n#mpaSpiralScenery .mpa-float-gold,#mpaSpiralScenery .mpa-float-rose{animation:mpaFloatRelic 15s ease-in-out infinite alternate;pointer-events:none}\n#mpaSpiralScenery .mpa-float-rose{animation-duration:21s;animation-delay:-7s;animation-direction:alternate-reverse}\n@keyframes mpaFloatRelic{from{transform:translate(0,3px)}to{transform:translate(5px,-7px)}}\n@media(prefers-reduced-motion:reduce){\n #mpaSpiralScenery .mpa-float-gold,#mpaSpiralScenery .mpa-float-rose{animation:none!important}\n}\n\n#mpaSpiralScenery .mpa-celestial-orbit{animation:mpaOrbitPulse 16s ease-in-out infinite alternate}\n#mpaSpiral .mpa-wand-tip{animation:mpaWandGlow 3.8s ease-in-out infinite alternate}\n@keyframes mpaOrbitPulse{from{opacity:.45}to{opacity:.83}}\n@keyframes mpaWandGlow{from{opacity:.67}to{opacity:1}}\n@media(prefers-reduced-motion:reduce){#mpaSpiralScenery .mpa-celestial-orbit,#mpaSpiral .mpa-wand-tip{animation:none!important}}\n\n#mpaSpiralScenery .mpa-evigila-drift{animation:mpaEvigilaDrift 23s ease-in-out infinite alternate}\n#mpaSpiralScenery .mpa-float-medallion{animation:mpaRelicDrift 19s ease-in-out infinite alternate;animation-delay:-8s}\n@keyframes mpaEvigilaDrift{from{opacity:.78;transform:translate(-3px,2px)}to{opacity:1;transform:translate(7px,-5px)}}\n@keyframes mpaRelicDrift{from{transform:translate(0,4px)}to{transform:translate(-4px,-7px)}}\n@media(prefers-reduced-motion:reduce){#mpaSpiralScenery .mpa-evigila-drift,#mpaSpiralScenery .mpa-float-medallion{animation:none!important}}\n#mpaSpiralScenery .mpa-chess-focus{animation:mpaChessFocus 11.4s ease-in-out infinite}#mpaSpiralScenery .mpa-chess-touch{animation:mpaChessTouch 11.4s ease-in-out infinite}#mpaSpiralScenery .mpa-chess-charge{animation:mpaChessCharge 11.4s ease-in-out infinite}\n@keyframes mpaChessFocus{0%,100%{opacity:.33}24%{opacity:.92}44%{opacity:.5}66%{opacity:.65}82%{opacity:.36}}\n@keyframes mpaChessTouch{0%,33%,100%{opacity:.20}56%{opacity:.95}74%{opacity:.42}}\n@keyframes mpaChessCharge{0%,14%{stroke-dashoffset:1;opacity:0}29%{opacity:.64}52%{stroke-dashoffset:0;opacity:.94}72%,100%{stroke-dashoffset:0;opacity:0}}\n@media(prefers-reduced-motion:reduce){#mpaSpiralScenery .mpa-chess-focus,#mpaSpiralScenery .mpa-chess-touch,#mpaSpiralScenery .mpa-chess-charge{animation:none!important}.mpa-chess-charge{opacity:0}}\n\n" + christmasSleighStyles + "\n#mpaSpiralScenery>.mpa-cosmos-film{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 47%;mix-blend-mode:screen;opacity:.55;pointer-events:none}\n@media(prefers-reduced-motion:reduce){#mpaSpiralScenery>.mpa-cosmos-film{display:none}}\n#mpaSpiralScenery>.mpa-chess-wallpaper{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;overflow:hidden;pointer-events:none;opacity:.9;mask-image:radial-gradient(ellipse 75% 79% at 50% 44%,#000 52%,rgba(0,0,0,.85) 72%,transparent 100%)}\n#mpaSpiralScenery>.mpa-cosmos-film{opacity:.25}\n\n#mpaSpiralScenery>.mpa-chess-wallpaper,#mpaSpiralScenery>.mpa-chess-motion{opacity:.48;filter:blur(1px) saturate(.91)}\n#mpaSpiralScenery>.mpa-chess-motion{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;pointer-events:none;opacity:0;mask-image:radial-gradient(ellipse 75% 79% at 50% 44%,#000 52%,rgba(0,0,0,.85) 72%,transparent 100%)}\n#mpaSpiralScenery>.mpa-chess-motion[data-playing=true]{opacity:.48}\n#mpaSpiralScenery>.mpa-chess-motion[data-playing=true]+.mpa-chess-wallpaper{filter:none;mask-image:none}\n#mpaSpiralScenery>.mpa-chess-motion[data-playing=true]+.mpa-chess-wallpaper .mpa-chess-source{opacity:0}\n@media(prefers-reduced-motion:reduce){#mpaSpiralScenery>.mpa-chess-motion{display:none}#mpaSpiralScenery>.mpa-chess-motion[data-playing=true]+.mpa-chess-wallpaper .mpa-chess-source{opacity:1}}\n\n#mpaSpiralScenery>.mpa-world-orbs{position:absolute;inset:0;pointer-events:none}\n#mpaSpiralScenery .mpa-world-orb{position:absolute;width:clamp(40px,12%,111px);height:auto;object-fit:contain;pointer-events:none;user-select:none;animation:mpaWorldOrbHover 13s ease-in-out infinite;filter:drop-shadow(0 0 .45rem #c490a58a)}\n#mpaSpiralScenery .mpa-world-orb-gold{left:5%;top:20%;opacity:.72}\n#mpaSpiralScenery .mpa-world-orb-rose{right:4%;bottom:13%;width:clamp(36px,10%,93px);opacity:.57;animation-duration:17s;animation-delay:-5s;filter:drop-shadow(0 0 .55rem #c772ae9c)}\n#mpaSpiral .mpa-wand-art{filter:drop-shadow(0 .8px .85px #1a101ecc) drop-shadow(0 0 1.5px #98557f83)}\n@keyframes mpaWorldOrbHover{0%,100%{transform:translate3d(0,5px,0) rotate(-5deg)}50%{transform:translate3d(9px,-10px,0) rotate(5deg)}}\n@media(max-width:480px){#mpaSpiralScenery .mpa-world-orb-gold{left:3%;top:17%}#mpaSpiralScenery .mpa-world-orb-rose{right:3%;bottom:12%}}\n@media(prefers-reduced-motion:reduce){#mpaSpiralScenery .mpa-world-orb{animation:none}}\n\n</style>\n<section id=\"mpaSpiral\" aria-labelledby=\"mpaSpiralHeading\">\n <h2 id=\"mpaSpiralHeading\"></h2>\n <p id=\"mpaSpiralGuide\"></p>\n <div class=\"spiral-toolbar\" aria-label=\"Cámara\">\n  <button type=\"button\" id=\"mpaSpiralFull\" aria-pressed=\"true\"></button>\n  <button type=\"button\" id=\"mpaSpiralOwn\" aria-pressed=\"false\"></button>\n  <button type=\"button\" class=\"keyboard-tool\" id=\"mpaSpiralLeft\"></button>\n  <button type=\"button\" class=\"keyboard-tool\" id=\"mpaSpiralRight\"></button>\n  <button type=\"button\" class=\"keyboard-tool\" id=\"mpaSpiralMove\" aria-pressed=\"false\"></button>\n  <button type=\"button\" id=\"mpaSpiralHelp\"></button>\n </div>\n <div class=\"spiral-canvas\"><div id=\"mpaSpiralScenery\" aria-hidden=\"true\"></div><svg id=\"mpaSpiralSvg\" xmlns=\"http://www.w3.org/2000/svg\"></svg><img id=\"mpaSpiralGhost\" class=\"spiral-ghost\" alt=\"\" hidden></div>\n <div class=\"spiral-actions\"><button type=\"button\" id=\"mpaSpiralCommit\" hidden></button></div>\n <p class=\"spiral-move-note\" id=\"mpaSpiralMoveNote\" role=\"status\"></p>\n <p class=\"spiral-status\" id=\"mpaSpiralStatus\" role=\"status\"></p>\n</section>\n<button id=\"mpaLegacySwitch\" type=\"button\" aria-expanded=\"false\"></button>";

const spiralProgram = String.raw`
const christmasSleighMarkup=${JSON.stringify(christmasSleighMarkup)};
(function mountMpaSpiral(){
const board=document.getElementById('practiceBoard');
if(!board||board.querySelector('#mpaSpiral'))return;
board.insertAdjacentHTML('beforeend',${JSON.stringify(spiralMarkup)});
const byId=id=>document.getElementById(id), panel=byId('mpaSpiral'), svg=byId('mpaSpiralSvg'), status=byId('mpaSpiralStatus');
const full=byId('mpaSpiralFull'), own=byId('mpaSpiralOwn'), left=byId('mpaSpiralLeft'), right=byId('mpaSpiralRight'), fallback=byId('mpaLegacySwitch');
const tx=(es,en)=>word(es,en), attr=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const moveButton=byId('mpaSpiralMove'), commitButton=byId('mpaSpiralCommit'), moveNote=byId('mpaSpiralMoveNote'), helpButton=byId('mpaSpiralHelp'), ghost=byId('mpaSpiralGhost'), canvas=svg.parentElement;
let moveMode=false, observedDay=null, advanceEffect=null, hadPointer=0;
helpButton.hidden=typeof openHelp!=='function';helpButton.textContent=tx('Pedir ayuda','Ask for help');helpButton.onclick=()=>{if(typeof openHelp==='function')openHelp()};
svg.setAttribute('aria-label',tx('Tablero en espiral, del día uno al veintisiete','Spiral board, from day one to day twenty-seven'));
panel.querySelector('.spiral-toolbar').setAttribute('aria-label',tx('Controles de cámara','Camera controls'));
byId('mpaSpiralHeading').textContent=tx('El camino en espiral','The spiral path');
byId('mpaSpiralGuide').textContent=tx('Tocá tu ficha para moverla. Arrastrá el fondo para girar.','Tap your token to move it. Drag the scenery to turn.');
full.textContent=tx('Tablero','Board');own.textContent=tx('Yo','Me');own.title=tx('Ver desde mi punto de vista','See from my point of view');
left.textContent=tx('Girar a la izquierda','Turn left');right.textContent=tx('Girar a la derecha','Turn right');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), width=83, scaleY=54, tilt=.91;
const xy=[[-3.308,3.246],[-3.673,2.036],[-4.021,0.884],[-4.02,-0.315],[-3.668,-1.455],[-2.989,-2.439],[-2.04,-3.167],[-0.912,-3.56],[0.287,-3.568],[1.416,-3.182],[2.347,-2.436],[2.961,-1.407],[3.164,-0.233],[2.915,0.937],[2.239,1.917],[1.228,2.548],[0.042,2.704],[-1.09,2.332],[-1.928,1.492],[-2.265,0.353],[-1.983,-0.8],[-1.126,-1.618],[0.041,-1.789],[1.052,-1.19],[1.357,-0.062],[0.661,0.857],[-0.46699999999999997,0.778],[0,0]];
let angle=-.26, mode='full', lastPick=null, legacy=false, gesture=null, didDrag=false, frame=0, previousMarkup='';
const palettes={
 regular:{faces:['#6d4098','#9d3e70','url(#mpaSpiralMetal)'],sides:['#503273','#713053','#705b3d'],edges:['#976bb7','#cf77a4','#e0cdb3'],start:'#3b835f',deck:'#341c45',trail:'#ccac91'},
 christmas:{faces:['#6d4098','#a13f72','url(#mpaSpiralMetal)'],sides:['#3c2d61','#672342','#6f583c'],edges:['#aa8ccc','#d389b0','#eddfcb'],start:'#347e5f',deck:'#283044',trail:'#d4b4ac'},
 beach:{faces:['#655098','#9e406e','url(#mpaSpiralMetal)'],sides:['#3f3a73','#6c2f55','#725b40'],edges:['#a996d7','#d990b2','#e6ccaa'],start:'#328572',deck:'#394864',trail:'#dec2a7'}
};
let landscapeKey='';
function themeFrom(value, custom=false){
 const v=String(value??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(/(?:navid|christmas|snow)/.test(v))return 'christmas';
 if(/(?:playa|beach|summer)/.test(v))return 'beach';
 if(custom&&/^(regul(?:ar)?|classic|clasico|normal|default|original|bosque|forest|base|default|night)$/.test(v.trim()))return 'regular';
 return null;
}
let clickedTheme=null;
function registerTheme(e){
 const element=e.target.closest?.('button,option,input,select,[role="option"],[data-theme],[data-skin]');
 if(!element)return;
 const initial=[element.value,element.dataset?.theme,element.dataset?.mode,element.dataset?.skin,element.getAttribute('aria-label'),element.title,element.textContent];
 const name=initial.map(v=>themeFrom(v,true)).find(Boolean);
 if(name)clickedTheme=name;
 requestAnimationFrame(queueDraw);
}
document.addEventListener('change',registerTheme);
document.addEventListener('click',registerTheme);
function selectedTheme(){
 const season=typeof s.season==='string'?s.season:'';if(season==='normal')return 'regular';if(season==='xmas')return 'christmas';if(season==='beach')return 'beach';
 const options=[...document.querySelectorAll('select, [data-theme][aria-pressed="true"], [data-skin][aria-pressed="true"], [role="option"][aria-selected="true"],input[type="radio"]:checked')].filter(n=>!n.closest('#mpaSpiral'));
 for(const n of options){
  for(const value of [n.value,n.selectedOptions?.[0]?.textContent,n.dataset.theme,n.dataset.skin]){const k=themeFrom(value,true);if(k)return k;}
 }
 if(clickedTheme)return clickedTheme;
 for(const node of [board,document.body,document.documentElement]){
  for(const value of [node.dataset.theme,node.dataset.skin,node.dataset.world,node.className]){const k=themeFrom(value,true);if(k)return k;}
 }
 try{const k=themeFrom(s.theme??s.skin??s.landscape??s.scene,true);if(k)return k;}catch{}
 return 'regular';
}
if(typeof MutationObserver==='function')for(const node of [board,document.body,document.documentElement])new MutationObserver(queueDraw).observe(node,{attributes:true,attributeFilter:['class','data-theme','data-skin','data-world']});
function legacyArtwork(){
 const matches=[...board.querySelectorAll('svg')].filter(n=>!n.closest('#mpaSpiral')&&Array.from(n.querySelectorAll('text')).filter(t=>/^\s*(?:[1-9]|1\d|2[0-7])\s*$/.test(t.textContent??'')).length>=4);
 for(const node of matches)node.classList.add('mpa-only-classic-art');
 const old=matches.find(n=>n.parentElement===board)??matches[0];
 if(old&&old.parentElement===board&&old.nextElementSibling!==panel)old.after(panel);
}
function ambientScenery(theme){
 const delay=(n,pace)=>' style="--pace:'+pace+'s;--delay:-'+n+'s"';
 if(theme==='christmas')return '<g aria-hidden="true">'+Array.from({length:18},(_,i)=>
  '<circle class="mpa-scene-snow"'+delay((i*7)%23,15+i%8)+' cx="'+((i*103+43)%501)+'" cy="'+((i*71+54)%574)+'" r="'+(.65+i%4*.28)+'" fill="'+(i%4?'#f3eafb':'#eed8e3')+'"/>'
 ).join('')+'</g>';
 if(theme==='beach')return '';
 return '<g aria-hidden="true">'+[[45,144],[124,108],[168,179],[213,139],[296,183],[357,111],[448,138],[477,196],[79,297],[432,339],[361,406],[151,457],[458,509],[94,548]].map(([x,y],i)=>
  '<path class="mpa-scene-glint"'+delay((i*3.7)%11,7+i%5)+' d="M'+(x-3)+' '+y+'h6M'+x+' '+(y-3)+'v6" fill="none" stroke="'+(i%2?'#f0ceec':'#ddcafa')+'" stroke-width=".82" opacity=".29"/>'
 ).join('')+'<g fill="none" stroke-linecap="round"><path class="mpa-scene-meteor"'+delay(10,23)+' d="M452 45l-39 23" stroke="#f6d8f4" stroke-width="1.17"/><path class="mpa-scene-meteor"'+delay(15,31)+' d="M266 75l-27 16" stroke="#c7bbf8" stroke-width=".88"/></g></g>';
}

function caribbeanScenery(){
 const shore='M-32 562C72 549 126 494 225 506S369 544 538 463';
 const gulls=[[187,1.12,22,-6,121],[211,.71,22,-4.2,78],[153,.83,29,-17,346]].map(([y,g,t,d,x])=>
  '<g transform="translate(0 '+y+')"><g class="mpa-gull-flight" style="--flight:'+t+'s;--gull-delay:'+d+'s;--still-x:'+x+'px"><g transform="scale('+g+')"><path d="M-4 1Q2 0 8 3l-5 2-8-2Z" fill="#fff3e8"/><path class="mpa-gull-wing" d="M0 2Q-6-12-21-8Q-11-8-5 2L0 4Q11-9 22-6Q13-5 6 4Z" fill="#fff9ef" stroke="#46546d" stroke-width="1.3" stroke-linejoin="round"/><path d="M7 3l4 1-4 1Z" fill="#dcaf89"/></g></g></g>'
 ).join('');
 const ripples=[[35,321,71],[324,300,118],[279,403,102],[22,453,97],[381,438,59],[181,354,91],[43,391,46]].map(([x,y,w],i)=>
  '<path class="mpa-surf-streak" style="--wave-delay:-'+(i*.91)+'s" d="M'+x+' '+y+'q'+w*.46+' -5 '+w+' 0" fill="none" stroke="#d1fcef" stroke-width="'+(1.3+i%3*.5)+'" stroke-linecap="round" opacity=".42"/>'
 ).join('');
 return '<defs><linearGradient id="mpaCaribSky" x2="0%" y2="100%"><stop stop-color="#5065a8"/><stop offset=".38" stop-color="#80bac8"/><stop offset=".76" stop-color="#f3b69e"/><stop offset="1" stop-color="#ffe0b7"/></linearGradient><linearGradient id="mpaCaribSea" x2="23%" y2="100%"><stop stop-color="#236a8c"/><stop offset=".38" stop-color="#168a9d"/><stop offset=".74" stop-color="#35bfa9"/><stop offset="1" stop-color="#a7dec6"/></linearGradient><linearGradient id="mpaCaribSand" x2="0%" y2="100%"><stop stop-color="#ecd2a6"/><stop offset="1" stop-color="#b57e75"/></linearGradient><radialGradient id="mpaCaribSun"><stop stop-color="#fff2c5" stop-opacity=".86"/><stop offset="1" stop-color="#ffe4b6" stop-opacity="0"/></radialGradient></defs>'
 +'<rect width="500" height="321" fill="url(#mpaCaribSky)"/><circle cx="380" cy="209" r="113" fill="url(#mpaCaribSun)"/><circle cx="380" cy="209" r="32" fill="#ffe9c6" opacity=".69"/><path d="M-12 226Q55 214 117 224T238 223M280 231Q345 219 406 229T530 225" fill="none" stroke="#ffe5dc" stroke-width="6" opacity=".37"/><rect y="267" width="500" height="408" fill="url(#mpaCaribSea)"/><path d="M0 270Q42 246 66 257T125 267Q156 256 183 271H0Z" fill="#4c6686" opacity=".74"/>'
 +ripples+'<path d="'+shore+'L538 675H-32Z" fill="url(#mpaCaribSand)"/><path d="'+shore+'" fill="none" stroke="#9fd9b5" stroke-width="14" opacity=".65"/>'
 +'<g class="mpa-tide" opacity=".69"><path d="'+shore+'" fill="none" stroke="#c7f7df" stroke-width="13" opacity=".45"/><path d="'+shore+'" fill="none" stroke="#fff7e5" stroke-width="4"/><path d="'+shore+'" fill="none" stroke="#fff9ed" stroke-width="7" stroke-dasharray="2 7 4 15" stroke-linecap="round" opacity=".65"/></g>'
 +'<path class="mpa-tide" style="--wave-delay:-2.7s" d="'+shore+'" fill="none" stroke="#dbfdeb" stroke-width="2.4" opacity=".34"/>'
 +gulls;
}

function drawScenery(theme){
 if(theme===landscapeKey)return;
 landscapeKey=theme;
 const base=byId('mpaSpiralScenery'), winter=theme==='christmas', coast=theme==='beach';
 canvas.dataset.realm=theme;
 const colors=winter?['#b5a3df','#d98ba8']:coast?['#5adbcb','#f7a584']:['#a671e1','#dd77ba'];
 const specks=Array.from({length:66},(_,i)=>{
  const x=(i*73+16)%501,y=(i*113+11)%675,r=i%9===0?2.15:.75+(i%3)*.27, a=i%7===0?.73:.19+(i%4)*.076;
  return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(winter?'#eff5ff':i%5===0?colors[1]:'#eadefb')+'" opacity="'+a+'"/>';
 }).join('');
 const defs='<defs><radialGradient id="mpaFieldGlow"><stop stop-color="'+colors[0]+'" stop-opacity="'+(coast?.31:.59)+'"/><stop offset="1" stop-color="'+colors[1]+'" stop-opacity="0"/></radialGradient><radialGradient id="mpaFieldVignette"><stop offset=".46" stop-color="#12091e" stop-opacity="0"/><stop offset="1" stop-color="#130b20" stop-opacity=".56"/></radialGradient><linearGradient id="mpaCosmos" x2=".83" y2="1"><stop stop-color="#100c29"/><stop offset=".48" stop-color="#36224f"/><stop offset="1" stop-color="#120e2a"/></linearGradient><linearGradient id="mpaAurora"><stop stop-color="'+colors[0]+'" stop-opacity="0"/><stop offset=".58" stop-color="'+colors[0]+'" stop-opacity=".68"/><stop offset="1" stop-color="'+colors[1]+'" stop-opacity="0"/></linearGradient></defs>';
 let original=typeof landscape==='function'?landscape(false).replace(/id="([^"]+)"/g,(_,id)=>'id="mpa-native-'+id+'"').replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#mpa-native-'+id+')'):'<rect width="500" height="675" fill="#22182f"/>';
 let detail='', foreground='';
 if(winter){
   detail='<path d="M-50 132Q96 62 194 114T531 68M-18 155Q121 92 259 135T555 92" fill="none" stroke="url(#mpaAurora)" stroke-width="33" opacity=".4"/><circle cx="414" cy="151" r="155" fill="url(#mpaFieldGlow)"/>'+specks;
   for(const [x,y,g] of [[25,371,1.08],[463,430,1.15],[53,486,.74],[410,513,.79]]){
    detail+='<g transform="translate('+x+' '+y+') scale('+g+')"><path d="M0 75V6M-4 6H4" stroke="#392a47" stroke-width="3"/><path d="M-21 67L0 9l21 58H10l17 27h-54l16-27Z" fill="#314b5d" stroke="#afabce" stroke-width="1"/><path d="M-25 88l13-21-6 3M-11 49L0 9l12 41" fill="none" stroke="#e8dbf2" stroke-width="2.6"/>'+Array.from({length:7},(_,i)=>'<circle cx="'+((i*17)%33-16)+'" cy="'+(45+i*7)+'" r="2.15" fill="'+(i%2?'#eed0ae':'#e98ab1')+'"/>').join('')+'</g>';
   }
 } else if(coast){
   original='';
   detail=caribbeanScenery();
   if(typeof palm==='function')detail+=palm(19,489,1.8,1,.9)+palm(484,492,1.6,-1,.94)+palm(432,594,1.15,-1,.85);
 } else {
   original='<defs><radialGradient id="mpaSupernova"><stop stop-color="#fff9e5"/><stop offset=".05" stop-color="#ffdcb7"/><stop offset=".17" stop-color="#ffa1d1" stop-opacity=".76"/><stop offset=".46" stop-color="#aa5ae2" stop-opacity=".43"/><stop offset="1" stop-color="#763fc1" stop-opacity="0"/></radialGradient><radialGradient id="mpaDeepNebula"><stop stop-color="#e486cc" stop-opacity=".69"/><stop offset=".36" stop-color="#955adb" stop-opacity=".47"/><stop offset="1" stop-color="#382668" stop-opacity="0"/></radialGradient><linearGradient id="mpaNebulaRibbon" x1="0%" y1="85%" x2="100%" y2="15%"><stop stop-color="#e875b8" stop-opacity="0"/><stop offset=".3" stop-color="#925be3" stop-opacity=".52"/><stop offset=".58" stop-color="#ff9dc5" stop-opacity=".64"/><stop offset=".82" stop-color="#c1a8ff" stop-opacity=".53"/><stop offset="1" stop-color="#e8c5ff" stop-opacity="0"/></linearGradient></defs><rect width="500" height="675" fill="url(#mpaCosmos)"/><ellipse cx="287" cy="351" rx="290" ry="190" transform="rotate(-35 287 351)" fill="url(#mpaDeepNebula)"/><ellipse cx="143" cy="481" rx="173" ry="137" fill="url(#mpaDeepNebula)" opacity=".82"/><path d="M-55 524Q77 491 158 420T322 303Q398 271 437 233T578 122" fill="none" stroke="url(#mpaNebulaRibbon)" stroke-width="91" opacity=".45"/><path d="M-55 524Q77 491 158 420T322 303Q398 271 437 233T578 122" fill="none" stroke="url(#mpaNebulaRibbon)" stroke-width="36" opacity=".58"/>';
   foreground='<svg class="mpa-chess-wallpaper" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true" pointer-events="none"><defs><radialGradient id="mpaChessRose"><stop stop-color="#fff1f9"/><stop offset=".23" stop-color="#fbc5f4" stop-opacity=".87"/><stop offset=".55" stop-color="#d86dec" stop-opacity=".46"/><stop offset="1" stop-color="#9a56e1" stop-opacity="0"/></radialGradient><radialGradient id="mpaChessGold"><stop stop-color="#fff3de"/><stop offset=".30" stop-color="#f9d9a4" stop-opacity=".87"/><stop offset=".60" stop-color="#e59bc9" stop-opacity=".46"/><stop offset="1" stop-color="#a77aff" stop-opacity="0"/></radialGradient><linearGradient id="mpaChessArc" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#f1a3f5"/><stop offset=".55" stop-color="#a6a4ff"/><stop offset="1" stop-color="#fff1d2"/></linearGradient></defs>'
    +'<image class="mpa-chess-source" href="escena/mundo-evigila.webp" x="0" y="0" width="1920" height="1080"/>'
    +'<g class="mpa-chess-focus" opacity=".44" fill="url(#mpaChessRose)"><circle cx="844" cy="185" r="92"/><circle cx="1080" cy="187" r="92"/><circle cx="964" cy="48" r="72"/></g>'
    +'<path class="mpa-chess-charge" opacity="0" pathLength="1" stroke-dasharray=".3 .7" d="M1219 349Q1287 399 1354 507Q1332 552 1285 577L1243 658Q1187 698 1142 752Q1092 793 1036 819L958 885" fill="none" stroke="url(#mpaChessArc)" stroke-width="12" stroke-linecap="round"/>'
    +'<circle class="mpa-chess-touch" cx="958" cy="880" r="98" opacity=".42" fill="url(#mpaChessGold)"/></svg>';
   const medallion='<image class="mpa-float-medallion" href="escena/medallon-stray.webp" x="40" y="463" width="100" height="100" opacity=".23" preserveAspectRatio="xMidYMid meet" aria-hidden="true" pointer-events="none"/>';
   const sorcery='<g aria-hidden="true" class="mpa-celestial-orbit" fill="none" stroke-linecap="round"><path d="M-12 222Q32 165 74 184T154 139M357 564Q406 579 439 535T511 478" stroke="#f3c6ed" stroke-width="1.2" stroke-dasharray="2 7"/><g transform="translate(396 387) rotate(-26)" stroke="#edc2ed"><ellipse rx="76" ry="32" opacity=".63"/><ellipse rx="88" ry="38" opacity=".35"/><path d="M-76 0h15m122 0h15m-76-32v9m0 46v9" opacity=".75"/></g><path d="M95 548l38 44 38-35 30 38m-68-3 19 47" stroke="#d8b7ed" stroke-width=".85" opacity=".58"/><g fill="#fff0ef" stroke="none"><circle cx="95" cy="548" r="2.3"/><circle cx="133" cy="592" r="2.4"/><circle cx="171" cy="557" r="2.1"/><circle cx="201" cy="595" r="2.3"/><circle cx="152" cy="639" r="1.9"/></g></g>';
   const supernova='<g class="mpa-stellar-flare mpa-nebula-breathe" transform="translate(412 255)"><circle r="127" fill="url(#mpaSupernova)"/><g fill="none" stroke="#e7a6ea"><ellipse rx="84" ry="28" transform="rotate(-30)" opacity=".35"/><ellipse rx="104" ry="40" transform="rotate(-30)" opacity=".21"/><ellipse rx="110" ry="48" transform="rotate(-47)" opacity=".15"/></g><path d="M-65 0Q-10-4 0-47Q10-4 65 0Q10 4 0 47Q-10 4-65 0Z" fill="#fff2db" opacity=".90"/><circle r="7" fill="#fff9eb"/></g>';
   const starfield=Array.from({length:105},(_,i)=>{
    const x=(i*197+26)%500,y=119+(i*117+31)%453, bright=i%11===0;
    if(bright)return '<path d="M'+(x-4)+' '+y+'H'+(x+4)+' M'+x+' '+(y-4)+'V'+(y+4)+'" stroke="'+(i%2?'#eed9fa':'#fccce7')+'" stroke-width="1.15" opacity=".73"/>';
    return '<circle cx="'+x+'" cy="'+y+'" r="'+(.4+(i%4)*.22)+'" fill="'+(i%3?'#edd7fc':'#ffc0df')+'" opacity="'+(.26+i%4*.11)+'"/>';
   }).join('');
   detail=medallion+'<path d="M-60 494Q157 356 247 255T558 99M-44 550Q151 453 260 334T543 176" stroke="url(#mpaAurora)" stroke-width="55" opacity=".27" fill="none"/>'
    +'<ellipse cx="250" cy="358" rx="220" ry="139" transform="rotate(-31 250 358)" fill="none" stroke="#af83bc" stroke-width=".9" opacity=".45"/><ellipse cx="249" cy="359" rx="241" ry="152" transform="rotate(-31 249 359)" fill="none" stroke="#d5adae" stroke-width=".7" opacity=".33"/>'
    +'<g transform="translate(421 150)"><circle r="26" fill="#634478" stroke="#d7b5d1" stroke-opacity=".6"/><ellipse rx="45" ry="9" transform="rotate(-24)" fill="none" stroke="#e7bfdc" opacity=".6"/></g>'
    +'<g transform="translate(75 220)" fill="none" stroke="#e2c5da" stroke-opacity=".56"><circle r="44" stroke-dasharray="2 8"/><image href="mpa.png" x="-32" y="-32" width="64" height="64" opacity=".55"/></g>'
    +'<path d="M362 6l-26 56 18 8-45 62 14-44-18-5 23-50M127 344l-33 41 20 1-59 47 22-33-20-3 49-35M489 265l-25 25 7 10-48 36 22-27-11-9 22-20" fill="none" stroke="#e9ceff" stroke-width="2.2" opacity=".78"/>'+sorcery+supernova+starfield;
 }
 base.innerHTML='<svg viewBox="0 0 500 675" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+defs+original+detail+ambientScenery(theme)+'<rect width="500" height="675" fill="url(#mpaFieldVignette)"/></svg>'+(winter?christmasSleighMarkup:theme==='regular'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'<video class="mpa-cosmos-film" src="escena/mundo-evigila-motion.mp4?v=1" autoplay muted playsinline loop preload="metadata" disablepictureinpicture aria-hidden="true"></video><video class="mpa-chess-motion" src="escena/ajedrecista-motion.mp4?v=1" autoplay muted playsinline loop preload="metadata" disablepictureinpicture aria-hidden="true"></video>':'')+foreground+(theme==='regular'?'<div class="mpa-world-orbs" aria-hidden="true"><img class="mpa-world-orb mpa-world-orb-gold" src="escena/orbe-dorado.webp" alt="" draggable="false"><img class="mpa-world-orb mpa-world-orb-rose" src="escena/orbe-rosa.webp" alt="" draggable="false"></div>':'');
 const portraitMotion=base.querySelector?.('.mpa-chess-motion');
 if(portraitMotion){
   portraitMotion.muted=true;
   portraitMotion.addEventListener('playing',()=>{portraitMotion.dataset.playing='true';});
   portraitMotion.addEventListener('error',()=>{delete portraitMotion.dataset.playing;});
   portraitMotion.play()?.catch?.(()=>{});
 }
}
const flat=(x,y)=>{const c=Math.cos(angle),q=Math.sin(angle);return [width*(x*c-y*q),scaleY*(x*q+y*c)]};
function eye(){
 const d=clamp(Number(s.day)||0,0,27);
 const [x,y]=xy[d], adjacent=d===27?xy[26]:xy[d+1];
 const theta=Math.atan2((adjacent[1]-y)*(d===27?-1:1),(adjacent[0]-x)*(d===27?-1:1))+angle;
 const fx=Math.cos(theta),fy=Math.sin(theta);
 return {cx:x-fx*2.72,cy:y-fy*2.72,fx,fy,height:1.38+wave(d)};
}
function perspective(x,y,z=0){
 const c=eye(),dx=x-c.cx,dy=y-c.cy;
 const along=dx*c.fx+dy*c.fy;
 const height=c.height-z, depth=along*.914+height*.406;
 const lateral=-dx*c.fy+dy*c.fx;
 return {depth,x:248*lateral/Math.max(.45,depth),y:248*(height*.914-along*.406)/Math.max(.45,depth)};
}
function cameraScale(x,y,d=0) {
 if(mode!=='own')return 1;
 return clamp(5.4/Math.max(.45,perspective(x,y,wave(d)).depth),.31,2.33);
}
const project=(x,y,d=0)=>{
 if(mode!=='own'){const q=flat(x,y);return [q[0],q[1]-wave(d)*22];}
 const p=perspective(x,y,wave(d));
 return [p.x,p.y];
};
const dot=pair=>pair.map(x=>x.toFixed(1)).join(',');
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// Three connected waves; increasing along the tile order is still the only move.
const wave=d=>{
 const span=Math.min(2,Math.floor(d/9)), local=d-span*9;
 const crest=.5-.5*Math.cos(local*Math.PI*2/9);
 return crest*[.84,1.00,.90][span]+(d>25?(d-25)*.09:0);
};
function rim(corners,t=.14){
 const contour=[];
 for(let i=0;i<corners.length;i++){
  const c=corners[i],a=mix(c,corners[(i+3)%4],t),b=mix(c,corners[(i+1)%4],t);
  for(let j=0;j<=6;j++){
   const q=j/6,h=1-q;
   contour.push([h*h*a[0]+2*h*q*c[0]+q*q*b[0],h*h*a[1]+2*h*q*c[1]+q*q*b[1]]);
  }
 }
 const polygon=pts=>'M'+pts.map(dot).join('L')+'Z';
 const side=(depth)=>{
  const hi=contour.reduce((best,p,i)=>p[0]>contour[best][0]?i:best,0),lo=contour.reduce((best,p,i)=>p[0]<contour[best][0]?i:best,0);
  const front=[];
  for(let i=hi;;i=(i+1)%contour.length){front.push(contour[i]);if(i===lo)break;}
  return polygon(front.concat(front.slice().reverse().map(([x,y])=>[x,y+depth])));
 };
 return {top:polygon(contour),side,shadow:(depth)=>polygon(contour.map(([x,y])=>[x,y+depth]))};
}
const formatDay=d=>d===0?tx('Largada','Start'):tx('Día ','Day ')+d;
function players(){
 const my=remoteGroup.me;
 const result=(remoteGroup.others||[]).map(p=>({...p,mine:false}));
 if(my||s.name)result.push({...(my||{}),day:s.day,avatar:s.avatar,name:s.name||my?.name||tx('Tu ficha','Your token'),done:s.done,mine:true});
 return result.filter(p=>Number.isInteger(Number(p.day))&&Number(p.day)>=0&&Number(p.day)<=27);
}
function setStatus(d,list){
 const labels=list.filter(p=>Number(p.day)===d).map(p=>(p.mine?tx('Vos','You')+' · ':'')+(p.id?sharedPlayerLabel(p):p.name));
 status.replaceChildren();
 const heading=document.createElement('strong');heading.textContent=formatDay(d);status.append(heading);
 const wording=labels.length?' · '+labels.join(', '):tx(' · No hay fichas en esta casilla.',' · No tokens on this tile.');
 status.append(document.createTextNode(wording));
}
function tile(d,centers,groups,current,colors){
 const [u,v]=xy[d],[x,y]=centers[d];
 const phase=Math.max(0,Math.min(2,Math.floor(((Math.max(1,d)-1)%9)/3)));
 const target=moveMode&&d===destination(), selected=d===lastPick, me=d===current, open=d<=current, palette=d===0?colors.start:colors.faces[phase], accent=d===0?'#85bba3':colors.edges[phase];
 const corners=[[-tilt/2,-tilt/2],[tilt/2,-tilt/2],[tilt/2,tilt/2],[-tilt/2,tilt/2]].map(([a,b])=>project(u+a,v+b,d));
 const shell=rim(corners),upper=shell.top;
 const checkpoint=d>0&&d%3===0;
 const title=formatDay(d)+(checkpoint?tx(' · dado de las Casas',' · Houses die'):'')+(d===27?tx(' · centro',' · center'):'')+(me?tx(' · tu posición',' · your position'):'');
 let html='<g class="spiral-tile'+(target?' spiral-move-destination':'')+'" data-spiral-day="'+d+'" role="button" tabindex="0" aria-label="'+attr(title+(target?tx(' · próxima casilla',' · next tile'):''))+'"><title>'+attr(title)+'</title>';
 const scale=cameraScale(u,v,d), depth=mode==='own'?clamp(8.5+scale*4.0,9,17):12.5;
 const side=d===0?'#25533e':colors.sides[phase];
 html+='<path d="'+shell.shadow(depth+4.6)+'" fill="#130d1c" opacity=".64" pointer-events="none"/>';
 html+='<path d="'+shell.side(depth)+'" fill="'+side+'" stroke="#21152a" stroke-width="1" stroke-linejoin="round" pointer-events="none"/>';
 html+='<path class="spiral-top" d="'+upper+'" fill="'+palette+'" stroke="'+(me?'#ffe9d1':selected?'#efd7e8':accent)+'" stroke-linejoin="round" stroke-width="'+(selected||me?2.6:1.12)+'"/>';
 if(checkpoint){
  const [a,b,c,d0]=corners, trim=q=>mix([x,y],q,.89);
  const strokes=[1/3,2/3].map(t=>'M'+dot(trim(mix(a,b,t)))+'L'+dot(trim(mix(d0,c,t)))).join(' ');
  html+='<path class="spiral-checkpoint-sectors" data-checkpoint-sectors="3" d="'+strokes+'" fill="none" stroke="'+(phase===2?'#3f2939':'#eed2ef')+'" stroke-width="1.04" stroke-opacity=".48" stroke-linecap="round" pointer-events="none"/>';
  const p=corners.reduce((a,b)=>a[0]>b[0]?a:b), bx=x+(p[0]-x)*.54, by=y+(p[1]-y)*.51-3;
  const unlocked=Boolean(s.openedChests?.[d]);
  if(typeof chest==='function'){const size=mode==='own'?clamp(cameraScale(u,v,d)*.48,.38,1):.65;html+=chest(d,bx,by,size);if(typeof blackChest==='function')html+=blackChest(d,bx+18*size,by+5*size,size);}
  else html+='<g aria-hidden="true" transform="translate('+bx+' '+by+')" opacity="'+(unlocked?1:.8)+'"><path d="M-7 0v-3q0-4 4-4h6q4 0 4 4v3zM-7 0H7V7H-7z" fill="#392747" stroke="'+(unlocked?'#e3bd96':'#c3a9c7')+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 0v3" stroke="#d3b8d5" stroke-width="1.35"/></g>';
 }
 if(groupCount(groups[d])) {
   const badge=groups[d].length;
   html+='<circle cx="'+(x-18)+'" cy="'+(y+5)+'" r="7" fill="#2e2037"/><text x="'+(x-18)+'" y="'+(y+8.3)+'" text-anchor="middle" font-size="8" font-weight="750" fill="#f3deeb">'+badge+'</text>';
 }
 const topHeight=Math.max(...corners.map(q=>q[1]))-Math.min(...corners.map(q=>q[1]));
 const labelSize=d===0?clamp(topHeight*.32,6,11.2):mode==='own'?clamp(topHeight*.46,6,18.8):17.6;
 html+='<text class="spiral-day-number" x="'+(x+.7)+'" y="'+(y+labelSize*.31)+'" text-anchor="middle" font-weight="850" font-size="'+labelSize+'" fill="'+(phase===2&&d>0?'#261831':'#fff0de')+'">'+(d===0?tx('SALIDA','START'):d)+'</text></g>';
 return html;
}
const groupCount=g=>g&&g.length>1;
function playerWand(cx,cy,w,h,mine,flip){
 const x=cx+flip*w*.35,y=cy-h*.26,k=clamp(w*(mine?.64:.56),8,29)/22;
 return '<g class="mpa-wand" aria-hidden="true" pointer-events="none" transform="translate('+x+' '+y+') scale('+(k*flip)+' '+k+')">'
 +'<image class="mpa-wand-art" href="/media/mpa/varita-cristal-v1.webp" x="-2" y="-20" width="22" height="22" preserveAspectRatio="xMidYMid meet"/>'
 +'<g class="mpa-wand-tip" transform="translate(18 -18)"><path d="M0-2.4Q.55-.55 2.4 0Q.55.55 0 2.4Q-.55.55-2.4 0Q-.55-.55 0-2.4Z" fill="#ffe0f3" opacity=".85"/></g></g>';
}
function peopleAt(day,group,centers,scene) {
 if(!group||!group.length)return '';
 const [x,y]=centers[day];
 const items=group.slice().sort((a,b)=>Number(a.mine)-Number(b.mine));let html='';
 for(const [i,player] of items.entries()){
   const scale=cameraScale(...xy[day],day);const faceScale=player.mine&&mode==='own'?Math.min(1.63,scale):scale;const w=(player.mine?33:31)*faceScale,h=(player.mine?40:39)*faceScale;const n=Math.min(items.length,4),row=Math.floor(i/4),col=i%4;const inRow=Math.min(n,items.length-row*4);
   const cx=x+(col-(inRow-1)/2)*21+(row%2?5:0),cy=y-3-row*14-(col%2?4:0);
   const title=(player.mine?tx('Vos','You')+' · ':'')+(player.id?sharedPlayerLabel(player):player.name);
   html+='<g class="spiral-player" data-spiral-player="'+attr(player.mine?'self':'peer')+'"'+(player.mine?' role="button" tabindex="0" aria-label="'+attr(tx('Mi ficha: mover','My token: move'))+'"':'')+'><title>'+attr(title)+'</title>';
   html+='<ellipse cx="'+cx+'" cy="'+(cy+3)+'" rx="'+Math.max(6,w*.37)+'" ry="'+Math.max(2.2,h*.077)+'" fill="#130b1b" opacity=".59"/>';
   if(player.mine){
    html+='<rect x="'+(cx-w*.58)+'" y="'+(cy-h-7)+'" width="'+(w*1.16)+'" height="'+(h+12)+'" fill="transparent"/><ellipse class="spiral-token-ring" cx="'+cx+'" cy="'+cy+'" rx="14" ry="5.4" fill="#725674" stroke="#edcbe4" stroke-width="2.1"/>';
    if(typeof aura==='function')html+='<g opacity=".48">'+aura(cx,cy,scale*.47)+'</g>';
   }
   if(sprites[player.avatar])html+=sprite(player.avatar,cx-w/2,cy-h+3,w,h,'float-token');
   if(scene==='regular')html+=playerWand(cx,cy,w,h,player.mine,(i%2||i===items.length-1)?1:-1);
   const label=player.mine?tx('Yo','Me'):String(player.name??'').slice(0,10), box=Math.max(23,label.length*4.45+8), yLabel=cy-h;
   if(label&&(items.length<=4||player.mine||mode==='own'&&i<3))html+='<rect x="'+(cx-box/2)+'" y="'+(yLabel-11)+'" width="'+box+'" height="11" rx="4" fill="#2a1a3c" stroke="'+(player.mine?'#e9c6d9':'#be9bbf')+'" stroke-width=".7"/><text x="'+cx+'" y="'+(yLabel-3)+'" text-anchor="middle" fill="#fff2f6" font-size="8.1" font-weight="750">'+attr(label)+'</text>';
   html+='</g>';
 }
 return html;
}
function draw(){
 if(legacy)return;
 legacyArtwork();const scene=selectedTheme(), colors=palettes[scene];drawScenery(scene);
 const current=clamp(Number(s.day)||0,0,27);
 const list=players(), groups={};
 for(const p of list)(groups[Number(p.day)]??=[]).push(p);
 const centers=xy.map(([x,y],d)=>project(x,y,d)), isOwn=mode==='own', selectedDay=lastPick??current;
 const x=centers.map(p=>p[0]),y=centers.map(p=>p[1]);
 let minX=Math.min(...x)-53,maxX=Math.max(...x)+53,minY=Math.min(...y)-84,maxY=Math.max(...y)+35;
 if(isOwn){const cropW=svg.clientWidth<430?276:425;minX=-cropW/2;maxX=cropW/2;minY=-116;maxY=93}
 svg.setAttribute('viewBox',[minX,minY,maxX-minX,maxY-minY].map(x=>x.toFixed(1)).join(' '));
 const oldFocus=svg.contains(document.activeElement)?document.activeElement?.getAttribute('data-spiral-day'):null;
 const focusedSelf=document.activeElement?.getAttribute?.('data-spiral-player')==='self';
 syncMoveControl();
 const edge=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const visible=(d)=>!isOwn||perspective(...xy[d],wave(d)).depth>1.15;
 let path='', connected=false;
 for(let i=0;i<centers.length;i++){
   if(!visible(i)){connected=false;continue}
   if(!connected){path+='M'+dot(centers[i]);connected=true;continue}
   if(i<centers.length-1&&visible(i+1)){
    const before=edge(centers[i],centers[i-1],.30),after=edge(centers[i],centers[i+1],.30);
    path+='L'+dot(before)+'Q'+dot(centers[i])+' '+dot(after);
   }else path+='L'+dot(centers[i]);
 }
 let html='<defs><linearGradient id="mpaSpiralTrail"><stop stop-color="'+colors.trail+'"/><stop offset=".54" stop-color="#e1b3d1"/><stop offset="1" stop-color="'+colors.trail+'"/></linearGradient><linearGradient id="mpaSpiralMetal" x1="0%" y1="92%" x2="100%" y2="12%"><stop stop-color="#9e896b"/><stop offset=".31" stop-color="#b9a687"/><stop offset=".51" stop-color="#dfd2b7"/><stop offset=".72" stop-color="#c8b798"/><stop offset="1" stop-color="#a38c70"/></linearGradient></defs><path d="'+path+'" fill="none" stroke="#211629" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="'+path+'" fill="none" stroke="url(#mpaSpiralTrail)" opacity=".87" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>';
 const order=centers.map((p,d)=>d).filter(visible).sort((a,b)=>isOwn?perspective(...xy[b],wave(b)).depth-perspective(...xy[a],wave(a)).depth:flat(...xy[a])[1]-flat(...xy[b])[1]);
 if(isOwn){for(const d of order)html+=tile(d,centers,groups,current,colors)+peopleAt(d,groups[d],centers,scene);}
 else{for(const d of order)html+=tile(d,centers,groups,current,colors);for(const d of order)html+=peopleAt(d,groups[d],centers,scene);}
 if(previousMarkup!==html){previousMarkup=html;svg.innerHTML=html;
  if(typeof bindChests==='function')bindChests(svg);
  if(oldFocus!==null)svg.querySelector('[data-spiral-day="'+oldFocus+'"]')?.focus({preventScroll:true});
  else if(focusedSelf)svg.querySelector('[data-spiral-player="self"]')?.focus({preventScroll:true});
 }
 if(observedDay!==null&&current>observedDay)playSpiralTrail(observedDay,current,centers,visible);
 observedDay=current;
 const statusKey=selectedDay+'|'+list.map(p=>p.name+':'+p.day+':'+p.mine).join('|');
 if(status.dataset.key!==statusKey){status.dataset.key=statusKey;setStatus(selectedDay,list)}
}
function queueDraw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
function destination(){return Math.min(27,Math.max(0,Number(s.day)||0)+1)}
function announceMove(es,en){moveNote.textContent=tx(es,en)}
function syncMoveControl(){
 moveButton.setAttribute('aria-pressed',String(moveMode));
 moveButton.textContent=moveMode?tx('Cancelar movimiento','Cancel move'):Number(s.day)===27&&!s.done?tx('Completar día 27','Complete day 27'):tx('Mover mi ficha','Move my token');
 moveButton.disabled=Boolean(s.done||remoteGroup.inactive);
 commitButton.hidden=gesture?.dragging?!gesture.keepCommit:!moveMode;
 commitButton.textContent=Number(s.day)===27?tx('Completar día 27','Complete day 27'):tx('Ir a la casilla ','Move to tile ')+destination();
}
function setMoving(on,focusView=false){
 if(on&&(s.done||remoteGroup.inactive))return;
 moveMode=on;syncMoveControl();
 if(on&&focusView)camera('own');
 if(on)announceMove('Tocá o arrastrá tu ficha a la casilla '+destination()+'.','Tap or drag your token to tile '+destination()+'.');
 else announceMove('','');
 queueDraw();
}
function attemptAdvance(d){
 if(s.done||remoteGroup.inactive||d!==destination())return false;
 const button=document.getElementById('advance');
 if(!button||button.disabled){announceMove('Todavía no podés avanzar. Revisá la práctica de este día.','You can’t move yet. Check this day’s practice.');return false;}
 setMoving(false);view=Number(s.day);render();button.click();return true;
}
function playerGhost(e){
 const core=canvas.getBoundingClientRect();
 const player=svg.querySelector('[data-spiral-player=self] image');
 if(player){const url=player.getAttribute('href')||player.getAttribute('xlink:href');if(url)ghost.src=url;}
 const hasArt=Boolean(ghost.getAttribute('src'));
 ghost.hidden=!hasArt;ghost.style.left=(e.clientX-core.left)+'px';ghost.style.top=(e.clientY-core.top)+'px';
}
function dropHitsNext(e){
 const node=svg.querySelector('[data-spiral-day="'+destination()+'"] .spiral-top');
 if(!node)return false;
 const rect=node.getBoundingClientRect();
 return e.clientX>=rect.left-5&&e.clientX<=rect.right+5&&e.clientY>=rect.top-5&&e.clientY<=rect.bottom+5;
}
function playSpiralTrail(from,to,centers,visible){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!visible(to))return;
 if(advanceEffect)advanceEffect.remove();
 const ns='http://www.w3.org/2000/svg',a=centers[from],b=centers[to],g=document.createElementNS(ns,'g');
 g.setAttribute('pointer-events','none');advanceEffect=g;
 if(to>0&&to%3===0){
  for(let i=0;i<2;i++){const pulse=document.createElementNS(ns,'ellipse');pulse.setAttribute('class','spiral-milestone');pulse.setAttribute('cx',String(b[0]));pulse.setAttribute('cy',String(b[1]));pulse.setAttribute('rx',String(25+i*10));pulse.setAttribute('ry',String(12+i*5));pulse.setAttribute('fill','none');pulse.setAttribute('stroke',i?'#d6b5ed':'#fff3dd');pulse.setAttribute('stroke-width',String(i?2:3));g.append(pulse);}
 }
 if(visible(from)){
  const arc=document.createElementNS(ns,'path');arc.setAttribute('class','magic-arc');arc.setAttribute('d','M '+a[0]+' '+a[1]+' Q '+((a[0]+b[0])/2)+' '+(Math.min(a[1],b[1])-25)+' '+b[0]+' '+b[1]);arc.setAttribute('fill','none');arc.setAttribute('stroke','#efd0ef');arc.setAttribute('stroke-width','3');g.append(arc);
 }
 for(let n=0;n<(to%3===0?16:8);n++){
  const c=document.createElementNS(ns,'circle'),theta=n*Math.PI*(to%3===0?.125:.25);
  c.setAttribute('class','magic-dust');c.setAttribute('cx',String(b[0]+Math.cos(theta)*19));c.setAttribute('cy',String(b[1]+Math.sin(theta)*14-8));c.setAttribute('r',n%2?'2.3':'3.1');c.setAttribute('fill',n%2?'#e6a5d6':'#f1dbea');g.append(c);
 }
 // Localized movement feedback, without changing the tile or camera.
 const spark=document.createElementNS(ns,'path'), [sx,sy]=[b[0],b[1]-14];
 spark.setAttribute('class','mpa-arrival-star');spark.setAttribute('fill','#f7dce9');
 spark.setAttribute('d','M'+sx+' '+(sy-7)+'q1 5 6 7q-5 2-6 7q-2-5-7-7q5-2 7-7Z');g.append(spark);
 svg.append(g);setTimeout(()=>g.remove(),to%3===0?990:760);
}
commitButton.onclick=()=>attemptAdvance(destination());
moveButton.onclick=()=>{
 if(moveMode){setMoving(false);return}
 if(Number(s.day)===27&&!s.done){attemptAdvance(27);return}
 setMoving(true,true);
};
function activate(event){
 if(didDrag||performance.now()<hadPointer)return;
 const target=event.target.closest?.('[data-spiral-player="self"],[data-spiral-day]');
 if(!target||event.target.closest?.('[data-chest],[data-black]'))return;
 if(target.getAttribute('data-spiral-player')==='self'){setMoving(!moveMode,true);return;}
 const d=Number(target.dataset.spiralDay);if(!Number.isInteger(d)||d<0||d>=xy.length)return;
 if(moveMode&&d===destination()){attemptAdvance(d);return;}
 lastPick=d;
 if(d<=Number(s.day)){view=d;render()}else queueDraw();
}
svg.addEventListener('click',activate);
svg.addEventListener('keydown',event=>{
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
  event.preventDefault();angle+=(event.key==='ArrowLeft'?-1:1)*Math.PI/6;queueDraw();return;
 }
 if(event.key!=='Enter'&&event.key!==' ')return;
 if(event.target.closest?.('[data-chest],[data-black]'))return;
 event.preventDefault();activate(event);
});
svg.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0||event.target.closest?.('[data-chest],[data-black]'))return;
 didDrag=false;
 const token=Boolean(event.target.closest?.('[data-spiral-player="self"]')&&!s.done&&!remoteGroup.inactive);
 gesture={id:event.pointerId,x:event.clientX,y:event.clientY,angle,rotating:false,token,dragging:false,keepCommit:moveMode};
 if(token){
  svg.setPointerCapture(event.pointerId);
  event.preventDefault();
 }
});
svg.addEventListener('pointermove',event=>{
 if(!gesture||gesture.id!==event.pointerId)return;
 const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
 if(gesture.token){
  if(!gesture.dragging&&Math.hypot(dx,dy)>7){gesture.dragging=true;didDrag=true;setMoving(true);canvas.classList.add('is-moving');}
  if(gesture.dragging){playerGhost(event);event.preventDefault();}
  return;
 }
 if(!gesture.rotating&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.15){
  gesture.rotating=true;didDrag=true;svg.setPointerCapture(event.pointerId);
 }
 if(gesture.rotating){angle=gesture.angle+dx*.009;queueDraw()}
});
function endGesture(event){
 if(gesture?.id!==event.pointerId)return;
 const done=gesture;gesture=null;ghost.hidden=true;canvas.classList.remove('is-moving');
 if(done.token&&event.type!=='pointercancel'){
  hadPointer=performance.now()+180;
  if(!done.dragging)setMoving(!moveMode,true);
  else if(dropHitsNext(event))attemptAdvance(destination());
  else {syncMoveControl();announceMove('Soltá tu ficha sobre la casilla '+destination()+' para avanzar.','Drop your token on tile '+destination()+' to move.');}
 }
 if(didDrag)setTimeout(()=>{didDrag=false},80);
}
svg.addEventListener('pointerup',endGesture);svg.addEventListener('pointercancel',endGesture);
function camera(next){if(mode!==next)angle=next==='own'?0:-.26;mode=next;full.setAttribute('aria-pressed',String(mode==='full'));own.setAttribute('aria-pressed',String(mode==='own'));if(mode==='own')lastPick=null;queueDraw()}
full.onclick=()=>camera('full');own.onclick=()=>camera('own');
window.mpaSpiralPerspective=()=>{showLegacy(false);camera('own');angle+=Math.PI/8;queueDraw()};
left.onclick=()=>{angle-=Math.PI/6;queueDraw()};right.onclick=()=>{angle+=Math.PI/6;queueDraw()};
function showLegacy(on){
 legacy=on;board.classList.toggle('spiral-active',!legacy);byId('angle')?.toggleAttribute('data-spiral-redundant',!legacy);panel.hidden=legacy;fallback.setAttribute('aria-expanded',String(legacy));
 fallback.textContent=legacy?tx('Probar espiral 3D','Try the 3D spiral'):tx('Volver al tablero clásico','Back to classic board');
 if(!legacy){legacyArtwork();queueDraw();}
}
fallback.onclick=()=>showLegacy(!legacy);
if(typeof ResizeObserver==='function')new ResizeObserver(queueDraw).observe(svg);
const priorRender=render;render=function(...args){const response=priorRender.apply(this,args);queueDraw();return response};
if(typeof drawGroup==='function'){
 try{const priorGroup=drawGroup;drawGroup=function(...args){const response=priorGroup.apply(this,args);queueDraw();return response}}catch{
  const roster=byId('groupRoster');if(roster&&typeof MutationObserver==='function')new MutationObserver(queueDraw).observe(roster,{childList:true,subtree:true});
 }
}
showLegacy(new URLSearchParams(location.search).get('tablero')==='clasico');
})();`;

export function addMpaSpiralBoard(html: string) {
  if (!html.includes('id="practiceBoard"') || !html.includes('function sharedPlayerLabel(') || !html.includes('</script></html>')) return html;
  return html.replace('</script></html>', () => '\n' + spiralProgram + '\n</script></html>');
}





