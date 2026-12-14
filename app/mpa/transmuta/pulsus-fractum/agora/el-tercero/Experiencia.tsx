"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { TallerCopy } from "./contenido";

type Lang = "es" | "en";

export default function ElTerceroWorkshop({ copy }: { copy: TallerCopy }) {
  const [lang, setLang] = useState<Lang>("es");
  const [started, setStarted] = useState(false);
  const [scene, setScene] = useState<number | null>(null);
  const [side, setSide] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState<Record<number, "yes" | "notYet">>({});
  const [complete, setComplete] = useState(false);
  const t = copy[lang];

  const stage = !started ? 0 : complete ? 4 : revealed ? 3 : scene !== null ? 2 : 1;
  useEffect(() => {
    if (stage > 0) document.getElementById("principios-paso-" + stage)?.focus({ preventScroll: false });
  }, [stage]);
  const resetAfterScene = (index: number) => { setScene(index); setSide(null); setRevealed(false); setAnswers({}); setComplete(false); };
  const answer = (index: number, value: "yes" | "notYet") => setAnswers(current => ({ ...current, [index]: value }));
  const finish = () => setComplete(true);
  const ready = Object.keys(answers).length === t.questions.length;
  const nextLabel = lang === "es" ? "Lo que se arma entre las dos" : "What takes shape between them";
  const example = lang === "es" ? "Probá volver a la escena: ¿qué tendría que pasar para que una de las partes actuara distinto?" : "Go back to the situation: what would have to happen for one of the two parts to act differently?";
  const partOptions = scene === null ? [] : [t.sceneResults[scene][0], t.sceneResults[scene][1], lang === "es" ? "Todavía no puedo distinguirlo" : "I can’t distinguish it yet"];

  return <main className="agora-free-workshop">
    <div className="agora-free-stars" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
    <header>
      <Link href="/mpa/transmuta/pulsus-fractum?entry=mpa#cartelera">← {t.back}</Link>
      <Image src="/pulsus-fractum-shield-v6-warm.png" alt="Pulsus Fractum" width={72} height={72} />
      <div><button className={lang === "es" ? "active" : ""} onClick={() => setLang("es")}>ES</button><span>/</span><button className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>EN</button></div>
    </header>

    {!started ? <section className="agora-free-threshold">
      <div className="agora-free-orbit" aria-hidden="true"><i>A</i><i>B</i><strong>C</strong></div>
      <p>{t.label}</p><h1>{t.title}</h1><blockquote>{t.lead}</blockquote>
      <button onClick={() => setStarted(true)}>{t.begin} <span>→</span></button><small>{t.time}</small>
    </section> : <section className="agora-free-experience">
      <div className="agora-free-progress"><i className="done" /><i className={scene !== null ? "done" : ""} /><i className={revealed ? "done" : ""} /><i className={complete ? "done" : ""} /></div>
      <details className="agora-free-map">
        <summary>{t.mapLabel}</summary><h2>{t.mapTitle}</h2>
        <div>{t.principles.map((principle, index) => <span className={index === 1 || index === 6 ? "active" : ""} key={principle}><i>{index + 1}</i>{principle}</span>)}</div>
        <blockquote>{t.demo}</blockquote>
      </details>
      <article>
        <p>{t.one}</p><h2 id="principios-paso-1" tabIndex={-1}>{t.oneTitle}</h2>
        <div className="agora-free-choices">{t.scenes.map((item, index) => <button className={scene === index ? "selected" : ""} key={item} onClick={() => resetAfterScene(index)}><i>{String(index + 1).padStart(2, "0")}</i><span>{item}</span></button>)}</div>
      </article>

      {scene !== null && <article className="agora-free-stage">
        <p>{t.two}</p><h2 id="principios-paso-2" tabIndex={-1}>{t.twoTitle}</h2>
        <div className="agora-free-pills">{partOptions.map((item, index) => <button className={side === index ? "selected" : ""} key={item} onClick={() => setSide(index)}>{item}</button>)}</div>
        {side !== null && !revealed && <button className="agora-free-primary" onClick={() => setRevealed(true)}>{t.reveal} →</button>}
      </article>}

      {revealed && scene !== null && <article className="agora-free-stage agora-free-third">
        <p>{t.three}</p><h2 id="principios-paso-3" tabIndex={-1}>{t.threeTitle}</h2>
        <div className="agora-free-system"><div><small>A</small><span>{t.sceneResults[scene][0]}</span></div><b>+</b><div><small>B</small><span>{t.sceneResults[scene][1]}</span></div><b>→</b><div className="is-third"><small>C · {nextLabel}</small><span>{t.sceneResults[scene][2]}</span></div></div>
        <div className="agora-free-test"><p>{t.test}</p><h3>{t.testText}</h3>{t.questions.map((question, index) => <div key={question}><span>{question}</span><button className={answers[index] === "yes" ? "selected" : ""} aria-pressed={answers[index] === "yes"} onClick={() => answer(index, "yes")}>{t.yes}</button><button className={answers[index] === "notYet" ? "selected" : ""} aria-pressed={answers[index] === "notYet"} onClick={() => answer(index, "notYet")}>{t.notYet}</button></div>)}</div>
        {Object.values(answers).includes("notYet") && <p role="status">{example}</p>}
        {ready && !complete && <button className="agora-free-primary" onClick={finish}>{t.finish} →</button>}
      </article>}

      {complete && <article className="agora-free-insight">
        <p>Correspondencia × Generación</p><h2 id="principios-paso-4" tabIndex={-1}>{t.insight}</h2><span>{t.insightText}</span><blockquote>{t.formula}</blockquote>
        <div><h3>{t.next}</h3><p>{t.nextText}</p><nav><Link href="/mpa/transmuta/pulsus-fractum/fundamentos/clase-1">{t.fundamentals} →</Link><Link href="/mpa/transmuta/pulsus-fractum/logica/clase-1">{t.logic} →</Link><Link href="/mpa/transmuta/pulsus-fractum?entry=mpa#cartelera">{t.campus}</Link></nav></div>
      </article>}
    </section>}
  </main>;
}
