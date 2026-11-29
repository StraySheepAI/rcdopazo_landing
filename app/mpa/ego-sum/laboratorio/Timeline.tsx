"use client";

import { useEffect, useState } from "react";
import styles from "./laboratorio.module.css";
import { desafio, fechaDeDia, investigaciones, type Tiempo } from "./data";

const tiempoClass: Record<Tiempo, string> = {
  Evigila: styles.tEvigila,
  Lude: styles.tLude,
  Transmuta: styles.tTransmuta,
};

function diaDeHoy(): number {
  const [y, m, d] = desafio.inicioISO.split("-").map(Number);
  const inicioBA = Date.UTC(y, m - 1, d, 3, 0); // 00:00 en Buenos Aires
  const n = Math.floor((Date.now() - inicioBA) / 86400000) + 1;
  return Math.min(Math.max(n, 1), desafio.totalDias);
}

export function Timeline() {
  const [hoy, setHoy] = useState<number | null>(null);
  useEffect(() => setHoy(diaDeHoy()), []);

  const porDia = new Map<number, { tiempo: Tiempo; publicado: boolean; inv: string }>();
  investigaciones.forEach((inv) => inv.dias.forEach((d) => porDia.set(d.dia, { tiempo: d.tiempo, publicado: d.publicado, inv: inv.numero })));
  const hechos = [...porDia.values()].filter((d) => d.publicado).length;

  const ir = (n: number) => document.getElementById(`dia-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className={styles.timeline}>
      <div className={styles.timelineHead}>
        <span>Día {hoy ?? "·"} / {desafio.totalDias}</span>
        <span>{hechos} {hechos === 1 ? "día documentado" : "días documentados"}</span>
      </div>
      <div className={styles.track} role="list" aria-label="Los 90 días del desafío">
        {Array.from({ length: desafio.totalDias }, (_, i) => i + 1).map((n) => {
          const info = porDia.get(n);
          const cls = [
            styles.tick,
            info ? tiempoClass[info.tiempo] : "",
            info?.publicado ? styles.done : "",
            hoy === n ? styles.isToday : "",
            !info && hoy !== null && n > hoy ? styles.future : "",
          ].join(" ");
          const label = `Día ${n} · ${fechaDeDia(n)}${info ? ` · ${info.tiempo}` : ""}${info?.publicado ? "" : " · próximamente"}`;
          return (
            <div key={n} role="listitem" className={styles.tickWrap}>
              {info?.publicado ? (
                <a href={`#dia-${n}`} className={cls} onClick={(e) => { e.preventDefault(); ir(n); }} aria-label={label} title={label} />
              ) : (
                <span className={cls} aria-label={label} title={label} />
              )}
              {n === 1 || n % 10 === 0 ? <small>{n}</small> : null}
            </div>
          );
        })}
      </div>
      <div className={styles.legend} aria-hidden="true">
        <span><i className={styles.tEvigila} />Evigila</span>
        <span><i className={styles.tLude} />Lude</span>
        <span><i className={styles.tTransmuta} />Transmuta</span>
        <span><i className={styles.todayDot} />Hoy</span>
      </div>
    </div>
  );
}
