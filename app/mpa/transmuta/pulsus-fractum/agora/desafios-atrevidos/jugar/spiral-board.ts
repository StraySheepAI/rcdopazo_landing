const spiralMarkup = "\n<style>\n#practiceBoard.spiral-active .mpa-only-classic-art{display:none!important}\n#mpaSpiral[hidden]{display:none!important}\n#mpaSpiral{width:100%;box-sizing:border-box;padding:clamp(.45rem,2.5vw,1rem);min-width:0;color:#efe7ed}\n#mpaSpiral .spiral-toolbar{display:flex;gap:.35rem .55rem;flex-wrap:wrap;align-items:center;margin:.25rem 0 .55rem}\n#mpaSpiral .spiral-toolbar button,#mpaLegacySwitch{min-height:44px;padding:.4rem .62rem;border:1px solid #8d7156;border-radius:.6rem;background:#392742;color:#ead2df;font:650 .84rem/1.2 system-ui,sans-serif;cursor:pointer}\n#mpaSpiral .spiral-toolbar button[aria-pressed=true]{background:#563550;border-color:#c19991;color:#fff1ee}\n#mpaSpiral button:focus-visible,#mpaLegacySwitch:focus-visible,#mpaSpiral svg [tabindex]:focus-visible{outline:2px solid #e7c5eb;outline-offset:3px}\n#mpaSpiral h2{margin:.1rem .2rem .35rem;font:650 clamp(1.2rem,5vw,1.8rem)/1.15 Georgia,serif;color:#ebd2df}\n#mpaSpiral p{margin:.28rem .2rem .4rem;font:.84rem/1.4 system-ui,sans-serif;color:#e8d5ec}\n#mpaSpiral .spiral-canvas{position:relative;min-width:0;border-radius:.75rem;overflow:hidden;border:1px solid #927098;background:#20162e;isolation:isolate;}\n#mpaSpiral .spiral-canvas svg{display:block;width:100%;height:auto;aspect-ratio:1.2;touch-action:pan-y;overflow:hidden;user-select:none;cursor:grab;-webkit-user-select:none}\n#mpaSpiralScenery{position:absolute;inset:0;z-index:-1;pointer-events:none}#mpaSpiralScenery svg{height:100%;width:100%;aspect-ratio:auto}#mpaSpiral .spiral-canvas>svg{z-index:1}#mpaSpiral svg:active{cursor:grabbing}\n#mpaSpiral svg [data-spiral-day]{cursor:pointer}\n#mpaSpiral svg text{pointer-events:none;font-family:system-ui,sans-serif;paint-order:stroke;stroke-width:2px;stroke:#201628;stroke-linejoin:round}\n#mpaSpiral svg .spiral-player{pointer-events:none}\n#mpaSpiral svg .spiral-tile:hover polygon.spiral-top,#mpaSpiral svg .spiral-tile:focus polygon.spiral-top{stroke:#efd5ef;stroke-width:2.4}\n#mpaSpiral .spiral-status{min-height:1.6em;margin-top:.45rem}\n#mpaSpiral .spiral-status strong{color:#efc9ea}\n#mpaLegacySwitch{margin:.15rem .85rem .65rem}\n@media(max-width:430px){#mpaSpiral .spiral-toolbar button{font-size:.79rem;padding:.35rem .49rem}#mpaSpiral svg{aspect-ratio:1.05}}\n\n#mpaSpiral svg .spiral-player[data-spiral-player=\"self\"]{pointer-events:all;cursor:grab;touch-action:none}\n#mpaSpiral svg .spiral-player[data-spiral-player=\"self\"]:active,#mpaSpiral .spiral-canvas.is-moving{cursor:grabbing}\n#mpaSpiral .spiral-move-destination polygon.spiral-top{stroke:#efd1ef;stroke-width:2.8}\n#mpaSpiral .spiral-ghost{width:46px;height:46px;position:absolute;z-index:3;pointer-events:none;transform:translate(-50%,-80%);filter:drop-shadow(0 0 8px #d3a3e3);object-fit:contain}\n#mpaSpiral .spiral-ghost[hidden],#mpaSpiralCommit[hidden]{display:none!important}\n#mpaSpiralCommit:not([hidden]){background:linear-gradient(115deg,#583552,#784668,#5f3b58);border-color:#dcafd2;color:#fff2fc}\n#mpaSpiral .spiral-move-note{color:#f1cce7;font-weight:650;min-height:1.5em;margin:.25rem .2rem}\n@media(prefers-reduced-motion:reduce){#mpaSpiral .magic-arc,#mpaSpiral .magic-dust{animation:none}}\n</style>\n<section id=\"mpaSpiral\" aria-labelledby=\"mpaSpiralHeading\">\n <h2 id=\"mpaSpiralHeading\"></h2>\n <p id=\"mpaSpiralGuide\"></p>\n <div class=\"spiral-toolbar\" aria-label=\"Cámara\">\n  <button type=\"button\" id=\"mpaSpiralFull\" aria-pressed=\"true\"></button>\n  <button type=\"button\" id=\"mpaSpiralOwn\" aria-pressed=\"false\"></button>\n  <button type=\"button\" id=\"mpaSpiralLeft\"></button>\n  <button type=\"button\" id=\"mpaSpiralRight\"></button>\n  <button type=\"button\" id=\"mpaSpiralMove\" aria-pressed=\"false\"></button>\n  <button type=\"button\" id=\"mpaSpiralCommit\" hidden></button>\n  <button type=\"button\" id=\"mpaSpiralHelp\"></button>\n </div>\n <div class=\"spiral-canvas\"><div id=\"mpaSpiralScenery\" aria-hidden=\"true\"></div><svg id=\"mpaSpiralSvg\" xmlns=\"http://www.w3.org/2000/svg\"></svg><img id=\"mpaSpiralGhost\" class=\"spiral-ghost\" alt=\"\" hidden></div>\n <p class=\"spiral-move-note\" id=\"mpaSpiralMoveNote\" role=\"status\"></p>\n <p class=\"spiral-status\" id=\"mpaSpiralStatus\" role=\"status\"></p>\n</section>\n<button id=\"mpaLegacySwitch\" type=\"button\" aria-expanded=\"false\"></button>";

const spiralProgram = String.raw`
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
byId('mpaSpiralGuide').textContent=tx('Del borde al centro. Arrastrá el paisaje para girar. Tocá o arrastrá tu ficha para moverla.','From the outside to the center. Drag the scenery to turn. Tap or drag your token to move it.');
full.textContent=tx('Vista general','Overview');own.textContent=tx('Desde mi ficha','From my token');
left.textContent=tx('Girar a la izquierda','Turn left');right.textContent=tx('Girar a la derecha','Turn right');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), width=83, scaleY=54, tilt=.79;
const xy=[[-3.308,3.246],[-3.673,2.036],[-4.021,0.884],[-4.02,-0.315],[-3.668,-1.455],[-2.989,-2.439],[-2.04,-3.167],[-0.912,-3.56],[0.287,-3.568],[1.416,-3.182],[2.347,-2.436],[2.961,-1.407],[3.164,-0.233],[2.915,0.937],[2.239,1.917],[1.228,2.548],[0.042,2.704],[-1.09,2.332],[-1.928,1.492],[-2.265,0.353],[-1.983,-0.8],[-1.126,-1.618],[0.041,-1.789],[1.052,-1.19],[1.357,-0.062],[0.661,0.857],[-0.46699999999999997,0.778],[0,0]];
let angle=-.26, mode='full', lastPick=null, legacy=false, gesture=null, didDrag=false, frame=0, previousMarkup='';
const palettes={
 regular:{faces:['#7044a0','#a64278','url(#mpaSpiralMetal)'],sides:['#503273','#713053','#786646'],edges:['#976bb7','#cf77a4','#e0cdb3'],start:'#3b835f',deck:'#341c45',trail:'#ccac91'},
 christmas:{faces:['#6b4098','#a74376','url(#mpaSpiralMetal)'],sides:['#3c2d61','#672342','#796c54'],edges:['#aa8ccc','#d389b0','#eddfcb'],start:'#347e5f',deck:'#283044',trail:'#d4b4ac'},
 beach:{faces:['#6254a3','#af527c','url(#mpaSpiralMetal)'],sides:['#3f3a73','#6c2f55','#826c56'],edges:['#a996d7','#d990b2','#e6ccaa'],start:'#328572',deck:'#394864',trail:'#dec2a7'}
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
function drawScenery(theme){
 if(theme===landscapeKey)return;
 landscapeKey=theme;
 const base=byId('mpaSpiralScenery'), winter=theme==='christmas', coast=theme==='beach';
 if(typeof landscape==='function'){
  const original=landscape(false).replace(/id=\"([^\"]+)\"/g,(_,id)=>'id=\"mpa-native-'+id+'\"').replace(/url\(#([^\)]+)\)/g,(_,id)=>'url(#mpa-native-'+id+')');
  base.innerHTML='<svg viewBox=\"0 0 500 675\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\">'+original+'</svg>';return;
 }
 const c=coast?['#343354','#62496a','#87687c','#3b727c','#65a4a4']:winter?['#251c36','#534b69','#9a9ab3','#42566c','#687e8f']:['#251c38','#3b2d47','#584b68','#263d3c','#345554'];
 const stars=Array.from({length:47},(_,n)=>'<circle cx="'+((n*137+29)%830)+'" cy="'+((n*57+13)%(winter?600:345))+'" r="'+(n%7===0?(winter?2.25:1.35):0.85)+'" fill="'+(winter?'#f7eef7':'#ded0ef')+'" opacity="'+(n%5===0?.53:.21)+'"/>').join('');
 const pines=[[44,510,1],[111,418,.75],[749,439,.84],[792,534,1.2],[693,529,.63],[29,403,.68],[100,573,1.1]];
 const trees=pines.map(([x,y,z])=>'<g transform="translate('+x+' '+y+') scale('+z+')"><path d="M-3 29H5V48H-3Z" fill="#684a54"/><path d="M0-69L20-33H10L34 0H19L44 33H-44L-18 0H-34L-11-33H-20Z" fill="'+c[4]+'" stroke="'+(winter?'#d1c4de':'#8da1a7')+'" stroke-opacity=".48" stroke-width="1.4"/></g>').join('');
 const palms=[[75,493,1],[728,456,.8],[779,510,1.16]].map(([x,y,z])=>'<g transform="translate('+x+' '+y+') scale('+z+')"><path d="M0 45Q16-23-18-67" fill="none" stroke="#ab7774" stroke-width="8" stroke-linecap="round"/><path d="M-17-65Q-43-91-57-55Q-38-63-17-65Q8-99 36-72Q10-78-17-65Q11-79 31-49Q3-61-17-65Q-39-60-30-33Q-22-53-17-65Q-11-102-39-104Q-24-87-17-65Z" fill="#436f78" stroke="#81a5a3"/></g>').join('');
 base.innerHTML='<svg viewBox="0 0 830 610" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="mpaTerrainSky" x2="0" y2="1"><stop stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient><radialGradient id="mpaTerrainMoon"><stop stop-color="#eed8f5" stop-opacity=".24"/><stop offset="1" stop-color="#eed8f5" stop-opacity="0"/></radialGradient></defs><path d="M0 0H830V610H0Z" fill="url(#mpaTerrainSky)"/>'+stars+'<circle cx="700" cy="119" r="136" fill="url(#mpaTerrainMoon)"/><circle cx="700" cy="119" r="'+(coast?40:49)+'" fill="#e0cfe8" opacity=".42"/><path d="M0 415L121 244 210 379 304 274 438 394 546 232 645 379 717 286 830 422V610H0Z" fill="'+c[2]+'"/><path d="M0 478L98 360 227 437 338 352 459 456 555 362 645 456 728 387 830 471V610H0Z" fill="'+c[3]+'"/>'+(coast?'<path d="M0 456Q105 426 219 466T444 469T662 456T830 455V610H0Z" fill="#406e7e"/><path d="M0 460Q103 435 220 475T447 480T682 464T830 462M0 502Q105 477 220 516T448 519T683 503T830 503" fill="none" stroke="#a3c8c3" stroke-opacity=".45" stroke-width="2"/>'+palms:trees)+'</svg>';
}
const flat=(x,y)=>{const c=Math.cos(angle),q=Math.sin(angle);return [width*(x*c-y*q),scaleY*(x*q+y*c)]};
function eye(){
 const d=clamp(Number(s.day)||0,0,27);
 const [x,y]=xy[d], adjacent=d===27?xy[26]:xy[d+1];
 const theta=Math.atan2((adjacent[1]-y)*(d===27?-1:1),(adjacent[0]-x)*(d===27?-1:1))+angle;
 const fx=Math.cos(theta),fy=Math.sin(theta);
 return {cx:x-fx*2.25,cy:y-fy*2.25,fx,fy};
}
function perspective(x,y){
 const c=eye(),dx=x-c.cx,dy=y-c.cy;
 const along=dx*c.fx+dy*c.fy;
 const depth=along*.951+1.23*.309;
 const lateral=-dx*c.fy+dy*c.fx;
 return {depth,x:248*lateral/Math.max(.45,depth),y:248*(1.23*.951-along*.309)/Math.max(.45,depth)};
}
function cameraScale(x,y) {
 if(mode!=='own')return 1;
 return clamp(5.4/Math.max(.45,perspective(x,y).depth),.31,2.33);
}
const project=(x,y)=>{
 if(mode!=='own')return flat(x,y);
 const p=perspective(x,y);
 return [p.x,p.y];
};
const dot=pair=>pair.map(x=>x.toFixed(1)).join(',');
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
 const corners=[[-tilt/2,-tilt/2],[tilt/2,-tilt/2],[tilt/2,tilt/2],[-tilt/2,tilt/2]].map(([a,b])=>project(u+a,v+b));
 const upper=corners.map(dot).join(' '), bottom=corners.map(([a,b])=>dot([a,b+6])).join(' ');
 const title=formatDay(d)+(d===27?tx(' · centro',' · center'):'')+(me?tx(' · tu posición',' · your position'):'');
 let html='<g class="spiral-tile'+(target?' spiral-move-destination':'')+'" data-spiral-day="'+d+'" role="button" tabindex="0" aria-label="'+attr(title+(target?tx(' · próxima casilla',' · next tile'):''))+'"><title>'+attr(title)+'</title>';
 const drop=(a,z)=>[a[0],a[1]+z], face=(a,b,z)=>[a,b,drop(b,z),drop(a,z)].map(dot).join(' ');
 const depth=8.7;
 html+='<polygon points="'+corners.map(p=>drop(p,depth+4)).map(dot).join(' ')+'" fill="#150d20" opacity=".66"/>';
 for(let i=0;i<corners.length;i++) {
  const a=corners[i],b=corners[(i+1)%corners.length];
  html+='<polygon points="'+face(a,b,depth)+'" fill="'+(d===0?'#25533e':colors.sides[phase])+'" stroke="#241629" stroke-width=".86"/>';
 }
 html+='<polygon class="spiral-top" points="'+upper+'" fill="'+palette+'" opacity="'+(open||d===0?.98:.87)+'" stroke="'+(me?'#f2d8c1':selected?'#ebcbe6':accent)+'" stroke-linejoin="round" stroke-width="'+(selected||me?2.2:1.25)+'"/>';
 if(d>0&&d%3===0){
  const p=corners.reduce((a,b)=>a[0]>b[0]?a:b), bx=x+(p[0]-x)*.57, by=y+(p[1]-y)*.55-10;
  const unlocked=Boolean(s.openedChests?.[d]);
  if(typeof chest==='function'){const size=mode==='own'?clamp(cameraScale(u,v)*.48,.38,1):.65;html+=chest(d,bx,by,size);if(typeof blackChest==='function')html+=blackChest(d,bx+18*size,by+5*size,size);}
  else html+='<g aria-hidden="true" transform="translate('+bx+' '+by+')" opacity="'+(unlocked?1:.8)+'"><path d="M-7 0v-3q0-4 4-4h6q4 0 4 4v3zM-7 0H7V7H-7z" fill="#392747" stroke="'+(unlocked?'#e3bd96':'#c3a9c7')+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 0v3" stroke="#d3b8d5" stroke-width="1.35"/></g>';
 }
 if(groupCount(groups[d])) {
   const badge=groups[d].length;
   html+='<circle cx="'+(x-18)+'" cy="'+(y+5)+'" r="7" fill="#2e2037"/><text x="'+(x-18)+'" y="'+(y+8.3)+'" text-anchor="middle" font-size="8" font-weight="750" fill="#f3deeb">'+badge+'</text>';
 }
 html+='<text x="'+(x+1)+'" y="'+(y+8.2)+'" text-anchor="middle" font-weight="800" font-size="'+(d===0?10:14)+'" fill="'+(me?'#fff5f6':open?'#f1d9c7':'#dbc4df')+'">'+(d===0?tx('SALIDA','START'):d)+'</text></g>';
 return html;
}
const groupCount=g=>g&&g.length>1;
function peopleAt(day,group,centers) {
 if(!group||!group.length)return '';
 const [x,y]=centers[day];
 const items=group.slice().sort((a,b)=>Number(a.mine)-Number(b.mine));let html='';
 for(const [i,player] of items.entries()){
   const scale=cameraScale(...xy[day]);const faceScale=player.mine&&mode==='own'?Math.min(1.90,scale):scale;const w=(player.mine?34:30)*faceScale,h=(player.mine?42:38)*faceScale;const n=Math.min(items.length,4),row=Math.floor(i/4),col=i%4;const inRow=Math.min(n,items.length-row*4);
   const cx=x+(col-(inRow-1)/2)*18+(row%2?4:0),cy=y-3-row*14-(col%2?4:0);
   const title=(player.mine?tx('Vos','You')+' · ':'')+(player.id?sharedPlayerLabel(player):player.name);
   html+='<g class="spiral-player" data-spiral-player="'+attr(player.mine?'self':'peer')+'"'+(player.mine?' role="button" tabindex="0" aria-label="'+attr(tx('Mi ficha: mover','My token: move'))+'"':'')+'><title>'+attr(title)+'</title>';
   if(player.mine){
    html+='<rect x="'+(cx-w*.58)+'" y="'+(cy-h-7)+'" width="'+(w*1.16)+'" height="'+(h+12)+'" fill="transparent"/><ellipse cx="'+cx+'" cy="'+cy+'" rx="14" ry="5.4" fill="#725674" stroke="#edcbe4" stroke-width="2.1"/>';
    if(typeof aura==='function')html+=aura(cx,cy,scale*.74);
   }
   if(sprites[player.avatar])html+=sprite(player.avatar,cx-w/2,cy-h+3,w,h,'float-token');
   const label=String(player.name??'').slice(0,10), box=Math.max(23,label.length*4.45+8), yLabel=cy-h;
   if(label&&(items.length<=3||player.mine))html+='<rect x="'+(cx-box/2)+'" y="'+(yLabel-11)+'" width="'+box+'" height="11" rx="4" fill="#2a1a3c" stroke="'+(player.mine?'#e9c6d9':'#be9bbf')+'" stroke-width=".7"/><text x="'+cx+'" y="'+(yLabel-3)+'" text-anchor="middle" fill="#fff2f6" font-size="7.4" font-weight="740">'+attr(label)+'</text>';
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
 const centers=xy.map(([x,y])=>project(x,y)), isOwn=mode==='own', selectedDay=lastPick??current;
 const x=centers.map(p=>p[0]),y=centers.map(p=>p[1]);
 let minX=Math.min(...x)-53,maxX=Math.max(...x)+53,minY=Math.min(...y)-84,maxY=Math.max(...y)+35;
 if(isOwn){const cropW=svg.clientWidth<430?276:425;minX=-cropW/2;maxX=cropW/2;minY=-116;maxY=93}
 svg.setAttribute('viewBox',[minX,minY,maxX-minX,maxY-minY].map(x=>x.toFixed(1)).join(' '));
 const oldFocus=svg.contains(document.activeElement)?document.activeElement?.getAttribute('data-spiral-day'):null;
 const focusedSelf=document.activeElement?.getAttribute?.('data-spiral-player')==='self';
 syncMoveControl();
 const edge=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const visible=(d)=>!isOwn||perspective(...xy[d]).depth>.75;
 let path='', connected=false;
 for(let i=0;i<centers.length;i++){
   if(!visible(i)){connected=false;continue}
   if(!connected){path+='M'+dot(centers[i]);connected=true;continue}
   if(i<centers.length-1&&visible(i+1)){
    const before=edge(centers[i],centers[i-1],.30),after=edge(centers[i],centers[i+1],.30);
    path+='L'+dot(before)+'Q'+dot(centers[i])+' '+dot(after);
   }else path+='L'+dot(centers[i]);
 }
 let html='<defs><linearGradient id="mpaSpiralTrail"><stop stop-color="'+colors.trail+'"/><stop offset=".54" stop-color="#e1b3d1"/><stop offset="1" stop-color="'+colors.trail+'"/></linearGradient><linearGradient id="mpaSpiralMetal" x1="0" y1="1" x2="1" y2=".12"><stop stop-color="#9e8c74"/><stop offset=".36" stop-color="#c4b89e"/><stop offset=".51" stop-color="#e1d7bd"/><stop offset=".64" stop-color="#d1c6af"/><stop offset="1" stop-color="#a99982"/></linearGradient></defs><path d="'+path+'" fill="none" stroke="#211629" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="'+path+'" fill="none" stroke="url(#mpaSpiralTrail)" opacity=".87" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>';
 const order=centers.map((p,d)=>d).filter(visible).sort((a,b)=>isOwn?perspective(...xy[b]).depth-perspective(...xy[a]).depth:centers[a][1]-centers[b][1]);
 if(isOwn){for(const d of order)html+=tile(d,centers,groups,current,colors)+peopleAt(d,groups[d],centers);}
 else{for(const d of order)html+=tile(d,centers,groups,current,colors);for(const d of order)html+=peopleAt(d,groups[d],centers);}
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
 if(visible(from)){
  const arc=document.createElementNS(ns,'path');arc.setAttribute('class','magic-arc');arc.setAttribute('d','M '+a[0]+' '+a[1]+' Q '+((a[0]+b[0])/2)+' '+(Math.min(a[1],b[1])-25)+' '+b[0]+' '+b[1]);arc.setAttribute('fill','none');arc.setAttribute('stroke','#efd0ef');arc.setAttribute('stroke-width','3');g.append(arc);
 }
 for(let n=0;n<8;n++){
  const c=document.createElementNS(ns,'circle'),theta=n*Math.PI/4;
  c.setAttribute('class','magic-dust');c.setAttribute('cx',String(b[0]+Math.cos(theta)*19));c.setAttribute('cy',String(b[1]+Math.sin(theta)*14-8));c.setAttribute('r',n%2?'2.3':'3.1');c.setAttribute('fill',n%2?'#e6a5d6':'#f1dbea');g.append(c);
 }
 svg.append(g);setTimeout(()=>g.remove(),760);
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
 legacy=on;board.classList.toggle('spiral-active',!legacy);panel.hidden=legacy;fallback.setAttribute('aria-expanded',String(legacy));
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
showLegacy(!new URLSearchParams(location.search).has('espiral'));
})();`;

export function addMpaSpiralBoard(html: string) {
  if (!html.includes('id="practiceBoard"') || !html.includes('function sharedPlayerLabel(') || !html.includes('</script></html>')) return html;
  return html.replace('</script></html>', () => '\n' + spiralProgram + '\n</script></html>');
}
