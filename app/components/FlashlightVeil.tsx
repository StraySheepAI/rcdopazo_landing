"use client";

// Efecto linterna del inicio: la primera pantalla arranca en penumbra y el
// cursor (o el dedo) funciona como una luz que va mostrando lo que ya está
// ahí. "Hacer visible la configuración invisible", literal.
// - Se apaga solo al hacer clic/tocar, al bajar con el scroll o a los 14 s.
// - Una sola vez por visita (sessionStorage), para no molestar al volver.
// - Con "reducir movimiento" activado no aparece.
// No cambia nada del hero: es una capa encima que deja pasar los clics.

import { useEffect, useRef, useState } from "react";
import styles from "./FlashlightVeil.module.css";
import { useLanguage } from "../lib/i18n/LanguageContext";

const SEEN_KEY = "rd-linterna-vista";

export function FlashlightVeil() {
  const { locale } = useLanguage();
  const veilRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"off" | "dark" | "opening">("off");

  useEffect(() => {
    let seen = false;
    try { seen = window.sessionStorage.getItem(SEEN_KEY) === "1"; } catch {}
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || calm) return;
    setState("dark");
  }, []);

  useEffect(() => {
    if (state !== "dark") return;
    const veil = veilRef.current;
    const hero = veil?.parentElement;
    if (!veil || !hero) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, last = 0, raf = 0;
    const box = () => veil.getBoundingClientRect();
    const start = box();
    cx = tx = start.width * 0.5;
    cy = ty = start.height * 0.45;

    const follow = (e: globalThis.PointerEvent) => {
      const b = box();
      tx = e.clientX - b.left;
      ty = e.clientY - b.top;
      last = performance.now();
    };
    const tick = (t: number) => {
      if (performance.now() - last > 2500) {
        const b = box();
        tx = b.width * (0.5 + 0.3 * Math.sin(t / 2300));
        ty = b.height * (0.46 + 0.2 * Math.sin(t / 1700));
      }
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      veil.style.setProperty("--lx", cx + "px");
      veil.style.setProperty("--ly", cy + "px");
      raf = requestAnimationFrame(tick);
    };
    const open = () => {
      try { window.sessionStorage.setItem(SEEN_KEY, "1"); } catch {}
      setState("opening");
    };
    const onScroll = () => { if (window.scrollY > window.innerHeight * 0.35) open(); };
    const timer = window.setTimeout(open, 14000);

    raf = requestAnimationFrame(tick);
    hero.addEventListener("pointermove", follow);
    hero.addEventListener("pointerdown", follow);
    hero.addEventListener("click", open);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      hero.removeEventListener("pointermove", follow);
      hero.removeEventListener("pointerdown", follow);
      hero.removeEventListener("click", open);
      window.removeEventListener("scroll", onScroll);
    };
  }, [state]);

  useEffect(() => {
    if (state !== "opening") return;
    const done = window.setTimeout(() => setState("off"), 1700);
    return () => window.clearTimeout(done);
  }, [state]);

  if (state === "off") return null;

  return (
    <div ref={veilRef} className={`${styles.veil} ${state === "opening" ? styles.opening : ""}`} aria-hidden="true">
      <p className={styles.hint}>
        {locale === "es" ? "Hay algo acá que todavía no estás viendo." : "There is something here you are not seeing yet."}
        <small>{locale === "es" ? "Mové la luz · tocá para encender todo" : "Move the light · tap to turn everything on"}</small>
      </p>
    </div>
  );
}
