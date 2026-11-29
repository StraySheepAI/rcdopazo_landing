import type { Metadata } from "next";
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
    <main className={styles.page}>
      <nav className={styles.top} aria-label="Navegación">
        <Link href="/mpa/ego-sum">← Ego SUM</Link>
        <Link href="/">R.C. Dopazo</Link>
      </nav>

      <div className={styles.wrap}>
        <header className={styles.hero}>
          <p className={styles.kicker}>Ego SUM · Laboratorio de Metalkimia</p>
          <h1>Siendo mi propio motor</h1>
          <p className={styles.quote}>
            No quiero dejar de ser arquitecta. Quiero dejar de ser la infraestructura de todos los demás.
          </p>
          <div className={styles.line} />
          <p className={styles.meta}>
            Desafío de {desafio.totalDias} días · {desafio.inicio} — {desafio.fin}
          </p>
        </header>

        <section className={styles.section}>
          <p className={styles.kicker}>Qué es este laboratorio</p>
          <p className={styles.big}>
            Documentar la utilidad de la metalkimia como alternativa cuando las formas existentes resultan limitantes
            para lo que queremos lograr.
          </p>
          <p className={styles.body}>
            Pongo a prueba la Metalkimia en mi propia vida y lo documento mientras pasa. Hipótesis: 3 meses para lograr
            un cambio observable. El día es el loop.
          </p>
        </section>

        <section className={styles.section}>
          <p className={styles.kicker}>Cada investigación, en tres tiempos</p>
          <div className={styles.three}>
            <div className={styles.card}>
              <h3>Evigila</h3>
              <p>Me doy cuenta.</p>
            </div>
            <div className={styles.card}>
              <h3>Lude</h3>
              <p>Exploro otras formas, y los límites de las que ya existen.</p>
            </div>
            <div className={styles.card}>
              <h3>Transmuta</h3>
              <p>Te muestro el cambio que aplico y la herramienta que podés usar.</p>
            </div>
          </div>
        </section>

        {investigaciones.map((inv) => (
          <section key={inv.numero} className={styles.section} style={{ gap: 40 }}>
            <div className={styles.section} style={{ gap: 14 }}>
              <p className={styles.kicker}>
                Investigación {inv.numero} · {inv.estado}
              </p>
              <h2 className={styles.question}>{inv.pregunta}</h2>
            </div>

            {inv.dias.map((d) =>
              d.publicado ? (
                <article key={d.dia} className={styles.day}>
                  {d.video ? (
                    <video className={styles.video} controls playsInline preload="metadata" src={d.video} />
                  ) : null}
                  <div className={styles.dayText}>
                    <p className={styles.tag}>
                      Día {d.dia} · {d.tiempo}
                    </p>
                    {d.frase ? <p className={styles.big}>{d.frase}</p> : null}
                    {d.textos?.map((t, i) => (
                      <p key={i} className={styles.body}>
                        {t}
                      </p>
                    ))}
                  </div>
                </article>
              ) : (
                <div key={d.dia} className={styles.soon}>
                  <p className={styles.kicker}>
                    Día {d.dia} · {d.tiempo}
                  </p>
                  {d.adelanto ? <p className={styles.big}>{d.adelanto}</p> : null}
                  <p className={styles.dim}>Próximamente</p>
                </div>
              ),
            )}

            {inv.metabole ? (
              <div className={styles.metabole}>
                <p className={styles.kicker}>Metabole</p>
                <p className={styles.big}>{inv.metabole}</p>
              </div>
            ) : null}
          </section>
        ))}

        <footer className={styles.foot}>
          <p className={styles.big}>La forma no es el ser.</p>
          <p className={styles.dim}>
            Seguí el laboratorio en <a href="https://www.instagram.com/egosumlab">@egosumlab</a>
          </p>
        </footer>
      </div>
    </main>
  );
}
