import { createHmac, timingSafeEqual } from 'node:crypto';

export const retoPath = '/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos';
export const retoCookie = 'mpa_reto_acceso_v1';
export const maxAge = 7 * 24 * 60 * 60;

export function getRetoSecret() {
  try {
    const { key, pass } = JSON.parse(process.env.MPA_RETO_ACCESS ?? '');
    if (typeof key !== 'string' || !/^[a-f0-9]{64}$/.test(key) || typeof pass !== 'string' || !pass) return null;
    const secret=Buffer.from(key,'hex');
    return { key:process.env.VERCEL_ENV==='preview'?createHmac('sha256',secret).update('mpa-reto-google-piloto-v1').digest():secret, pass };
  } catch { return null; }
}
const mac = (key: Buffer, value: string) => createHmac('sha256', key).update(value).digest('hex');
const normalize = (v: string) => v.trim().replace(/\s+/g, ' ').toUpperCase();

export function issueRetoToken(code: string) {
  const config = getRetoSecret();
  if (!config || typeof code !== 'string' || code.length > 100 ||
      !timingSafeEqual(Buffer.from(mac(config.key, normalize(code))), Buffer.from(mac(config.key, normalize(config.pass))))) return null;
  const expiry = String(Math.floor(Date.now() / 1000) + maxAge);
  return expiry + '.' + mac(config.key, 'reto-v1.' + expiry);
}

// Quien ya tiene ficha no vuelve a escribir la clave: se le renueva sola.
export function renewRetoToken() {
  const config = getRetoSecret();
  if (!config) return null;
  const expiry = String(Math.floor(Date.now() / 1000) + maxAge);
  return expiry + '.' + mac(config.key, 'reto-v1.' + expiry);
}

export function hasRetoAccess(token?: string) {
  const config = getRetoSecret();
  const match = token?.match(/^(\d{10})\.([0-9a-f]{64})$/);
  if (!config || !match || Number(match[1]) <= Math.floor(Date.now() / 1000)) return false;
  return timingSafeEqual(Buffer.from(match[2]), Buffer.from(mac(config.key, 'reto-v1.' + match[1])));
}

export const playerCookie = 'mpa_reto_player_v1';
export const playerUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const playerSignature = (id:string,key:Buffer)=>mac(key,'lado-jugador-v1.'+id);
export function readPlayerId(token:string|undefined,key:Buffer) {
  const [id,proof,...rest]=(token??'').split('.');
  if(rest.length||!playerUuid.test(id??'')||!/^[a-f0-9]{64}$/.test(proof??''))return null;
  return timingSafeEqual(Buffer.from(proof),Buffer.from(playerSignature(id,key)))?id:null;
}
