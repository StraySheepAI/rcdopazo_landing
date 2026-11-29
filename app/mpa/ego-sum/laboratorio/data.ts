// Laboratorio Metalkímico — "Siendo mi propio motor"
// Para sumar un día: agregá (o completá) un objeto en `dias` de la investigación que corresponda
// y poné `publicado: true`. La barra de 90 días y "Hoy en el laboratorio" se actualizan solas.
// Para abrir una investigación nueva: agregá un objeto al final de `investigaciones`.

export type Tiempo = "Evigila" | "Lude" | "Transmuta";

export type Dia = {
  dia: number; // número dentro del desafío (1 a 90)
  tiempo: Tiempo;
  frase?: string; // la frase central del día
  textos?: string[]; // párrafos, con las palabras de Rocío
  video?: string; // ruta dentro de /public
  poster?: string; // imagen de portada del video, dentro de /public
  reel?: string; // link al reel en Instagram (si no hay, se usa el perfil)
  publicado: boolean; // false = aparece apagado, como "próximamente"
  adelanto?: string; // texto corto mientras no está publicado
};

export type Investigacion = {
  numero: string;
  pregunta: string;
  estado: "abierta" | "en experimentación" | "integrada";
  dias: Dia[];
  metabole?: string; // la escribe Rocío al cerrar la investigación
};

export const desafio = {
  inicioISO: "2026-11-28", // Día 1
  inicio: "28/11/2026",
  fin: "25/02/2027",
  totalDias: 90,
  instagram: "https://www.instagram.com/egosumlab",
};

export const investigaciones: Investigacion[] = [
  {
    numero: "01",
    pregunta: "¿Cómo dejo de ser la que siempre piensa en un otro?",
    estado: "abierta",
    dias: [
      {
        dia: 1,
        tiempo: "Evigila",
        frase:
          "No quiero llegar al punto del agotamiento y de golpe no dirigirle la palabra a la persona. Quiero encontrar mi grado.",
        textos: [
          "Pongo límites de dos maneras: aguanto hasta agotarme, o desaparezco. Ninguna de las dos se dice en voz alta.",
          "Quiero poder marcar esos límites para recuperar mi energía cuando no hay intercambio recíproco, tanto energético como de consideración.",
        ],
        video: "/ego-sum/laboratorio/dia-01-evigila.mp4",
        poster: "/ego-sum/laboratorio/dia-01-evigila.jpg",
        publicado: true,
      },
      { dia: 2, tiempo: "Lude", adelanto: "Qué otras formas existen.", publicado: false },
      { dia: 3, tiempo: "Transmuta", adelanto: "El cambio y la herramienta.", publicado: false },
    ],
  },
];

// Ayudas
export function fechaDeDia(n: number): string {
  const [y, m, d] = desafio.inicioISO.split("-").map(Number);
  const f = new Date(Date.UTC(y, m - 1, d + n - 1));
  return `${String(f.getUTCDate()).padStart(2, "0")}/${String(f.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function diasPublicados() {
  return investigaciones.flatMap((inv) => inv.dias.filter((d) => d.publicado).map((d) => ({ ...d, inv })));
}
