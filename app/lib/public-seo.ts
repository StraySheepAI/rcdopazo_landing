import type { Metadata } from "next";
export const SITE = "https://www.rociodopazo.com";
export const isPreview = process.env.VERCEL_ENV !== "production";

export const publicPages = {
  "/": [
    "Rocío Dopazo — Arquitecta de triangulación sistémica",
    "Autora, artista y creadora de Magia para Atrevidos (MPA). Integro estructura, narrativa y arte para transformar la experiencia."
  ],
  "/mpa": [
    "Magia para Atrevidos · Rocío Dopazo",
    "Comunidad, juegos, prácticas y encuentros. Explorá las experiencias y territorios de Magia para Atrevidos (MPA)."
  ],
  "/mpa/que-es-mpa": [
    "¿Qué es MPA? · Magia para Atrevidos",
    "Conocé Magia para Atrevidos: transformación personal a través del juego, la narrativa y las experiencias compartidas."
  ],
  "/mpa/ego-sum": [
    "EgoSUM · Metalkimia · Rocío Dopazo",
    "Filosofía, experiencias de desidentificación y redirección metacognitiva y reconfiguración sistémica 1:1."
  ],
  "/mpa/transmuta/pulsus-fractum": [
    "Escuela de Metalkimia · Pulsus Fractum",
    "Una escuela para aprender a distinguir configuraciones, ampliar agencia y transformar experiencia en práctica. Conocé el Ágora y el recorrido formativo."
  ],
  "/obras": [
    "Obras de Rocío Dopazo",
    "Obras, libros y creaciones de Rocío Dopazo. Explorá su catálogo y producción artística."
  ],
  "/bitacora": [
    "Bitácora de fragmentos de presencia · Rocío Dopazo",
    "Una distinción sobre el ego, observación y la libertad de elegir desde la Metalkimia."
  ]
} as const;

export function publicMetadata(path: keyof typeof publicPages): Metadata {
  const [title, description] = publicPages[path];
  const url = SITE + path;
  return {
    title, description,
    alternates: { canonical: url },
    robots: isPreview ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: { title, description, type: "website", url, locale: "es_AR" },
  };
}

export const personalIdentity = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Rocío Dopazo",
  url: SITE + "/",
  description: publicPages["/"][1],
  image: SITE + "/rc-hero-retrato-luz.png",
  sameAs: [
    "https://portfolio.rociodopazo.com/",
    "https://www.instagram.com/egosumrocio/",
    "https://www.instagram.com/magiaparaatrevidos/",
  ],
};
