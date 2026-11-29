import styles from "./laboratorio.module.css";
import { desafio, fechaDeDia, type Dia, type Tiempo } from "./data";

export function etiqueta(n: number, tiempo?: Tiempo) {
  return `Día ${n} / ${desafio.totalDias}${tiempo ? ` · ${tiempo}` : ""} · ${fechaDeDia(n)}`;
}

export function DiaCard({ d }: { d: Dia }) {
  if (!d.publicado) {
    return (
      <article id={`dia-${d.dia}`} className={`${styles.day} ${styles.dayOff}`}>
        <div className={styles.dayText}>
          <p className="ego-sum-overline">{etiqueta(d.dia, d.tiempo)}</p>
          {d.adelanto ? <h3 className={styles.soonTitle}>{d.adelanto}</h3> : null}
          <p className={styles.soonNote}>Se abre el {fechaDeDia(d.dia)}</p>
        </div>
      </article>
    );
  }
  return (
    <article id={`dia-${d.dia}`} className={styles.day}>
      {d.video ? (
        <video className={styles.video} controls playsInline preload="none" poster={d.poster} src={d.video} />
      ) : null}
      <div className={styles.dayText}>
        <p className="ego-sum-overline">{etiqueta(d.dia, d.tiempo)}</p>
        {d.tiempo === "Transmuta" ? (
          <p className={d.estadoTransmuta === "integrada" ? styles.badgeOn : styles.badge}>
            {d.estadoTransmuta === "integrada" ? "Integrada" : "En experimentación · la integración lleva su tiempo"}
          </p>
        ) : null}
        {d.frase ? <blockquote>{d.frase}</blockquote> : null}
        {d.textos?.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
        <a className={styles.reelLink} href={d.reel ?? desafio.instagram}>
          Comentá este día en @egosumlab ✦
        </a>
      </div>
    </article>
  );
}

export function DiaVacio({ n }: { n: number }) {
  return (
    <article id={`dia-${n}`} className={`${styles.day} ${styles.dayOff}`}>
      <div className={styles.dayText}>
        <p className="ego-sum-overline">{etiqueta(n)}</p>
        <p className={styles.soonNote}>Todavía sin publicar</p>
      </div>
    </article>
  );
}
