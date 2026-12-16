const spiralMarkup = "\n<style>\n#practiceBoard.spiral-active>:not(#mpaSpiral):not(#mpaLegacySwitch):not(dialog){display:none!important}\n#mpaSpiral[hidden]{display:none!important}\n#mpaSpiral{width:100%;box-sizing:border-box;padding:clamp(.45rem,2.5vw,1rem);min-width:0;color:#efe7ed}\n#mpaSpiral .spiral-toolbar{display:flex;gap:.35rem .55rem;flex-wrap:wrap;align-items:center;margin:.25rem 0 .55rem}\n#mpaSpiral .spiral-toolbar button,#mpaLegacySwitch{min-height:44px;padding:.4rem .62rem;border:1px solid #8d7156;border-radius:.6rem;background:#392742;color:#ead2df;font:650 .84rem/1.2 system-ui,sans-serif;cursor:pointer}\n#mpaSpiral .spiral-toolbar button[aria-pressed=true]{background:#563550;border-color:#c19991;color:#fff1ee}\n#mpaSpiral button:focus-visible,#mpaLegacySwitch:focus-visible,#mpaSpiral svg [tabindex]:focus-visible{outline:2px solid #e7c5eb;outline-offset:3px}\n#mpaSpiral h2{margin:.1rem .2rem .35rem;font:650 clamp(1.2rem,5vw,1.8rem)/1.15 Georgia,serif;color:#ebd2df}\n#mpaSpiral p{margin:.28rem .2rem .4rem;font:.84rem/1.4 system-ui,sans-serif;color:#e8d5ec}\n#mpaSpiral .spiral-canvas{position:relative;min-width:0;border-radius:.75rem;overflow:hidden;border:1px solid #7b6453;background:radial-gradient(ellipse at center,#40294a 0%,#22162d 86%);}\n#mpaSpiral svg{display:block;width:100%;height:auto;aspect-ratio:1.2;touch-action:pan-y;overflow:hidden;user-select:none;cursor:grab;-webkit-user-select:none}\n#mpaSpiral svg:active{cursor:grabbing}\n#mpaSpiral svg [data-spiral-day]{cursor:pointer}\n#mpaSpiral svg text{pointer-events:none;font-family:system-ui,sans-serif;paint-order:stroke;stroke-width:2px;stroke:#201628;stroke-linejoin:round}\n#mpaSpiral svg .spiral-player{pointer-events:none}\n#mpaSpiral svg .spiral-tile:hover polygon.spiral-top,#mpaSpiral svg .spiral-tile:focus polygon.spiral-top{stroke:#efd5ef;stroke-width:2.4}\n#mpaSpiral .spiral-status{min-height:1.6em;margin-top:.45rem}\n#mpaSpiral .spiral-status strong{color:#efc9ea}\n#mpaLegacySwitch{margin:.15rem .85rem .65rem}\n@media(max-width:430px){#mpaSpiral .spiral-toolbar button{font-size:.79rem;padding:.35rem .49rem}#mpaSpiral svg{aspect-ratio:1.05}}\n</style>\n<section id=\"mpaSpiral\" aria-labelledby=\"mpaSpiralHeading\">\n <h2 id=\"mpaSpiralHeading\"></h2>\n <p id=\"mpaSpiralGuide\"></p>\n <div class=\"spiral-toolbar\" aria-label=\"Cámara\">\n  <button type=\"button\" id=\"mpaSpiralFull\" aria-pressed=\"true\"></button>\n  <button type=\"button\" id=\"mpaSpiralOwn\" aria-pressed=\"false\"></button>\n  <button type=\"button\" id=\"mpaSpiralLeft\"></button>\n  <button type=\"button\" id=\"mpaSpiralRight\"></button>\n </div>\n <div class=\"spiral-canvas\"><svg id=\"mpaSpiralSvg\" xmlns=\"http://www.w3.org/2000/svg\"></svg></div>\n <p class=\"spiral-status\" id=\"mpaSpiralStatus\" role=\"status\"></p>\n</section>\n<button id=\"mpaLegacySwitch\" type=\"button\" aria-expanded=\"false\"></button>";

const spiralProgram = String.raw`
(function mountMpaSpiral(){
const board=document.getElementById('practiceBoard');
if(!board||board.querySelector('#mpaSpiral'))return;
board.insertAdjacentHTML('beforeend',${JSON.stringify(spiralMarkup)});
const byId=id=>document.getElementById(id), panel=byId('mpaSpiral'), svg=byId('mpaSpiralSvg'), status=byId('mpaSpiralStatus');
const full=byId('mpaSpiralFull'), own=byId('mpaSpiralOwn'), left=byId('mpaSpiralLeft'), right=byId('mpaSpiralRight'), fallback=byId('mpaLegacySwitch');
const tx=(es,en)=>word(es,en), attr=x=>safeText(String(x));
svg.setAttribute('aria-label',tx('Tablero en espiral, del día uno al veintisiete','Spiral board, from day one to day twenty-seven'));
panel.querySelector('.spiral-toolbar').setAttribute('aria-label',tx('Controles de cámara','Camera controls'));
byId('mpaSpiralHeading').textContent=tx('El camino en espiral','The spiral path');
byId('mpaSpiralGuide').textContent=tx('Del borde al centro. Tocá una casilla para ubicar a quienes están ahí. Arrastrá hacia los costados para girar.','From the outside to the center. Tap a tile to locate its players. Drag sideways to rotate.');
full.textContent=tx('Vista general','Overview');own.textContent=tx('Acercar mi ficha','Focus on my token');
left.textContent=tx('Girar a la izquierda','Turn left');right.textContent=tx('Girar a la derecha','Turn right');
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), width=83, scaleY=54, tilt=.79;
const xy=[[-3.308,3.246],[-3.673,2.036],[-4.021,0.884],[-4.02,-0.315],[-3.668,-1.455],[-2.989,-2.439],[-2.04,-3.167],[-0.912,-3.56],[0.287,-3.568],[1.416,-3.182],[2.347,-2.436],[2.961,-1.407],[3.164,-0.233],[2.915,0.937],[2.239,1.917],[1.228,2.548],[0.042,2.704],[-1.09,2.332],[-1.928,1.492],[-2.265,0.353],[-1.983,-0.8],[-1.126,-1.618],[0.041,-1.789],[1.052,-1.19],[1.357,-0.062],[0.661,0.857],[-0.46699999999999997,0.778],[0,0]];
let angle=-.26, mode='full', lastPick=null, legacy=false, gesture=null, didDrag=false, frame=0, previousMarkup='';
const finishColor=['#584059','#563861','#644553'], steps=['#b99b7a','#ba8cb4','#b79a7d'];
const flat=(x,y)=>{const c=Math.cos(angle),q=Math.sin(angle);return [width*(x*c-y*q),scaleY*(x*q+y*c)]};
function cameraScale(x,y) {
 if(mode!=='own')return 1;
 const [,baseY]=flat(...xy[clamp(Number(s.day)||0,0,27)]);
 const [,py]=flat(x,y);
 return clamp(1+(py-baseY)/490,.70,1.23);
}
const project=(x,y)=>{
 const [px,py]=flat(x,y);
 if(mode!=='own')return [px,py];
 const [baseX,baseY]=flat(...xy[clamp(Number(s.day)||0,0,27)]), scale=cameraScale(x,y);
 return [baseX+(px-baseX)*scale,baseY+(py-baseY)*scale];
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
function tile(d,centers,groups,current){
 const [u,v]=xy[d],[x,y]=centers[d];
 const phase=Math.max(0,Math.min(2,Math.floor((Math.max(1,d)-1)/9)));
 const selected=d===lastPick, me=d===current, open=d<=current, palette=finishColor[phase], accent=steps[phase];
 const corners=[[-tilt/2,-tilt/2],[tilt/2,-tilt/2],[tilt/2,tilt/2],[-tilt/2,tilt/2]].map(([a,b])=>project(u+a,v+b));
 const upper=corners.map(dot).join(' '), bottom=corners.map(([a,b])=>dot([a,b+6])).join(' ');
 const title=formatDay(d)+(d===27?tx(' · centro',' · center'):'')+(me?tx(' · tu posición',' · your position'):'');
 let html='<g class="spiral-tile" data-spiral-day="'+d+'" role="button" tabindex="0" aria-label="'+attr(title)+'"><title>'+attr(title)+'</title>';
 html+='<polygon points="'+bottom+'" fill="#201626" stroke="#6b5366" stroke-width="1.4"/><polygon class="spiral-top" points="'+upper+'" fill="'+(me?'#75516d':open?palette:'#392b46')+'" stroke="'+(selected?'#edcbe3':me?'#e4c5d6':accent)+'" stroke-width="'+(selected||me?2.2:1.35)+'"/>';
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
   const scale=cameraScale(...xy[day]);const w=(player.mine?34:30)*scale,h=(player.mine?43:38)*scale;const n=Math.min(items.length,4),row=Math.floor(i/4),col=i%4;const inRow=Math.min(n,items.length-row*4);
   const cx=x+(col-(inRow-1)/2)*18+(row%2?4:0),cy=y-3-row*14-(col%2?4:0);
   const title=(player.mine?tx('Vos','You')+' · ':'')+(player.id?sharedPlayerLabel(player):player.name);
   html+='<g class="spiral-player" data-spiral-player="'+attr(player.mine?'self':'peer')+'"><title>'+attr(title)+'</title>';
   if(player.mine)html+='<ellipse cx="'+cx+'" cy="'+cy+'" rx="14" ry="5.4" fill="#725674" stroke="#edcbe4" stroke-width="2.1"/>';
   if(sprites[player.avatar])html+=sprite(player.avatar,cx-w/2,cy-h+3,w,h);
   html+='</g>';
 }
 return html;
}
function draw(){
 if(legacy)return;
 const current=clamp(Number(s.day)||0,0,27);
 const list=players(), groups={};
 for(const p of list)(groups[Number(p.day)]??=[]).push(p);
 const centers=xy.map(([x,y])=>project(x,y)), isOwn=mode==='own', selectedDay=lastPick??current;
 const x=centers.map(p=>p[0]),y=centers.map(p=>p[1]);
 let minX=Math.min(...x)-53,maxX=Math.max(...x)+53,minY=Math.min(...y)-84,maxY=Math.max(...y)+35;
 if(isOwn){const [cX,cY]=centers[current];const cropW=svg.clientWidth<430?309:364;minX=cX-cropW/2;maxX=cX+cropW/2;minY=cY-144;maxY=cY+104}
 svg.setAttribute('viewBox',[minX,minY,maxX-minX,maxY-minY].map(x=>x.toFixed(1)).join(' '));
 const oldFocus=svg.contains(document.activeElement)?document.activeElement?.getAttribute('data-spiral-day'):null;
 const edge=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 let path='M'+dot(centers[0]);
 for(let i=1;i<centers.length-1;i++){
   const before=edge(centers[i],centers[i-1],.30),after=edge(centers[i],centers[i+1],.30);
   path+='L'+dot(before)+'Q'+dot(centers[i])+' '+dot(after);
 }
 path+='L'+dot(centers[centers.length-1]);
 let html='<defs><linearGradient id="mpaSpiralTrail"><stop stop-color="#967b45"/><stop offset=".52" stop-color="#cfacd0"/><stop offset="1" stop-color="#c5a783"/></linearGradient></defs><path d="'+path+'" fill="none" stroke="#211629" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="'+path+'" fill="none" stroke="url(#mpaSpiralTrail)" opacity=".87" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>';
 const order=centers.map((p,d)=>d).sort((a,b)=>centers[a][1]-centers[b][1]);
 for(const d of order)html+=tile(d,centers,groups,current);
 for(const d of order)html+=peopleAt(d,groups[d],centers);
 if(previousMarkup!==html){previousMarkup=html;svg.innerHTML=html;if(oldFocus!==null)svg.querySelector('[data-spiral-day="'+oldFocus+'"]')?.focus({preventScroll:true})}
 const statusKey=selectedDay+'|'+list.map(p=>p.name+':'+p.day+':'+p.mine).join('|');
 if(status.dataset.key!==statusKey){status.dataset.key=statusKey;setStatus(selectedDay,list)}
}
function queueDraw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
function selectDay(event){
 const tile=event.target.closest?.('[data-spiral-day]');if(!tile||didDrag)return;
 const d=Number(tile.dataset.spiralDay);if(!Number.isInteger(d)||d<0||d>=xy.length)return;
 lastPick=d;
 if(d<=Number(s.day)){view=d;render()}else queueDraw();
}
svg.addEventListener('click',selectDay);
svg.addEventListener('keydown',event=>{
 if(event.key!=='Enter'&&event.key!==' ')return;
 event.preventDefault();selectDay(event);
});
svg.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0)return;
 didDrag=false;gesture={id:event.pointerId,x:event.clientX,y:event.clientY,angle,rotating:false};
});
svg.addEventListener('pointermove',event=>{
 if(!gesture||gesture.id!==event.pointerId)return;
 const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
 if(!gesture.rotating&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.25){
  gesture.rotating=true;didDrag=true;svg.setPointerCapture(event.pointerId);
 }
 if(gesture.rotating){angle=gesture.angle+dx*.009;queueDraw()}
});
function end(event){if(gesture?.id===event.pointerId){gesture=null;if(didDrag)setTimeout(()=>{didDrag=false},80)}}
svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
function camera(next){mode=next;full.setAttribute('aria-pressed',String(mode==='full'));own.setAttribute('aria-pressed',String(mode==='own'));if(mode==='own')lastPick=null;queueDraw()}
full.onclick=()=>camera('full');own.onclick=()=>camera('own');
left.onclick=()=>{angle-=Math.PI/6;queueDraw()};right.onclick=()=>{angle+=Math.PI/6;queueDraw()};
function showLegacy(on){
 legacy=on;board.classList.toggle('spiral-active',!legacy);panel.hidden=legacy;fallback.setAttribute('aria-expanded',String(legacy));
 fallback.textContent=legacy?tx('Probar espiral 3D','Try the 3D spiral'):tx('Volver al tablero clásico','Back to classic board');
 if(!legacy)queueDraw();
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
  return html.replace('</script></html>', '\n' + spiralProgram + '\n</script></html>');
}
