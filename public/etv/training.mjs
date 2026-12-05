import {patterns,noteName,melody,validate,timeline} from './engine.mjs';
const $=id=>document.getElementById(id);
let voiceManifest, voiceBuffers=new Map(), currentVoice=null;
const example=()=>document.getElementById('voice-example');
const voiceKey=()=>document.getElementById('demo-voice').value+'-'+document.getElementById('demo-sound').value;
let pattern='five',tab='free',prepared=null,lastRun=null,ctx,master,active=false,paused=false,starting=false,serial=0,clock,animation;
let scheduled=0,index=0,origin=0,run=null,voices=new Set(),keys=new Map(),recording,stream,recordURL,recordTimer;
const settings=['start','end','route','melody','mode','reps','bpm','gap'];
const read=()=>({pattern,start:+$('start').value,end:+$('end').value,route:$('route').value,melody:$('melody').value,mode:$('mode').value,reps:+$('reps').value,bpm:+$('bpm').value,gap:+$('gap').value});
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const error=e=>$('error').textContent=e instanceof Error?e.message:e;
function setState(s,detail=''){$('state').textContent=s;$('step').textContent=detail;}
function drawPiano(lo,hi){
  const bottom=Math.max(24,Math.floor(lo/12)*12),top=Math.min(108,Math.ceil((hi+1)/12)*12-1);
  if(keys.has(bottom)&&keys.has(top))return;
  keys.clear();$('piano').replaceChildren();
  const white=[];for(let n=bottom;n<=top;n++)if(![1,3,6,8,10].includes(n%12))white.push(n);
  let w=0;
  for(let n=bottom;n<=top;n++){
    const black=[1,3,6,8,10].includes(n%12),b=document.createElement('button');b.type='button';b.className=black?'black':'';b.setAttribute('aria-label',noteName(n));b.dataset.note=n;
    if(black){b.style.width=`${65/white.length}%`;b.style.left=`${w/white.length*100-32.5/white.length}%`;}
    else{b.textContent=noteName(n);w++;}
    b.onclick=()=>tap(n);keys.set(n,b);$('piano').append(b);
  }
  $('piano').style.minWidth=Math.max(420,white.length*28)+'px';
  $('piano-range').textContent=`Piano ${noteName(bottom)} – ${noteName(top)} · Deslizá para explorar el rango.`;
}
function highlight(n){for(const [m,b] of keys)b.classList.toggle('active',m===n);$('note').textContent=n==null?'—':noteName(n);if(n!=null){const b=keys.get(n),sc=$('piano-scroll');if(b){const left=b.offsetLeft;if(left<sc.scrollLeft||left+b.offsetWidth>sc.scrollLeft+sc.clientWidth)sc.scrollLeft=Math.max(0,left-sc.clientWidth/2);}}}
function uiPlaying(){
  $('settings').disabled=active||starting;
  document.querySelectorAll('#patterns button').forEach(b=>b.disabled=active||starting);
  for(const id of ['play','preview','prepare','guided-start','focus','demo-voice','demo-sound','hear-voice','voice-range'])$(id).disabled=active||starting;
  $('repeat').disabled=!lastRun||active||starting;
  $('pause').disabled=!active;$('stop').disabled=!active&&!starting;
  $('pause').textContent=paused?'Continuar':'Pausar';
}
function refresh(){
  $('bpm-label').textContent=$('bpm').value+' BPM';$('gap-label').textContent=$('gap').value+' s';
  const p=patterns.find(p=>p.id===pattern);$('instruction').textContent=p.hint;
  $('melody').disabled=p.fixed;
  document.querySelectorAll('#patterns button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pattern===pattern));
  try{const c=read(),r=validate(c),t=timeline([c]);error('');$('range').textContent=`Notas reales: ${noteName(r.low)} – ${noteName(r.high)} · Transposición automática de a 1 semitono.`;drawPiano(r.low,r.high);if(!active)$('duration').textContent=time(t.duration);}
  catch(e){$('range').textContent='Revisá tu rango antes de empezar.';error(e);}
}
function invalidate(){prepared=null;$('plan').hidden=true;}
async function audio(){
  if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Este navegador no permite reproducir el piano. Probá con Safari o Chrome actualizado.');ctx=new Audio();master=ctx.createGain();master.gain.value=+$('volume').value/100*.32;master.connect(ctx.destination);}
  if(ctx.state!=='running')await ctx.resume();if(ctx.state!=='running')throw Error('Activá el sonido tocando Empezar nuevamente.');
}
function pianoTone(note,t,duration){
  const f=440*2**((note-69)/12);
  [1,2.001,3.004,4.01,5.018].forEach((h,i)=>{
    const osc=ctx.createOscillator(),g=ctx.createGain(),amp=[.64,.19,.10,.048,.022][i];osc.frequency.value=f*h;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(amp*.25,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+duration+.2);
    osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+duration+.22);voices.add(osc);osc.onended=()=>{osc.disconnect();g.disconnect();voices.delete(osc);};
  });
}
function hush(){for(const v of voices){try{v.stop();}catch{}}voices.clear();}
function stop(message='Práctica detenida'){
  serial++;starting=false;active=false;paused=false;clearInterval(clock);cancelAnimationFrame(animation);hush();example().pause();highlight(null);uiPlaying();refresh();$('progress').value=0;$('elapsed').textContent='0:00';setState(message,'Podés ajustar el recorrido o volver a empezar.');
}
async function tap(n){if(active||starting)return;try{await audio();pianoTone(n,ctx.currentTime+.02,.45);highlight(n);setState('Piano activo',`${noteName(n)} · Audio habilitado`);}catch(e){error(e);}}
async function start(configs,{kind='Libre',preview=false}={}){
  stop('Preparando la guía…');example().hidden=true;error('');const token=serial;
  try{
    const snapshot=configs.map(c=>({...c})),built=timeline(snapshot);starting=true;uiPlaying();await audio();await loadVoice(token);if(token!==serial)return;
    run=built;run.configs=snapshot;run.kind=kind;run.preview=preview;
    if(!preview)lastRun={configs:snapshot,kind};
    const ranges=snapshot.map(validate);drawPiano(Math.min(...ranges.map(r=>r.low)),Math.max(...ranges.map(r=>r.high)));
    origin=ctx.currentTime;index=0;scheduled=0;active=true;starting=false;paused=false;$('completion').hidden=true;$('mode-badge').textContent=kind.toUpperCase();$('duration').textContent=time(run.duration);uiPlaying();
    function schedule(){
      if(token!==serial||!active||paused)return;
      const now=ctx.currentTime-origin;
      while(scheduled<run.events.length&&run.events[scheduled].start<now+.12){
        const e=run.events[scheduled++];if(e.sound&&e.end>now)tone(e.note,Math.max(origin+e.start,ctx.currentTime+.005),Math.max(.08,(e.end-e.start)*.78));
      }
    }
    function update(){
      if(token!==serial||!active)return;
      const now=ctx.currentTime-origin;
      if(!paused){
        while(index<run.events.length&&run.events[index].end<=now)index++;
        const e=run.events[index];
        if(e&&now>=e.start){highlight(e.note);const name=patterns.find(p=>p.id===e.pattern).name;setState(e.phase==='Cantá con el piano'?'Cantá con la guía':e.phase,`${run.configs.length>1?`Ejercicio ${e.stage+1}/${run.configs.length} · `:''}${name} · ${noteName(e.root)} · ${e.position+1}/${e.total} · Repetición ${e.repeat+1}`);$('player-hint').textContent=e.sound?patterns.find(p=>p.id===e.pattern).hint:'Tu turno: repetí el patrón sin guía sonora. La nota activa te acompaña visualmente.';}
        else{highlight(null);setState('Respirá y preparate',now<.3?'La guía sonora está lista.':'Pausa entre pasadas.');}
        $('progress').value=Math.min(1,now/run.duration);$('elapsed').textContent=time(Math.min(now,run.duration));
        if(now>=run.duration){active=false;clearInterval(clock);highlight(null);uiPlaying();setState(preview?'Patrón escuchado':'¡Práctica completa!',preview?'Ahora podés repetir con el recorrido elegido.':'Reconocé lo que exploraste hoy.');$('progress').value=1;$('completion').hidden=preview;return;}
      }
      animation=requestAnimationFrame(update);
    }
    schedule();clock=setInterval(schedule,25);update();
  }catch(e){if(token!==serial)return;stop('No pudimos iniciar la guía');error(e);}
}
async function pause(){
  if(!active)return;
  const token=serial;$('pause').disabled=true;
  try{if(paused){await ctx.resume();if(token!==serial)return;paused=false;}else{await ctx.suspend();if(token!==serial){if(ctx.state==='suspended')await ctx.resume();return;}paused=true;setState('Práctica en pausa','Continuá cuando quieras.');}uiPlaying();}catch(e){error('No se pudo cambiar la pausa. Volvé a iniciar la práctica.');stop();}
}
function switchTab(next){
  stop();tab=next;$('free-panel').hidden=next!=='free';$('guided-panel').hidden=next!=='guided';
  for(const k of ['free','guided']){$(k+'-tab').setAttribute('aria-selected',next===k);$(k+'-tab').tabIndex=next===k?0:-1;}
  $('mode-badge').textContent=next==='free'?'LIBRE':'GUIADA';$('play').hidden=next==='guided';$('preview').hidden=next==='guided';
  setState('Lista para cantar',next==='guided'?'Prepará tu práctica con el foco y rango elegidos.':'Elegí un patrón o tocá el piano.');
}
function prepare(){
  try{
    const c=read(),ids={coord:['down','five','thirds'],intervals:['five','thirds','arp'],agility:['five','thirds','agility']}[$('focus').value];
    prepared=ids.map(id=>({...c,pattern:id}));prepared.forEach(validate);
    const t=timeline(prepared);$('plan-list').replaceChildren(...prepared.map(p=>{const li=document.createElement('li');li.textContent=patterns.find(x=>x.id===p.pattern).name;return li;}));
    const rr=prepared.map(validate);$('plan-settings').textContent=`${noteName(Math.min(...rr.map(r=>r.low)))} – ${noteName(Math.max(...rr.map(r=>r.high)))} · ${c.bpm} BPM · ${c.reps} pasada(s) por tonalidad · ${time(t.duration)} de guía y pausas. Transiciones de 3 segundos entre ejercicios.`;
    $('plan').hidden=false;error('');setState('Práctica preparada','Respiración y cuerpo primero. Después empezamos.');
  }catch(e){prepared=null;$('plan').hidden=true;error(e);}
}
function discard(){if(recordURL)URL.revokeObjectURL(recordURL);recordURL=null;$('recording').pause();$('recording').removeAttribute('src');$('recording').load();$('recording').hidden=true;$('download').hidden=true;$('discard').hidden=true;$('record-status').textContent='Toma borrada de esta pestaña.';}
async function record(){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){$('record-status').textContent='La grabación necesita un navegador compatible y una conexión segura (HTTPS).';return;}
  $('record').disabled=true;$('record-status').textContent='Habilitá el micrófono para empezar. La toma queda sólo en esta pestaña.';
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    recording=new MediaRecorder(stream,mime?{mimeType:mime}:{});const chunks=[];
    recording.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    recording.onstop=()=>{
      clearTimeout(recordTimer);stream?.getTracks().forEach(t=>t.stop());
      if(chunks.length){if(recordURL)URL.revokeObjectURL(recordURL);const blob=new Blob(chunks,{type:recording.mimeType});recordURL=URL.createObjectURL(blob);$('recording').src=recordURL;$('recording').hidden=false;$('download').href=recordURL;$('download').download='mi-practica-etv.'+(blob.type.includes('mp4')?'m4a':'webm');$('download').hidden=false;$('discard').hidden=false;$('record-status').textContent='Toma lista. Escuchala o descargala antes de cerrar la pestaña.';}else $('record-status').textContent='La toma no contiene audio. Probá nuevamente.';
      $('record').disabled=false;$('record-stop').disabled=true;
    };
    recording.onerror=()=>{$('record-status').textContent='El navegador no pudo completar la grabación.';stream?.getTracks().forEach(t=>t.stop());$('record').disabled=false;$('record-stop').disabled=true;};
    recording.start();$('record-stop').disabled=false;$('record-status').textContent='● Grabando tu voz · Máximo 2 minutos. Si usás piano, ponete auriculares.';recordTimer=setTimeout(()=>finishRecord(),120000);
  }catch(e){stream?.getTracks().forEach(t=>t.stop());$('record').disabled=false;$('record-stop').disabled=true;$('record-status').textContent=e.name==='NotAllowedError'?'Micrófono no habilitado. Podés seguir entrenando sin grabar.':'No se pudo abrir el micrófono. Revisá que esté disponible.';}
}
function finishRecord(){if(recording&&recording.state!=='inactive')recording.stop();}
patterns.forEach(p=>{const b=document.createElement('button');b.type='button';b.dataset.pattern=p.id;const name=document.createElement('span');name.textContent=p.name;const small=document.createElement('small');small.textContent=p.degrees;b.append(name,small);b.onclick=()=>{stop();pattern=p.id;invalidate();refresh();};$('patterns').append(b);});
for(let n=36;n<=84;n++)for(const id of ['start','end']){const o=document.createElement('option');o.value=n;o.textContent=noteName(n);$(id).append(o);}
$('start').value=60;$('end').value=62;
for(const id of settings)$(id).oninput=()=>{if(active||starting)stop();invalidate();refresh();};
for(const [id,step] of [['lower',-1],['higher',1]])$(id).onclick=()=>{const c=read();if(c.start+step<36||c.end+step>84){error('Llegaste al límite disponible.');return;}$('start').value=c.start+step;$('end').value=c.end+step;invalidate();refresh();};
for(const t of ['free','guided']){$(t+'-tab').onclick=()=>switchTab(t);$(t+'-tab').onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?'free':e.key==='End'?'guided':t==='free'?'guided':'free';switchTab(next);$(next+'-tab').focus();}};}
$('focus').onchange=invalidate;$('prepare').onclick=prepare;
$('guided-start').onclick=()=>{if(prepared)start(prepared,{kind:'Guiada'});};
$('play').onclick=()=>start([read()]);$('preview').onclick=()=>{const c=read();start([{...c,route:'one',reps:1,mode:'direct'}],{kind:'Escucha',preview:true});};
$('stop').onclick=()=>stop();$('pause').onclick=pause;$('repeat').onclick=()=>{if(lastRun)start(lastRun.configs,{kind:lastRun.kind});};
$('volume').oninput=()=>{$('volume-label').textContent=$('volume').value+'%';if(master)master.gain.setTargetAtTime(+$('volume').value/100*.32,ctx.currentTime,.02);};
$('celebrate').onclick=()=>{$('celebrate').textContent='¡Práctica reconocida! ✦';$('celebrate').disabled=true;};
$('record').onclick=record;$('record-stop').onclick=finishRecord;$('discard').onclick=discard;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!paused)pause();});
window.addEventListener('pagehide',()=>{stop();finishRecord();stream?.getTracks().forEach(t=>t.stop());if(recordURL)URL.revokeObjectURL(recordURL);});
refresh();uiPlaying();

async function loadVoice(token){
  if($('demo-sound').value==='piano'){currentVoice=null;return;}
  $('voice-status').textContent='Preparando la voz de demostración…';
  if(!voiceManifest){const r=await fetch('/etv/voices.json');if(!r.ok)throw Error('No se pudo cargar la biblioteca vocal.');voiceManifest=await r.json();}
  const key=voiceKey(),entry=voiceManifest[key];if(!entry)throw Error('Esta muestra vocal no está disponible.');
  if(!voiceBuffers.has(key)){const r=await fetch(entry.url);if(!r.ok)throw Error('No se pudo descargar la voz. Volvé a intentar.');const buffer=await ctx.decodeAudioData(await r.arrayBuffer());voiceBuffers.set(key,buffer);}
  if(token!==serial)return;
  currentVoice={...entry,buffer:voiceBuffers.get(key)};
  $('voice-status').textContent=($('demo-voice').value==='female'?'Voz femenina':'Voz masculina')+' · '+($('demo-sound').value==='lip'?'Lip trill':'Vocal '+$('demo-sound').value.toUpperCase())+' · Lista para los patrones.';
}
function tone(note,t,duration){
  if(!currentVoice){pianoTone(note,t,duration);return;}
  const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=currentVoice.buffer;src.playbackRate.value=2**((note-currentVoice.midi)/12);src.loop=true;src.loopStart=.015;src.loopEnd=Math.max(.04,src.buffer.duration-.015);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(1.25,t+.025);g.gain.setValueAtTime(1.25,t+Math.max(.03,duration-.03));g.gain.exponentialRampToValueAtTime(.0001,t+duration+.025);src.connect(g);g.connect(master);src.start(t,.02);src.stop(t+duration+.04);voices.add(src);src.onended=()=>{src.disconnect();g.disconnect();voices.delete(src);};
}
function changeVoice(){stop();currentVoice=null;example().pause();example().hidden=true;example().removeAttribute('src');example().load();$('voice-status').textContent='Voz elegida. Escuchá su ejemplo natural o empezá un patrón.';}
$('demo-voice').onchange=changeVoice;$('demo-sound').onchange=changeVoice;
$('voice-range').onclick=()=>{stop();const low=$('demo-voice').value==='female'?60:48;$('start').value=low;$('end').value=low+2;invalidate();refresh();$('voice-status').textContent='Registro orientativo aplicado. Ajustalo a tu comodidad antes de cantar.';};
$('hear-voice').onclick=async()=>{
  stop();const key=voiceKey(),token=serial;
  if($('demo-sound').value==='piano'){$('preview').click();return;}
  $('hear-voice').disabled=true;
  try{if(!voiceManifest){const r=await fetch('/etv/voices.json');if(!r.ok)throw Error('No se pudo cargar la biblioteca vocal.');voiceManifest=await r.json();}if(token!==serial)return;example().src=voiceManifest[key].example;example().hidden=false;await example().play();if(token!==serial){example().pause();return;}$('voice-status').textContent='Escuchando la grabación natural · '+($('demo-sound').value==='lip'?'Lip trill':'Vocal '+$('demo-sound').value.toUpperCase());}
  catch(e){error('No se pudo reproducir el ejemplo. Tocá el control de audio para volver a intentar.');}
  finally{$('hear-voice').disabled=active||starting;}
};
