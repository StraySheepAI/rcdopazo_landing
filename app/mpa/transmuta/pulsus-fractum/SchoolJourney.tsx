"use client";

import { useState } from "react";
import styles from "./school-journey.module.css";

const journey = {
  agora: {
    title: "Ágora",
    action: "Explorar",
    status: "Experiencia abierta",
    symbol: "◉",
    description: "El espacio común de la Escuela. Conocé la propuesta, participá de experiencias abiertas y comenzá a observar cómo elegís.",
  },
  facilitation: {
    title: "Facilitación",
    action: "Sostener",
    status: "Primer tramo formativo",
    symbol: "✧",
    description: "Aprender a sostener un contexto de exploración, acompañar la observación y facilitar el tránsito de otras personas sin decidir por ellas.",
  },
  coach: {
    title: "Coach metalkímico",
    action: "Intervenir",
    status: "Formación base",
    symbol: "◈",
    description: "Aprender a intervenir sobre una configuración: distinguir relaciones, reconocer el campo de intervención y acompañar elecciones posibles.",
  },
  custos: {
    title: "Custos",
    action: "Distinguir",
    status: "Trayecto paralelo",
    symbol: "◌",
    description: "Uno de los dos caminos de profundización tras la base: observar, delimitar y reconocer qué merece atención en una configuración.",
  },
  reconfigura: {
    title: "Reconfiguración",
    action: "Reconfigurar",
    status: "Trayecto paralelo",
    symbol: "✦",
    description: "El otro camino de profundización: reconocer una configuración y trabajar sobre las relaciones y decisiones que permiten transformarla.",
  },
  architecture: {
    title: "Arquitectura",
    action: "Integrar",
    status: "Después de ambos trayectos",
    symbol: "△",
    description: "Integrar Custos y Reconfiguración en una mirada sistémica capaz de reconocer, diseñar y sostener configuraciones. Este tramo sucede después de los dos caminos de profundización.",
  },
} as const;

type Stage = keyof typeof journey;

export function SchoolJourney({ onEnterAgora }: { onEnterAgora: () => void }) {
  const [selected, setSelected] = useState<Stage>("agora");
  const current = journey[selected];
  const node = (stage: Stage) => {
    const item = journey[stage];
    return (
      <button key={stage} className={styles.stageButton} type="button" aria-pressed={selected === stage} aria-controls="school-journey-detail" onClick={() => setSelected(stage)}>
        <span className={styles.medallion} aria-hidden="true">{item.symbol}</span>
        <span className={styles.stageLabel}>
          <small>{item.action}</small>
          <b>{item.title}</b>
          <span>{item.status}</span>
        </span>
      </button>
    );
  };

  return (
    <section className={styles.section} id="recorrido-formativo" aria-labelledby="school-journey-title">
      <header className={styles.heading}>
        <p>La formación · un recorrido en espiral</p>
        <h2 id="school-journey-title">Cada movimiento abre otra forma de intervenir.</h2>
        <span>Empezás en un contexto abierto. Después se profundiza progresivamente: sostener, intervenir y, por dos caminos complementarios, integrar.</span>
      </header>
      <div className={styles.scene}>
        <div className={styles.depth} aria-hidden="true"><i /><i /><i /></div>
        <svg className={styles.route} viewBox="0 0 960 520" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="journey-flow" x1="72" y1="440" x2="888" y2="70" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--rd-gold-shadow)" stopOpacity=".25"/><stop offset=".45" stopColor="var(--rd-gold)" stopOpacity=".86"/><stop offset=".8" stopColor="#d379b5" stopOpacity=".77"/><stop offset="1" stopColor="var(--rd-gold)" stopOpacity=".38"/>
            </linearGradient>
          </defs>
          <ellipse cx="480" cy="260" rx="429" ry="229" stroke="var(--rd-gold)" strokeOpacity=".15" strokeDasharray="2 8"/>
          <ellipse cx="480" cy="260" rx="349" ry="164" stroke="#a67ca6" strokeOpacity=".12"/>
          <path d="M160 400 C64 393 44 270 90 169 C106 135 130 111 160 110 C236 82 361 73 480 110" stroke="url(#journey-flow)" strokeWidth="2.3" strokeLinecap="round" strokeDasharray="1 7"/>
          <path d="M480 110 C619 43 735 47 800 113 M480 110 C620 172 610 318 800 400 M800 113 C830 257 697 400 480 400 M800 400 C702 449 555 444 480 400" stroke="url(#journey-flow)" strokeWidth="2.3" strokeLinecap="round"/>
          <circle cx="480" cy="110" r="4" fill="var(--rd-gold)"/><circle cx="480" cy="400" r="5" fill="#d380b7"/>
        </svg>
        <ol className={styles.stages} aria-label="Secuencia formativa">
          <li className={styles.agora}><span className={styles.number}>01</span>{node("agora")}</li>
          <li className={styles.facilitation}><span className={styles.number}>02</span>{node("facilitation")}</li>
          <li className={styles.coach}><span className={styles.number}>03</span>{node("coach")}</li>
          <li className={styles.branches}><p className={styles.parallelLabel}><span>04</span> Dos caminos complementarios, en paralelo</p><div>{node("custos")}{node("reconfigura")}</div></li>
          <li className={styles.architecture}><span className={styles.number}>05</span>{node("architecture")}</li>
        </ol>
      </div>
      <article className={styles.detail} id="school-journey-detail" aria-live="polite">
        <span className={styles.detailSymbol} aria-hidden="true">{current.symbol}</span>
        <div><p className={styles.detailStatus}>{current.status}</p><h3>{current.title} · {current.action}</h3><p>{current.description}</p></div>
        {selected === "agora" ? <button type="button" onClick={onEnterAgora}>Visitar el Ágora →</button> : <span className={styles.note}>Mapa de formación · no es una inscripción</span>}
      </article>
      <p className={styles.disclaimer}>El Ágora se puede explorar hoy. El resto representa la progresión formativa de la Escuela: no anuncia fechas, precios, cupos ni nuevas inscripciones. Si ya estás cursando, usá tu acceso de cursante.</p>
    </section>
  );
}
