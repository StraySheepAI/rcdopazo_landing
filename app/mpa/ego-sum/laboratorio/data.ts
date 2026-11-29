// Laboratorio Metalkímico — "Siendo mi propio motor"
// Para sumar un día nuevo: agregá un objeto en `dias` de la investigación que corresponda.
// Para abrir una investigación nueva: agregá un objeto al final de `investigaciones`.

export type Tiempo = "Evigila" | "Lude" | "Transmuta";

export type Dia = {
  dia: number; // número dentro del desafío de 90 días
  fecha: string; // "28/11/2026"
  tiempo: Tiempo;
  frase?: string; // la frase central del día
  textos?: string[]; // párrafos (con las palabras de Rocío)
  video?: string; // ruta dentro de /public, por ejemplo "/ego-sum/laboratorio/dia-01-evigila.mp4"
  publicado: boolean; // false = aparece como "próximamente"
  adelanto?: string; // texto corto para cuando todavía no está publicado
};

export type Investigacion = {
  numero: string;
  pregunta: string;
  estado: "abierta" | "en experimentación" | "integrada";
  dias: Dia[];
  metabole?: string; // la escribe Rocío al cerrar la investigación
};

export const desafio = {
  inicio: "28/11/2026",
  fin: "25/02/2027",
  totalDias: 90,
};

export const investigaciones: Investigacion[] = [
  {
    numero: "01",
    pregunta: "¿Cómo dejo de ser la que siempre piensa en un otro?",
    estado: "abierta",
    dias: [
      {
        dia: 1,
        fecha: "28/11/2026",
        tiempo: "Evigila",
        frase:
          "No quiero llegar al punto del agotamiento y de golpe no dirigirle la palabra a la persona. Quiero encontrar mi grado.",
        textos: [
          "Pongo límites de dos maneras: aguanto hasta agotarme, o desaparezco. Ninguna de las dos se dice en voz alta.",
          "Quiero poder marcar esos límites para recuperar mi energía cuando no hay intercambio recíproco, tanto energético como de consideración.",
        ],
        video: "/ego-sum/laboratorio/dia-01-evigila.mp4",
        publicado: true,
      },
      {
        dia: 2,
        fecha: "29/11/2026",
        tiempo: "Lude",
        adelanto: "Qué otras formas existen.",
        publicado: false,
      },
      {
        dia: 3,
        fecha: "30/11/2026",
        tiempo: "Transmuta",
        adelanto: "El cambio y la herramienta.",
        publicado: false,
      },
    ],
  },
];
