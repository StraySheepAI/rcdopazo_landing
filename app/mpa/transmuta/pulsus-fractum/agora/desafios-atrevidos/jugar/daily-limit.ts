// Una casilla por día (día de Argentina). Se inyecta dentro del script del juego original,
// así que usa sus variables: s (partida), view, remoteGroup, $, word, save, render, pending, advanceGame.
// El servidor también lo controla (jugar/grupo): esto es lo que ve la persona.
export const dailyLimitScript = String.raw`
const mpaToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Buenos_Aires'}).format(new Date());
const mpaDoneToday=()=>{const t=mpaToday();return remoteGroup.me?.advancedOn===t||s.mpaAdvancedOn===t;};
const mpaBlocked=()=>view===s.day&&s.day>0&&s.day<27&&!pending(s.day)&&mpaDoneToday();
const mpaDailyMessage=()=>word('Por hoy ya está. Mañana seguimos desde acá.','That’s it for today. Tomorrow we continue from here.');
const advanceBeforeDaily=advanceGame;
advanceGame=function(skip){
  if(mpaBlocked()){$('note').textContent=mpaDailyMessage();render();return;}
  const before=s.day;
  advanceBeforeDaily(skip);
  if(s.day>before&&before>0){s.mpaAdvancedOn=mpaToday();save();render();}
};
const renderBeforeDaily=render;
render=function(){
  renderBeforeDaily();
  const button=$('advance');
  if(!button)return;
  if(mpaBlocked()){
    button.disabled=true;button.dataset.mpaDaily='1';
    button.style.opacity='.5';button.style.filter='grayscale(.7)';button.style.cursor='default';
    button.textContent=word('Por hoy ya está · mañana seguimos','Done for today · see you tomorrow');
  }else if(button.dataset.mpaDaily){
    delete button.dataset.mpaDaily;
    button.style.opacity='';button.style.filter='';button.style.cursor='';
    if(!remoteGroup.inactive)button.disabled=false;
  }
};
render();
`;
