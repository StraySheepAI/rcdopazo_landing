// Laboratorio Metalkímico — "Siendo mi propio motor"
//
// Cómo se carga:
// - Cada día es un objeto en `dias` de su investigación. Poné `publicado: true` cuando sale.
// - Las puertas se arman solas: Puerta 1 = días 1-2-3, Puerta 2 = días 4-5-6, y así hasta la 30.
// - Transmuta puede llevar más tiempo: se publica como "en experimentación" y, cuando se integra,
//   se cambia `estadoTransmuta` a "integrada" y se agrega `metabole` a la investigación.
// - Una investigación puede seguir en la puerta siguiente: sus días simplemente caen ahí.

export type Tiempo = "Evigila" | "Lude" | "Transmuta";

export type Dia = {
  dia: number; // 1 a 90
  tiempo: Tiempo;
  frase?: string;
  textos?: string[];
  video?: string; // ruta dentro de /public
  poster?: string; // portada del video, dentro de /public
  reel?: string; // link al reel en Instagram (si no hay, se usa el perfil)
  estadoTransmuta?: "en experimentación" | "integrada";
  publicado: boolean;
  adelanto?: string;
};

export type Investigacion = {
  numero: string;
  pregunta: string;
  estado: "abierta" | "en experimentación" | "integrada";
  dias: Dia[];
  metabole?: string; // la escribe Rocío al integrar
};

export const desafio = {
  inicioISO: "2026-11-28", // Día 1
  inicio: "28/11/2026",
  fin: "25/02/2027",
  totalDias: 90,
  diasPorPuerta: 3,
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

// ——— Ayudas ———

export const rutaExperimento = "/mpa/ego-sum/experimentos/siendo-mi-propio-motor";

export function diaDeHoy(): number {
  const [y, m, dd] = desafio.inicioISO.split("-").map(Number);
  const inicioBA = Date.UTC(y, m - 1, dd, 3, 0); // 00:00 en Buenos Aires
  const n = Math.floor((Date.now() - inicioBA) / 86400000) + 1;
  return Math.min(Math.max(n, 1), desafio.totalDias);
}

export const totalPuertas = Math.ceil(desafio.totalDias / desafio.diasPorPuerta);

export function puertaDeDia(n: number) {
  return Math.ceil(n / desafio.diasPorPuerta);
}

export function diasDePuerta(p: number): number[] {
  const desde = (p - 1) * desafio.diasPorPuerta + 1;
  return Array.from({ length: desafio.diasPorPuerta }, (_, i) => desde + i);
}

export function fechaDeDia(n: number): string {
  const [y, m, d] = desafio.inicioISO.split("-").map(Number);
  const f = new Date(Date.UTC(y, m - 1, d + n - 1));
  return `${String(f.getUTCDate()).padStart(2, "0")}/${String(f.getUTCMonth() + 1).padStart(2, "0")}`;
}

export type DiaConInv = Dia & { inv: Investigacion };

export function todosLosDias(): DiaConInv[] {
  return investigaciones.flatMap((inv) => inv.dias.map((d) => ({ ...d, inv })));
}

export function diaPorNumero(n: number): DiaConInv | undefined {
  return todosLosDias().find((d) => d.dia === n);
}

export function diasPublicados(): DiaConInv[] {
  return todosLosDias()
    .filter((d) => d.publicado)
    .sort((a, b) => a.dia - b.dia);
}

export function puertaAbierta(p: number) {
  return diasDePuerta(p).some((n) => diaPorNumero(n)?.publicado);
}

export function rutaPuerta(p: number) {
  return `${rutaExperimento}/puerta/${String(p).padStart(2, "0")}`;
}
