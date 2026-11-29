import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./laboratorio.module.css";
import { desafio, investigaciones } from "./data";

export const metadata: Metadata = {
  title: "Ego SUM · Laboratorio de Metalkimia — Siendo mi propio motor",
  description:
    "Laboratorio en público: documentar la utilidad de la metalkimia como alternativa cuando las formas existentes resultan limitantes para lo que queremos lograr.",
};

export default function LaboratorioPage() {
  return (
    <main className="destello-page">
      <div className="destello-stars" aria-hidden="true" />
      <header className="destello-header">
        <Link href="/mpa/ego-sum">← Ego SUM</Link>
        <span>Ego SUM · Laboratorio de Metalkimia</span>
        <Link href="/">R.C. Dopazo</Link>
      </header>

      <div className="ego-sum-world">
        <section className="ego-sum-sequence">
          <Image className="ego-sum-sequence-medal" src="/ego-sum-seal.png" alt="Medalla Ego SUM" width={1254} height={1254} priority />
          <p className="ego-sum-overline">Laboratorio de Metalkimia · en público</p>
          <h1 className={styles.title}>Siendo mi propio motor</h1>
          <p className={styles.lead}>
            No quiero dejar de ser arquitecta. Quiero dejar de ser la infraestructura de todos los demás.
          </p>
          <p className={styles.meta}>
            Desafío de {desafio.totalDias} días · {desafio.inicio} — {desafio.fin}
          </p>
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
              <p>Te muestro el cambio que aplico y la herramienta que podés usar.</p>
            </article>
          </div>
        </section>

        {investigaciones.map((inv) => (
          <section key={inv.numero} className={styles.investigation}>
            <div>
              <p className="ego-sum-overline">
                Investigación {inv.numero} · {inv.estado}
              </p>
              <h2>{inv.pregunta}</h2>
            </div>

            {inv.dias
              .filter((d) => d.publicado)
              .map((d) => (
                <article key={d.dia} className={styles.day}>
                  {d.video ? (
                    <video className={styles.video} controls playsInline preload="metadata" src={d.video} />
                  ) : null}
                  <div className={styles.dayText}>
                    <p className="ego-sum-overline">
                      Día {d.dia} · {d.tiempo} · {d.fecha}
                    </p>
                    {d.frase ? <blockquote>{d.frase}</blockquote> : null}
                    {d.textos?.map((t, i) => (
                      <p key={i}>{t}</p>
                    ))}
                  </div>
                </article>
              ))}

            {inv.dias.some((d) => !d.publicado) ? (
              <div className={styles.next}>
                {inv.dias
                  .filter((d) => !d.publicado)
                  .map((d) => (
                    <div key={d.dia} className={styles.soon}>
                      <p className="ego-sum-overline">
                        Día {d.dia} · {d.tiempo}
                      </p>
                      {d.adelanto ? <h3>{d.adelanto}</h3> : null}
                      <p>Próximamente</p>
                    </div>
                  ))}
              </div>
            ) : null}

            {inv.metabole ? (
              <div className={styles.metabole}>
                <p className="ego-sum-overline">Metabole</p>
                <p>{inv.metabole}</p>
              </div>
            ) : null}
          </section>
        ))}

        <section className="ego-sum-threshold">
          <p className="ego-sum-overline">El laboratorio sigue</p>
          <h2>La forma no es el ser.</h2>
          <div>
            <a href="https://www.instagram.com/egosumlab">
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
