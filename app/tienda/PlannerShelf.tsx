"use client";

import Image from "next/image";
import {useState} from "react";
import styles from "./storefront.module.css";

const editions = ["elegante", "equilibrado", "atrevido"] as const;
type Edition = typeof editions[number];
type Locale = "es" | "en";

const approvedCollection = {
  es: {
    title: "Más formas de elegir.",
    intro: "Cuatro recursos imprimibles. Elegí el grado de diseño y conocé la propuesta de cada uno.",
    personal: "Desarrollo personal",
    organizations: "Organizaciones",
    status: "Compra aún no habilitada",
    items: [
      {key:"mapa", title:"Mapa de Elección 2027", sub:"Desarrollo personal · A3 y A4", detail:"Tablero anual de elección con imágenes y palabras recortables. Organizá lo que querés construir.", plus:"Tablero digital para registrar elecciones, fotografías y movimientos."},
      {key:"pulsus", title:"Pulsus · 30 días", sub:"Desarrollo personal · A4 y Carta", detail:"Tres acciones, 30 días y cuatro momentos de revisión. Observá el movimiento sin convertirlo en una exigencia.", plus:"Registro digital de acciones y revisiones."},
      {key:"vigilia", title:"Cartas de Vigilia", sub:"Desarrollo personal · A4 y Carta", detail:"27 escenas ilustradas y preguntas para descubrir perspectivas. Incluye guía, reverso y bitácora; no es tarot.", plus:"Mazo digital con revelación gradual y bitácora."},
      {key:"editorial", title:"Vision Editorial Lite", sub:"Organizaciones · A4 y Carta", detail:"Nueve hojas para conectar estrategia, calendario, guiones, producción, feed, métricas y decisiones.", plus:"Tablero digital integrado por pieza."},
    ],
  },
  en: {
    title: "More ways to choose.",
    intro: "Four printable resources. Choose the design configuration and explore each one.",
    personal: "Personal development",
    organizations: "Organizations",
    status: "Purchases not yet enabled",
    items: [
      {key:"mapa", title:"Mapa de Elección 2027", sub:"Personal development · A3 and A4", detail:"Annual choice board with cut-out images and words. Organize what you want to build.", plus:"Digital board to record choices, photographs and moves."},
      {key:"pulsus", title:"Pulsus · 30 días", sub:"Personal development · A4 and US Letter", detail:"Three actions, 30 days and four check-ins. Observe movement without turning it into a demand.", plus:"Digital action and reflection log."},
      {key:"vigilia", title:"Cartas de Vigilia", sub:"Personal development · A4 and US Letter", detail:"27 illustrated scenes and questions for discovering perspectives. Includes guide, card backs and journal; not tarot.", plus:"Digital deck with gradual reveal and journal."},
      {key:"editorial", title:"Vision Editorial Lite", sub:"Organizations · A4 and US Letter", detail:"Nine sheets connecting strategy, calendar, scripts, production, feed, metrics and decisions.", plus:"Digital board organized by content item."},
    ],
  }
} as const;

const copy = {
  es: {
    eyebrow: "Imprimibles · Magia para Atrevidos",
    title: "Una semana. Un año. Tus movimientos.",
    intro: "Organizá tu tiempo y elegí cómo querés vivirlo. Tres configuraciones de un mismo sistema, para imprimir y usar a tu manera.",
    select: "Elegí tu configuración",
    descriptions: {
      elegante: "Planificación en papel, sin experiencia digital adicional.",
      equilibrado: "Planificación en papel con un complemento interactivo.",
      atrevido: "Planificación en papel y una experiencia digital más amplia.",
    },
    annual: "Un año para no embolarte",
    annualSub: "Mapa anual 2027",
    annualBase: "Un año de un vistazo en PDF.",
    annualPlus: "Complemento digital por definir.",
    annualFull: "Mapa digital de 12 meses y bitácora de movimientos.",
    weekly: "Una semana para no embolarte",
    weeklySub: "Planificador semanal reutilizable",
    weeklyBase: "Planificador en PDF para imprimir cada semana.",
    weeklyPlus: "Tu movimiento · experiencia interactiva.",
    weeklyFull: "Tu movimiento y experiencia de las 24 monedas.",
    combo: "El año y la semana",
    comboSub: "Pack de ambos planificadores",
    comboBase: "Dos PDF, en la misma configuración.",
    comboPlus: "Incluye Tu movimiento; complemento anual por definir.",
    comboFull: "Incluye el mapa anual, Tu movimiento y las 24 monedas.",
    coming: "Próximamente",
    notice: "Lanzamiento en preparación. Compras aún no habilitadas.",
    preview: "Vista previa",
  },
  en: {
    eyebrow: "Printables · Magia para Atrevidos",
    title: "One week. One year. Your moves.",
    intro: "Organize your time and choose how to live it. Three configurations of the same system, to print and use your way.",
    select: "Choose your configuration",
    descriptions: {
      elegante: "Paper planning, with no additional digital experience.",
      equilibrado: "Paper planning with an interactive companion.",
      atrevido: "Paper planning and an expanded digital experience.",
    },
    annual: "A year to break the routine",
    annualSub: "2027 year-at-a-glance planner",
    annualBase: "A year at a glance in PDF format.",
    annualPlus: "Digital companion to be defined.",
    annualFull: "12-month digital map and movement journal.",
    weekly: "A week to break the routine",
    weeklySub: "Reusable weekly planner",
    weeklyBase: "PDF planner to print every week.",
    weeklyPlus: "Your move · interactive experience.",
    weeklyFull: "Your move and the 24 coins experience.",
    combo: "The year and the week",
    comboSub: "Both planners together",
    comboBase: "Two PDFs in the same configuration.",
    comboPlus: "Includes Your move; annual companion to be defined.",
    comboFull: "Includes the annual map, Your move and the 24 coins.",
    coming: "Coming soon",
    notice: "Launching soon. Purchases are not yet available.",
    preview: "Preview",
  },
};

export function PlannerShelf({locale}: {locale: Locale}) {
  const [edition, setEdition] = useState<Edition>("elegante");
  const t = copy[locale];
  const collection = approvedCollection[locale];
  const details = edition === "elegante" ? [] : edition === "equilibrado" ? [t.annualPlus, t.weeklyPlus, t.comboPlus] : [t.annualFull, t.weeklyFull, t.comboFull];
  const cards = [
    {key:"annual", title:t.annual, sub:t.annualSub, detail:t.annualBase, image:["annual"]},
    {key:"weekly", title:t.weekly, sub:t.weeklySub, detail:t.weeklyBase, image:["weekly"]},
    {key:"combo", title:t.combo, sub:t.comboSub, detail:t.comboBase, image:["annual","weekly"]},
  ];
  return (
    <section className={styles.plannerShelf} id="imprimibles" aria-labelledby="planner-title">
      <div className={styles.plannerHeader}>
        <p className={styles.eyebrow}><span aria-hidden="true"/>{t.eyebrow}</p>
        <h2 id="planner-title">{t.title}</h2>
        <p className={styles.bodyCopy}>{t.intro}</p>
      </div>
      <div className={styles.plannerSelector} role="group" aria-label={t.select}>
        <p className={styles.byline}>{t.select}</p>
        <div className={styles.plannerOptions}>
          {editions.map(option => <button key={option} type="button" aria-pressed={edition===option} onClick={()=>setEdition(option)}>{option[0].toUpperCase()+option.slice(1)}</button>)}
        </div>
      </div>
      <p className={styles.plannerDescription} aria-live="polite">{t.descriptions[edition]}</p>
      <div className={styles.plannerGrid} aria-live="polite">
        {cards.map((card,i)=><article key={card.key} className={styles.plannerCard}>
          <div className={styles.plannerArt} data-pair={card.image.length===2}>
            {card.image.map(family=><Image key={family} src={`/imprimibles/${family}-${edition}.webp`} width={660} height={485} unoptimized alt={`${t.preview}: ${family==="annual"?t.annualSub:t.weeklySub} · ${edition}`} />)}
          </div>
          <div className={styles.plannerInformation}>
            <p className={styles.byline}>{card.sub}</p>
            <h3>{card.title}</h3>
            <p>{card.detail}</p>
            {details[i] && <p>{details[i]}</p>}
            <button type="button" className={styles.plannerComing} disabled>{t.coming}</button>
          </div>
        </article>)}
      </div>
      <section className={styles.approvedCollection} aria-labelledby="approved-collection-title">
        <div className={styles.plannerHeader}>
          <p className={styles.eyebrow}><span aria-hidden="true"/>RD Store · MPA</p>
          <h2 id="approved-collection-title">{collection.title}</h2>
          <p className={styles.bodyCopy}>{collection.intro}</p>
        </div>
        <div className={styles.approvedCollectionGrid} aria-live="polite">
          {collection.items.map(item => <article key={item.key} className={styles.plannerCard} data-product={item.key}>
            <div className={styles.plannerArt}>
              <Image src={`/imprimibles/${item.key}-${edition}.webp`} width={660} height={485} unoptimized alt={`${t.preview}: ${item.title} · ${edition}`} />
            </div>
            <div className={styles.plannerInformation}>
              <p className={styles.byline}>{item.sub}</p>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
              {edition === "atrevido" && <p>{item.plus}</p>}
              <p className={styles.approvedCollectionStatus}>{collection.status}</p>
            </div>
          </article>)}
        </div>
      </section>
      <p className={styles.plannerNotice}>{t.notice}</p>
    </section>
  );
}
