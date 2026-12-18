// Soporte por mail: "¿Te trabaste?" abre el correo de la persona con los datos de su ficha ya escritos.
// Se inyecta dentro del script del juego original y usa sus variables: s (partida), word, $.
// soporte.mpa@rociodopazo.com reenvía a magiaparaatrevidos@gmail.com (redirección en Porkbun).
export const supportEmail = 'soporte.mpa@rociodopazo.com';
export const supportScript = String.raw`
(function mountMpaSupport(){
  const panel=document.getElementById('practicePanel');
  if(!panel||document.getElementById('mpaSupport'))return;
  document.head.insertAdjacentHTML('beforeend','<style>#mpaSupport{display:block;max-width:100%;width:fit-content;margin:14px auto 0;text-align:center;padding:6px 2px;border:0;background:none;color:#b49a60;font:600 .8rem/1.3 system-ui,sans-serif;letter-spacing:.02em;text-decoration:underline;text-decoration-color:rgba(150,123,69,.55);text-underline-offset:3px;cursor:pointer}#mpaSupport:hover,#mpaSupport:focus-visible{color:#d8c08a;outline:none;text-decoration-color:#d8c08a}</style>');
  const link=document.createElement('a');
  link.id='mpaSupport';
  link.textContent=word('¿Te trabaste o tuviste algún problema de acceso? Escribinos a soporte','Stuck or having trouble getting in? Write to support');
  const build=()=>{
    const name=(s&&s.name)||word('(sin apodo)','(no nickname)');
    const day=s&&Number.isInteger(s.day)?s.day:0;
    const when=new Date().toLocaleString('es-AR',{timeZone:'America/Argentina/Buenos_Aires'});
    const subject=word('Ayuda · Un día del otro lado','Help · Un día del otro lado');
    const body=word('Hola, me trabé en el juego.','Hi, I got stuck in the game.')+'\n\n'
      +word('Apodo: ','Nickname: ')+name+'\n'
      +word('Casilla: ','Square: ')+(day===0?word('Largada','Start'):day)+'\n'
      +word('Fecha: ','Date: ')+when+'\n\n'
      +word('Qué pasó (contalo como te salga):','What happened (in your own words):')+'\n';
    link.href='mailto:${supportEmail}?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  };
  link.addEventListener('pointerdown',build);link.addEventListener('focus',build);link.addEventListener('click',build);
  build();
  panel.append(link);
})();
`;
