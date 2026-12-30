"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ConstellationTitle.module.css";
import { playConstellation, prefersReducedMotion, SLOW } from "./constellation";

/*
 * Frase que se arma: al entrar en pantalla, el título se forma con puntos
 * dorados que se unen como una constelación (motor en ./constellation.ts).
 * El texto real siempre está en la página (lectores de pantalla y buscadores).
 * Con "reducir movimiento" el título se muestra quieto, sin animación.
 */
export function ConstellationTitle({ children, className }: { children: ReactNode; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const title = titleRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !title || !canvas) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") { wrap.dataset.state = "done"; return; }
    wrap.dataset.state = "waiting";

    let stop: (() => void) | null = null;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      wrap.dataset.state = "playing";
      stop = playConstellation({
        target: title, host: wrap, canvas, timing: SLOW,
        onReveal: () => { if (wrap.dataset.state === "playing") wrap.dataset.state = "revealed"; },
        onDone: () => { wrap.dataset.state = "done"; },
      });
    }, { threshold: .55 });
    io.observe(title);

    return () => { io.disconnect(); stop?.(); wrap.dataset.state = "done"; };
  }, []);

  return (
    <div ref={wrapRef} className={styles.wrap} data-state="done">
      <h2 ref={titleRef} className={className}>{children}</h2>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </div>
  );
}
