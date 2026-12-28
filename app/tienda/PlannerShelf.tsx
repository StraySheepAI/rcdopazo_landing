"use client";

import Image from "next/image";
import {useState} from "react";
import styles from "./storefront.module.css";

const editions = ["elegante", "equilibrado", "atrevido"] as const;
type Edition = typeof editions[number];
type Locale = "es" | "en";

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
      <p className={styles.plannerNotice}>{t.notice}</p>
    </section>
  );
}
