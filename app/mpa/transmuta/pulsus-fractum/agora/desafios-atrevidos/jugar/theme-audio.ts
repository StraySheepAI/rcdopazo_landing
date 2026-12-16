export const themeAudioScript = String.raw`
(() => {
  if (globalThis.__mpaThemeAudio) return;
  globalThis.__mpaThemeAudio = true;
  const season = document.getElementById('season'), master = document.getElementById('sound');
  if (!season || !master) return;
  const normal = season.querySelector('option[value="normal"]');
  if (normal) normal.textContent = 'MPA';
  // Native normal was implicit until the player saved a theme choice.
  if (typeof s !== 'undefined' && !['normal','xmas','beach'].includes(s.season)) {
    season.value = 'xmas';
    s.season = 'xmas';
    if (typeof save === 'function') save();
    if (typeof paintSeason === 'function') paintSeason();
    if (typeof render === 'function') render();
  }
  const key = 'mpa.theme-music.v1';
  let enabled = true;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch (_) {}
  const button = document.createElement('button');
  button.id = 'mpa-theme-music';
  button.type = 'button';
  button.className = master.className;
  button.style.cssText = 'margin-inline-start:.4rem;min-height:40px;padding:.46rem .8rem;border-radius:999px;border:1px solid #b79a86;background:linear-gradient(150deg,#53364f,#272134);color:#f4e7da;font:inherit;font-size:.78rem;font-weight:750;cursor:pointer;';
  master.after(button);
  let ac, bus, timer, current, step = 0, next = 0, unsupported = false;
  const voices = new Set();
  const ownerTrack = new Audio();
  ownerTrack.loop = true;
  ownerTrack.preload = 'none';
  ownerTrack.setAttribute('playsinline','');
  let trackFailed=false, pendingTrack=false, interacted=false;
  const originalSelected = () => theme()==='normal' && !trackFailed;
  const playing = () => audible() && (originalSelected()
    ? !ownerTrack.paused && ownerTrack.readyState>=2
    : Boolean(bus && ac?.state==='running'));
  const themes = {
    normal: { bpm: 78, bass: [45,41,48,43], chords: [[57,60,64,71],[53,57,60,64],[55,60,64,67],[55,59,62,69]], melody: [76,74,72,71, 69,72,76,74, 79,76,74,72, 71,74,69,67], wave: 'sine' },
    xmas: { bpm: 126, bass: [48,48,48,48,41,48,43,43,48,48,48,48,41,48,43,48], chords: [[60,64,67],[60,64,67],[60,64,67],[60,64,67],[53,57,60],[60,64,67],[55,59,62,65],[55,59,62],[60,64,67],[60,64,67],[60,64,67],[60,64,67],[53,57,60],[60,64,67],[55,59,62,65],[60,64,67]] },
    beach: { bpm: 112, bass: [50,43,48,45], chords: [[57,62,65],[55,59,62],[55,60,64],[57,61,64]], melody: [77,74,72,74, 71,74,79,77, 76,72,67,72, 73,76,81,76], wave: 'triangle' },
  };
  // Jingle Bells chorus (James Pierpont, 1857): original Web Audio arrangement, no sampled recording.
  const jingleLead=[
    [[0,76,.83],[2,76,.83],[4,76,1.65]],
    [[0,76,.83],[2,76,.83],[4,76,1.65]],
    [[0,76,.85],[2,79,.86],[4,72,.89],[6,74,.85]],
    [[0,76,3.25]],
    [[0,77,.8],[2,77,.8],[4,77,.8],[6,77,.8]],
    [[0,77,.77],[2,76,.46],[3,76,.47],[4,76,.78],[6,76,.82]],
    [[0,74,.85],[2,74,.85],[4,76,.85],[6,74,.85]],
    [[0,79,2.8]],
  ];
  const jingleFinal=[
    ...jingleLead.slice(0,6),
    [[0,79,.84],[2,79,.84],[4,77,.84],[6,74,.84]],
    [[0,72,2.65]],
  ];
  const jingleChorus=jingleLead.concat(jingleFinal);
  const theme = () => themes[season.value] ? season.value : 'normal';
  function label() {
    const en = (document.documentElement.lang || '').startsWith('en');
    const playingNow=playing();
    const masterOff = master.getAttribute('aria-pressed') === 'false';
    button.textContent = unsupported && !originalSelected() ? (en ? 'Music unavailable' : 'Música no disponible')
      : masterOff ? (en ? 'Enable sound and music' : 'Activar sonido y música')
      : playingNow ? (en ? 'Mute music' : 'Silenciar música')
      : (en ? 'Enable music' : 'Activar música');
    button.setAttribute('aria-pressed', String(playingNow));
    button.disabled = unsupported && !originalSelected();
    button.dataset.playing = String(playingNow);
  }
  function tone(n, at, len, volume, wave, overtone = false) {
    const oscillator = ac.createOscillator(), envelope = ac.createGain(), hz = 440 * Math.pow(2,(n-69)/12);
    oscillator.type = wave; oscillator.frequency.value = hz;
    const attack = Math.min(len*.25, wave==='sine' ? .11 : .035);
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(volume,at+attack);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+len);
    oscillator.connect(envelope); envelope.connect(bus);
    oscillator.onended = () => { voices.delete(oscillator); oscillator.disconnect(); envelope.disconnect(); };
    voices.add(oscillator); oscillator.start(at); oscillator.stop(at+len+.02);
    if(overtone) tone(n+19,at,len*.53,volume*.21,'sine');
  }
  function drum(at, bass) {
    const osc = ac.createOscillator(), amp = ac.createGain();
    osc.type='sine'; osc.frequency.setValueAtTime(bass?150:850,at);
    osc.frequency.exponentialRampToValueAtTime(bass?51:230,at+.09);
    amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(bass?.12:.027, at+.008);
    amp.gain.exponentialRampToValueAtTime(.0001,at+.145);
    osc.connect(amp);amp.connect(bus);voices.add(osc);
    osc.onended=()=>{voices.delete(osc);osc.disconnect();amp.disconnect();};osc.start(at);osc.stop(at+.16);
  }
  let holidayNoise;
  function holidayDrum(kind, at, strength=1) {
    if(kind==='kick'){
      const osc=ac.createOscillator(), amp=ac.createGain();
      osc.type='sine';osc.frequency.setValueAtTime(139,at);
      osc.frequency.exponentialRampToValueAtTime(49,at+.105);
      amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(.114*strength,at+.008);
      amp.gain.exponentialRampToValueAtTime(.0001,at+.186);
      osc.connect(amp);amp.connect(bus);voices.add(osc);
      osc.onended=()=>{voices.delete(osc);osc.disconnect();amp.disconnect();};osc.start(at);osc.stop(at+.19);
      return;
    }
    if(!holidayNoise){
      const rate=ac.sampleRate||44100;holidayNoise=ac.createBuffer(1,Math.ceil(rate*.19),rate);
      const data=holidayNoise.getChannelData(0);
      let seed=5933;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648)-1;}
    }
    const src=ac.createBufferSource(), filt=ac.createBiquadFilter(), amp=ac.createGain(), clap=kind==='snare';
    const dur=clap?.13:.047;src.buffer=holidayNoise;filt.type=clap?'bandpass':'highpass';
    filt.frequency.value=clap?1820:6500;filt.Q.value=clap?.65:.50;
    amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime((clap?.087:.020)*strength,at+.006);
    amp.gain.exponentialRampToValueAtTime(.0001,at+dur);
    src.connect(filt);filt.connect(amp);amp.connect(bus);voices.add(src);
    src.onended=()=>{voices.delete(src);src.disconnect();filt.disconnect();amp.disconnect();};src.start(at);src.stop(at+dur+.006);
    if(clap)tone(49,at+.004,.085,.031*strength,'triangle');
  }
  function schedule() {
    if (!ac || ac.state !== 'running' || !bus) return;
    const song=themes[current], q=60/song.bpm, sub=q/2;
    if(next<ac.currentTime)next=ac.currentTime+.045;
    while(next<ac.currentTime+.24){
      let bar=Math.floor(step/8)%(current==='xmas'?jingleChorus.length:4), beat=step%8, chord=song.chords[bar], motif=song.melody;
      if(current==='normal'){
        if(beat===0){tone(song.bass[bar],next,q*3.6,.1,'sine');chord.forEach((n,i)=>tone(n,next+i*.067,q*3.75,.041,'sine'));}
        if([0,3,6].includes(beat)) tone(motif[bar*4+[0,3,6].indexOf(beat)+(step>=32&&beat===6?1:0)],next,q*1.75,.077,'sine',true);
      }else if(current==='xmas'){
        const swung=next+(beat%2===1?sub*.17:0);
        const kickPattern=bar%2?[0,3,7]:[0,5];
        if(kickPattern.includes(beat))holidayDrum('kick',swung,beat===0?1:.79);
        if(beat===2||beat===6)holidayDrum('snare',swung+.009,beat===6?.90:1);
        if(beat%2===1)holidayDrum('hat',swung,beat===7?1:.68);
        if(beat===0||beat===3||beat===5)tone(song.bass[bar]-12+(beat===5?7:0),swung,q*(beat===0?1.17:.61),beat===0?.067:.053,'triangle');
        if(beat===1||beat===5)chord.forEach((n,i)=>tone(n,swung+i*.013,q*.55,.019,'triangle'));
        const note=jingleChorus[bar].find(entry=>entry[0]===beat);
        if(note){
          tone(note[1],swung,q*note[2],beat===0?.073:.064,'triangle',true);
          tone(note[1]+12,swung+.010,q*Math.min(note[2],.44),.025,'sine');
        }
        if(beat===3||beat===7){
          const trins=beat===7&&bar%2===1?3:2;
          for(let i=0;i<trins;i++) tone([93,98,101][i],swung+i*sub*.23,q*.23,[.020,.014,.010][i],'triangle');
        }
      }else{
        if([0,3,6].includes(beat))tone(song.bass[bar]+(beat===6?12:0),next,q*.64,.096,'sine');
        if([1,3,5,7].includes(beat))chord.forEach((n,i)=>tone(n+12,next+i*.012,q*.33,.031,'triangle'));
        if([0,2,5,7].includes(beat))tone(motif[bar*4+[0,2,5,7].indexOf(beat)],next,q*.52,.065,'triangle',true);
        if([0,2,4,6].includes(beat))drum(next,beat===0||beat===4);
      }
      step=(step+1)%(current==='xmas'?jingleChorus.length*8:64);next+=sub;
    }
  }
  function stop() {
    clearInterval(timer); timer=null;
    if (!bus || !ac) return;
    const old = bus, now = ac.currentTime;
    old.gain.cancelScheduledValues(now);
    old.gain.setTargetAtTime(0, now, .023);
    for (const voice of voices) { try { voice.stop(now+.11); } catch (_) {} }
    voices.clear(); bus=null;
    setTimeout(()=>old.disconnect(),165);
  }
  const audible = () => enabled && !document.hidden && master.getAttribute('aria-pressed') !== 'false';
  function playOriginal() {
    if(!audible() || !originalSelected() || pendingTrack || !ownerTrack.paused) return;
    if(!ownerTrack.getAttribute('src'))ownerTrack.src='audio/mpa-theme.mp3?v=2';
    pendingTrack=true;
    ownerTrack.play().catch(error=>{
      if(error?.name==='NotSupportedError'){trackFailed=true;unlock();}
    }).finally(()=>{pendingTrack=false;if(!audible()||!originalSelected())ownerTrack.pause();label()});
  }
  for(const event of ['playing','pause','canplay','waiting'])ownerTrack.addEventListener(event,label);
  ownerTrack.addEventListener('error',()=>{trackFailed=true;ownerTrack.pause();if(audible()&&theme()==='normal')unlock();label()});
  function sync() {
    if (!audible()) {ownerTrack.pause();stop();label();return;}
    if (originalSelected()) {stop();if(interacted)playOriginal();label();return;}
    ownerTrack.pause();
    if (!ac || ac.state !== 'running') { stop(); label(); return; }
    const target=theme();
    if (bus && current===target) { label(); return; }
    stop(); current=target; step=0;
    bus=ac.createGain();bus.gain.value=0;
    bus.connect(ac.destination);
    bus.gain.setTargetAtTime(.32,ac.currentTime,.09);
    next=ac.currentTime+.045;
    schedule();timer=setInterval(schedule,70);label();
  }
  function unlock() {
    if (!audible()) return;
    interacted=true;
    if (originalSelected()){stop();playOriginal();label();}
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) { unsupported=true; label(); return; }
    try {
      if (!ac) {
        ac=new AC();
        ac.onstatechange=sync;
      }
      if (ac.state==='running') { sync(); return; }
      // Run in the trusted handler, not after an async load. The one-frame
      // zero-amplitude source covers WebKit's touch unlock path.
      if (typeof ac.createBufferSource === 'function') {
        const kick=ac.createBufferSource();
        kick.buffer=ac.createBuffer(1,1,ac.sampleRate || 44100);
        kick.connect(ac.destination); kick.onended=()=>kick.disconnect(); kick.start(0);
      }
      ac.resume().then(sync, label);
    } catch (_) {}
  }
  button.addEventListener('click', event=>{
    if (!event.isTrusted) return;
    enabled=!(playing() || pendingTrack && audible());
    try {localStorage.setItem(key,enabled?'on':'off');}catch(_){}
    if (enabled && master.getAttribute('aria-pressed')==='false') master.click();
    if (enabled) unlock();
    sync();
  });
  const userGesture = event => {
    if (!event.isTrusted || event.target?.closest?.('#mpa-theme-music, #sound')) return;
    if (event.type==='keydown' && (event.repeat || !['Enter',' '].includes(event.key))) return;
    if (audible() && (originalSelected()?ownerTrack.paused:!ac||ac.state!=='running')) unlock();
  };
  // pointerup covers touch browsers; click and keyboard provide reliable fallbacks.
  for(const evt of ['pointerup','touchend','click','keydown']) {
    document.addEventListener(evt,userGesture,{capture:true,passive:true});
  }
  master.addEventListener('click', event=>{ if (event.isTrusted && audible()) unlock(); });
  season.addEventListener('change', event=>{if((event.isTrusted||interacted)&&audible())unlock();sync()});
  new MutationObserver(sync).observe(master,{attributes:true,attributeFilter:['aria-pressed']});
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{ownerTrack.pause();stop()});
  window.addEventListener('pageshow',sync);
  label();
})();
`;

