import { readJSON } from './reto-store';
import { isGooglePreview, pilotPrefix, validEmail } from './google-pilot';
import { playerUuid } from './acceso';

export const registroPrefix=()=>isGooglePreview()?pilotPrefix:'mpa-reto-2027/v1/';
export type CorreoRegistro={id:string;name:string;email:string;via:string;registeredAt:number};

/** Only a durably saved, private email record for this exact player grants play. */
export async function correoRegistrado(id:string):Promise<CorreoRegistro|null>{
  if(!playerUuid.test(id))return null;
  const entry=(await readJSON<CorreoRegistro>(registroPrefix()+'correos/'+id+'.json'))?.value;
  return entry?.id===id&&validEmail(entry.email)?entry:null;
}
