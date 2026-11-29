"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./laboratorio.module.css";
import { playDoorChime, startAmbient } from "./sound";

export type DoorInfo = {
  num: string;
  dias: number[];
  href: string;
  abierta: boolean;
  pregunta?: string;
  dots: ("Evigila" | "Lude" | "Transmuta" | null)[];
};

export function Doors({ doors }: { doors: DoorInfo[] }) {
  const router = useRouter();
  const [opening, setOpening] = useState<string | null>(null);

  const enter = (e: React.MouseEvent<HTMLAnchorElement>, d: DoorInfo) => {
    e.preventDefault();
    if (opening) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    startAmbient(); // entrar a una puerta enciende la música (se puede apagar arriba)
    playDoorChime();
    if (reduce) {
      router.push(d.href);
      return;
    }
    setOpening(d.num);
    window.setTimeout(() => router.push(d.href), 1500);
  };

  return (
    <ol className={styles.doors}>
      {doors.map((d) => {
        const lintel = `Días ${d.dias.join(" · ")}`;
        const door = (
          <>
            <span className={styles.lintel}>{lintel}</span>
            <span className={styles.frame}>
              <span className={styles.light} aria-hidden="true" />
              {d.abierta ? (
                <span className={styles.inside} aria-hidden="true">
                  {d.pregunta ? <em>{d.pregunta}</em> : null}
                </span>
              ) : null}
              <span className={styles.leaf} aria-hidden="true">
                <span className={styles.leafNum}>{d.num}</span>
                <span className={styles.panel} />
                <span className={styles.panel} />
                <Image src="/ego-sum-seal.png" alt="" width={44} height={44} className={styles.lock} />
              </span>
            </span>
            {d.abierta ? (
              <span className={styles.doorDots} aria-hidden="true">
                {d.dots.map((t, i) => (
                  <i key={i} className={t ? styles[`dot${t}`] : ""} />
                ))}
              </span>
            ) : null}
          </>
        );
        const cls = [
          styles.door,
          d.abierta ? styles.doorOpenable : styles.doorClosed,
          opening === d.num ? styles.doorOpening : "",
        ].join(" ");
        return (
          <li key={d.num} className={cls}>
            {d.abierta ? (
              <a href={d.href} className={styles.doorLink} onClick={(e) => enter(e, d)} aria-label={`Entrar a la puerta ${d.num}, ${lintel}${d.pregunta ? `: ${d.pregunta}` : ""}`}>
                {door}
              </a>
            ) : (
              <div className={styles.doorLink} aria-label={`Puerta ${d.num}, cerrada, ${lintel}`} role="img">
                {door}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
