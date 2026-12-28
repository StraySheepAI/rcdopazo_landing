"use client";

// Vidrio que se rompe sobre «Desidentificate ahora»: la frase aparece detrás
// de un vidrio esmerilado y, cuando la invitación entra en pantalla (o al
// pasar el mouse / tocarla), el vidrio se quiebra y la frase queda nítida.
// Romper la identidad con la que te mirás, literal.
// - Una sola vez por visita (sessionStorage).
// - Con "reducir movimiento" activado no aparece: la frase se ve directa.
// - Sin JavaScript se ve la frase tal cual. No toca el botón ni el resto.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import styles from "./GlassShatter.module.css";

const SEEN_KEY = "rd-vidrio-visto";
const IMPACT = { x: 56, y: 48 };

type Shard = { clip: string; dx: number; dy: number; rot: number; delay: number };

function buildShards(): Shard[] {
  // Puntos sobre el borde del rectángulo (en %), en orden, con un poco de
  // irregularidad para que no parezca una pizza.
  const border: [number, number][] = [
    [0, 0], [22, 0], [41, 0], [63, 0], [84, 0], [100, 0],
    [100, 38], [100, 72], [100, 100],
    [78, 100], [55, 100], [31, 100], [12, 100], [0, 100],
    [0, 64], [0, 28],
  ];
  const shards: Shard[] = [];
  for (let i = 0; i < border.length; i++) {
    const a = border[i];
    const b = border[(i + 1) % border.length];
    // Un punto intermedio entre el impacto y el borde parte cada triángulo
    // en dos, como se quiebra un vidrio real.
    const mid: [number, number] = [
      IMPACT.x + (a[0] + b[0] - 2 * IMPACT.x) * 0.27 + ((i * 37) % 7) - 3,
      IMPACT.y + (a[1] + b[1] - 2 * IMPACT.y) * 0.27 + ((i * 53) % 9) - 4,
    ];
    const pieces: [number, number][][] = [
      [[IMPACT.x, IMPACT.y], mid, a],
      [mid, a, b],
      [[IMPACT.x, IMPACT.y], mid, b],
    ];
    pieces.forEach((pts, j) => {
      const cx = pts.reduce((s, p) => s + p[0], 0) / 3 - IMPACT.x;
      const cy = pts.reduce((s, p) => s + p[1], 0) / 3 - IMPACT.y;
      const len = Math.hypot(cx, cy) || 1;
      const force = 26 + ((i * 7 + j * 13) % 22);
      shards.push({
        clip: `polygon(${pts.map((p) => `${p[0].toFixed(1)}% ${p[1].toFixed(1)}%`).join(",")})`,
        dx: (cx / len) * force * 1.6,
        dy: (cy / len) * force * 0.9 + 46,
        rot: (((i * 29 + j * 17) % 50) - 25) * (cx >= 0 ? 1 : -1),
        delay: Math.round(Math.min(len, 60) * 2.2),
      });
    });
  }
  return shards;
}

export function GlassShatter({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"off" | "frosted" | "breaking">("off");
  const shards = useMemo(buildShards, []);

  useEffect(() => {
    let seen = false;
    try { seen = window.sessionStorage.getItem(SEEN_KEY) === "1"; } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setState("frosted");
  }, []);

  useEffect(() => {
    if (state !== "frosted") return;
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const breakIt = () => {
      window.clearTimeout(timer);
      try { window.sessionStorage.setItem(SEEN_KEY, "1"); } catch {}
      setState("breaking");
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        window.clearTimeout(timer);
        timer = window.setTimeout(breakIt, 900);
      } else {
        window.clearTimeout(timer);
      }
    }, { threshold: 0.9 });
    io.observe(el);
    const card = el.parentElement ?? el;
    card.addEventListener("pointerenter", breakIt, { once: true });
    card.addEventListener("touchstart", breakIt, { once: true, passive: true });
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      card.removeEventListener("pointerenter", breakIt);
      card.removeEventListener("touchstart", breakIt);
    };
  }, [state]);

  useEffect(() => {
    if (state !== "breaking") return;
    const t = window.setTimeout(() => setState("off"), 1600);
    return () => window.clearTimeout(t);
  }, [state]);

  return (
    <p ref={ref} className={`${className ?? ""} ${styles.wrap}`}>
      <span className={state === "frosted" ? styles.textFrosted : styles.text}>{children}</span>
      {state !== "off" && (
        <span className={`${styles.pane} ${state === "breaking" ? styles.breaking : ""}`} aria-hidden="true">
          <svg className={styles.cracks} viewBox="0 0 100 100" preserveAspectRatio="none">
            {shards.filter((_, k) => k % 3 === 0).map((s, k) => {
              const pts = s.clip.slice(8, -1).split(",").map((p) => p.trim().split(" ").map(parseFloat));
              return <polyline key={k} points={pts.map((p) => p.join(",")).join(" ")} />;
            })}
          </svg>
          {shards.map((s, k) => (
            <span
              key={k}
              className={styles.shard}
              style={{
                clipPath: s.clip,
                ["--dx" as string]: `${s.dx.toFixed(1)}px`,
                ["--dy" as string]: `${s.dy.toFixed(1)}px`,
                ["--rot" as string]: `${s.rot}deg`,
                ["--delay" as string]: `${s.delay}ms`,
              }}
            />
          ))}
        </span>
      )}
    </p>
  );
}
