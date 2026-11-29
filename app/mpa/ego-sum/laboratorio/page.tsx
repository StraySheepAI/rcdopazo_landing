import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./laboratorio.module.css";
import {
  desafio,
  diaPorNumero,
  diasDePuerta,
  diasPublicados,
  puertaAbierta,
  puertaDeDia,
  rutaPuerta,
  totalPuertas,
} from "./data";
import { Timeline } from "./Timeline";
import { SoundToggle } from "./SoundToggle";
import { DiaCard } from "./DiaCard";

export const metadata: Metadata = {
  title: "Ego SUM · Laboratorio de Metalkimia — Siendo mi propio motor",
  description:
    "Laboratorio en público: documentar la utilidad de la metalkimia como alternativa cuando las formas existentes resultan limitantes para lo que queremos lograr.",
};

export default function LaboratorioPage() {
  const publicados = diasPublicados();
  const ultimo = publicados[publicados.length - 1];

  return (
    <main className={`destello-page ${styles.scope}`}>
      <div className="destello-stars" aria-hidden="true" />
      <header className="destello-header">
        <Link href="/mpa/ego-sum">← Ego SUM</Link>
        <span>Ego SUM · Laboratorio de Metalkimia</span>
        <SoundToggle />
      </header>

      <div className="ego-sum-world">
        <section className={`ego-sum-sequence ${styles.hero}`}>
          <Image className="ego-sum-sequence-medal" src="/ego-sum-seal.png" alt="Medalla Ego SUM" width={1254} height={1254} priority />
          <p className="ego-sum-overline">Laboratorio de Metalkimia · en público</p>
          <h1 className={styles.title}>Siendo mi propio motor</h1>
          <p className={styles.lead}>
            No quiero dejar de ser arquitecta. Quiero dejar de ser la infraestructura de todos los demás.
          </p>
          <p className={styles.meta}>
            Desafío de {desafio.totalDias} días · {desafio.inicio} — {desafio.fin}
          </p>
          <Timeline />
        </section>

        {ultimo ? (
          <section className={styles.today}>
            <p className="ego-sum-overline">Hoy en el laboratorio · Puerta {String(puertaDeDia(ultimo.dia)).padStart(2, "0")}</p>
            <h2>{ultimo.inv.pregunta}</h2>
            <DiaCard d={ultimo} />
            <Link className={styles.reelLink} href={rutaPuerta(puertaDeDia(ultimo.dia))}>
              Abrir la puerta completa →
            </Link>
          </section>
        ) : null}

        <section className={styles.doorsSection}>
          <p className="ego-sum-overline">Las puertas</p>
          <h2>Una puerta cada tres días.</h2>
          <p className={styles.doorsLead}>
            Se abre con el Evigila, al día siguiente suma el Lude y al tercero el Transmuta.
          </p>
          <ol className={styles.doors}>
            {Array.from({ length: totalPuertas }, (_, i) => i + 1).map((p) => {
              const dias = diasDePuerta(p);
              const rango = `Días ${dias[0]}–${dias[dias.length - 1]}`;
              const num = String(p).padStart(2, "0");
              if (!puertaAbierta(p)) {
                return (
                  <li key={p} className={`${styles.door} ${styles.doorClosed}`} aria-label={`Puerta ${num}, cerrada, ${rango}`}>
                    <Image src="/ego-sum-seal.png" alt="" width={56} height={56} className={styles.doorSeal} />
                    <b>{num}</b>
                    <small>{rango}</small>
                  </li>
                );
              }
              const contenido = dias.map((n) => diaPorNumero(n));
              const pregunta = contenido.find((d) => d)?.inv.pregunta;
              return (
                <li key={p} className={styles.door}>
                  <Link href={rutaPuerta(p)} className={styles.doorLink}>
                    <b>{num}</b>
                    <small>{rango}</small>
                    {pregunta ? <span className={styles.doorQ}>{pregunta}</span> : null}
                    <span className={styles.doorDots} aria-hidden="true">
                      {contenido.map((d, i) => (
                        <i key={i} className={d?.publicado ? styles[`dot${d.tiempo}`] : ""} />
                      ))}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="ego-sum-principle">
          <figure>
            <Image src="/ego-sum/integratuum-human.webp" alt="Figura humana iluminada en el centro del pecho" width={500} height={500} />
          </figure>
          <div>
            <p className="ego-sum-overline">Qué es este laboratorio</p>
            <h2>Un laboratorio en público.</h2>
            <p>
              Documentar la utilidad de la metalkimia como alternativa cuando las formas existentes resultan limitantes
              para lo que queremos lograr.
            </p>
            <p>
              Pongo a prueba la Metalkimia en mi propia vida y lo documento mientras pasa. Hipótesis: 3 meses para
              lograr un cambio observable.
            </p>
            <blockquote>El día es el loop.</blockquote>
          </div>
        </section>

        <section className="ego-sum-sequence">
          <p className="ego-sum-overline">Cada investigación, en tres tiempos</p>
          <h2>Evigila · Lude · Transmuta</h2>
          <div className="ego-sum-sequence-grid">
            <article>
              <span>01</span>
              <h3>Evigila</h3>
              <p>Me doy cuenta.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Lude</h3>
              <p>Exploro otras formas, y los límites de las que ya existen.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Transmuta</h3>
              <p>Te muestro el cambio que aplico y la herramienta que podés usar. La integración puede llevar más tiempo.</p>
            </article>
          </div>
        </section>

        <section className="ego-sum-threshold">
          <p className="ego-sum-overline">El laboratorio sigue</p>
          <h2>La forma no es el ser.</h2>
          <div>
            <a href={desafio.instagram}>
              @egosumlab <b>✦</b>
            </a>
            <Link className="secondary" href="/mpa/ego-sum">
              Volver a Ego SUM
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
