import { createDecipheriv } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export type Aula = {
  estudio: string;
  objetivo: string;
  bloques: Array<{ n: string; duracion: string; nombre: string; intro: string; ejercicio: string; ejemplo: string }>;
  escena: string;
  preguntas: string[];
  respuesta: string;
  juego: string;
  cierre: string;
};

export async function loadAula(): Promise<Aula | null> {
  const key = process.env.MPA_RADAR_CURSO_CONTENT_KEY ?? '';
  if (!/^[0-9a-f]{64}$/i.test(key)) return null;
  try {
    const media = await readFile(path.join(process.cwd(), 'private', 'mpa-radar', 'aula.bin'));
    const decipher = createDecipheriv('aes-256-gcm', Buffer.from(key, 'hex'), media.subarray(0, 12));
    decipher.setAuthTag(media.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(media.subarray(28)), decipher.final()]).toString('utf8')) as Aula;
  } catch {
    return null;
  }
}
