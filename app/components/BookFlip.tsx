"use client";

// Libro que se da vuelta en las obras destacadas del inicio: cuando el
// estante entra en pantalla, cada tapa se abre como una página que gira
// sobre su lomo, una detrás de otra. Al pasar el mouse, la tapa se levanta
// apenas, como un libro que se entreabre.
// - Sin JavaScript o con "reducir movimiento" las tapas se ven quietas.
// - Solo mueve las tapas; el texto y los botones quedan igual.

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./BookFlip.module.css";

export function BookFlip({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"still" | "closed" | "open">("still");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    // Si el estante ya está a la vista al cargar, no lo cerramos de golpe.
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.85 && r.bottom > 0) { setState("open"); return; }
    setState("closed");
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setState("open"); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const stateClass = state === "closed" ? styles.closed : state === "open" ? styles.open : "";
  return (
    <div ref={ref} className={`${className ?? ""} ${styles.shelf} ${stateClass}`}>
      {children}
    </div>
  );
}
