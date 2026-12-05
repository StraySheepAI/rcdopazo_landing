export const patterns = [
  {id:'five',name:'Cinco notas',degrees:'1 · 2 · 3 · 4 · 5',notes:[0,2,4,5,7],hint:'Probá con mmm, vibración de labios o una vocal cómoda. Buscá una emisión suave y pareja.'},
  {id:'arp',name:'Arpegio mayor',degrees:'1 · 3 · 5 · 8',notes:[0,4,7,12],hint:'Probá con nu o u. Escuchá la distancia entre las notas y dejá espacio al subir.'},
  {id:'down',name:'Descenso',degrees:'5 · 4 · 3 · 2 · 1',notes:[7,5,4,2,0],fixed:true,hint:'Empezá liviano en la nota alta. Dejá que la voz descienda con comodidad.'},
  {id:'agility',name:'Agilidad',degrees:'1 · 2 · 3 · 2 · 1 · 3 · 5 · 3 · 1',notes:[0,2,4,2,0,4,7,4,0],fixed:true,hint:'Usá la o na. Primero claridad y comodidad; después podés aumentar la velocidad.'},
  {id:'octave',name:'Octava completa',degrees:'1 · 2 · 3 · 4 · 5 · 6 · 7 · 8',notes:[0,2,4,5,7,9,11,12],hint:'Una vocal por nota, sin empujar al llegar al extremo del rango.'},
  {id:'thirds',name:'Terceras',degrees:'1 · 3 · 2 · 4 · 3 · 5 · 4 · 2 · 1',notes:[0,4,2,5,4,7,5,2,0],fixed:true,hint:'Probá con mi o nu. Escuchá cada intervalo antes de repetirlo.'}
];
export const noteName = n => ['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'][n%12]+(Math.floor(n/12)-1);
export function melody(pattern, direction='both') {
  const p=patterns.find(p=>p.id===pattern);
  if(!p) throw Error('Elegí un patrón válido.');
  if(p.fixed) return [...p.notes];
  if(direction==='down') return [...p.notes].reverse();
  if(direction==='up') return [...p.notes];
  return p.notes.concat(p.notes.slice(0,-1).reverse());
}
export function validate(c) {
  for(const k of ['start','end','bpm','gap','reps']) if(!Number.isFinite(c[k])) throw Error('Revisá los valores del entrenamiento.');
  if(!Number.isInteger(c.start)||!Number.isInteger(c.end)||c.start<36||c.end>84||c.start>c.end) throw Error('La tónica final debe ser igual o mayor a la inicial, entre Do2 y Do6.');
  if(c.bpm<40||c.bpm>180||c.gap<0||c.gap>10||!Number.isInteger(c.reps)||c.reps<1||c.reps>5) throw Error('Usá 40–180 BPM, pausas de 0–10 segundos y 1–5 repeticiones.');
  if(!['up','down','both','one'].includes(c.route)||!['up','down','both'].includes(c.melody)||!['direct','echo'].includes(c.mode)) throw Error('Revisá el recorrido y el acompañamiento.');
  const ns=melody(c.pattern,c.melody);
  const hi=(c.route==='one'?c.start:c.end)+Math.max(...ns);
  if(hi>96) throw Error('Ese patrón supera Do7. Bajá las tónicas.');
  return {low:c.start+Math.min(...ns),high:hi};
}
export function timeline(configs) {
  const events=[]; let t=0.3;
  configs.forEach((c,stage)=>{
    validate(c); const notes=melody(c.pattern,c.melody), beat=60/c.bpm;
    let roots=c.route==='one'?[c.start]:Array.from({length:c.end-c.start+1},(_,i)=>c.start+i);
    if(c.route==='down') roots.reverse();
    if(c.route==='both') roots=roots.concat(roots.slice(0,-1).reverse());
    roots.forEach((root,position)=>{
      for(let repeat=0;repeat<c.reps;repeat++){
        for(let pass=0;pass<(c.mode==='echo'?2:1);pass++){
          const phase=c.mode==='echo'?(pass===0?'Escuchá':'Tu turno'):'Cantá con el piano';
          notes.forEach((n,i)=>{
            const duration=beat*(i===notes.length-1?1.5:1);
            events.push({note:root+n,start:t,end:t+duration,sound:phase!=='Tu turno',phase,root,position,total:roots.length,repeat,stage,pattern:c.pattern});t+=duration;
          });
          if(c.mode==='echo'&&pass===0)t+=c.gap;
        }
        t+=c.gap;
      }
    });
    if(stage<configs.length-1)t+=3;
  });
  return {events,duration:t};
}
