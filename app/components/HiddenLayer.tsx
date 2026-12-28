"use client";

// Capa oculta bajo la luz (reemplaza a la linterna en la primera pantalla).
// La página se ve completa desde el primer segundo. Al entrar, una luz dorada
// cruza la primera pantalla una vez y después sigue al cursor, con un retardo
// suave. Donde pasa deja ver una capa escondida: la trama, las tres triadas
// (Discernir, Explorar, Reconfigurar) y la frase «hacer visible la
// configuración invisible».
// - En el celular la luz sigue el dedo; si nadie toca, recorre sola, despacio.
// - Con "reducir movimiento": sin recorridos automáticos; la luz sigue al
//   cursor o al dedo directamente.
// Solo mueve una luz y una máscara, y se pausa cuando la primera pantalla
// no se ve. No toca el contenido del hero: es una capa que deja pasar clics.

import { useEffect, useRef } from "react";
import styles from "./HiddenLayer.module.css";

const W = 1600;
const H = 1000;

function buildSvg(lang: "es" | "en") {
  let svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">`;
  svg += `<g class="${styles.grid}">`;
  const step = 120;
  const h = (step * Math.sqrt(3)) / 2;
  for (let row = -1; row * h < H + h; row++) {
    const y = row * h;
    svg += `<line x1="0" y1="${y.toFixed(1)}" x2="${W}" y2="${y.toFixed(1)}"/>`;
  }
  for (let k = -12; k < 26; k++) {
    const x0 = k * step;
    const dx = H / Math.tan(Math.PI / 3);
    svg += `<line x1="${x0}" y1="0" x2="${(x0 + dx).toFixed(1)}" y2="${H}"/>`;
    svg += `<line x1="${x0}" y1="0" x2="${(x0 - dx).toFixed(1)}" y2="${H}"/>`;
  }
  [190, 300, 430, 560].forEach((r) => { svg += `<circle cx="800" cy="520" r="${r}"/>`; });
  svg += `</g><g class="${styles.dots}">`;
  for (let d = 0; d < 70; d++) {
    const px = (d * 233.7) % W;
    const py = (d * 151.3 + (d % 7) * 41) % H;
    svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${d % 5 === 0 ? 1.8 : 1}"/>`;
  }
  svg += `</g>`;
  const A = [800, 205], B = [455, 805], C = [1145, 805], O = [800, 605];
  const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ab = mid(A, B), bc = mid(B, C), ca = mid(C, A);
  svg += `<g class="${styles.main}">`;
  svg += `<circle class="orbit" cx="${O[0]}" cy="${O[1]}" r="400"/><circle class="orbit" cx="${O[0]}" cy="${O[1]}" r="200"/>`;
  svg += `<path class="edge" d="M${A}L${B}L${C}Z"/><path class="inner" d="M${ab}L${bc}L${ca}Z"/>`;
  [A, B, C].forEach((p) => { svg += `<line class="thread" x1="${p[0]}" y1="${p[1]}" x2="${O[0]}" y2="${O[1]}"/>`; });
  [A, B, C].forEach((p) => {
    svg += `<circle class="orbit" cx="${p[0]}" cy="${p[1]}" r="46"/><circle class="node" cx="${p[0]}" cy="${p[1]}" r="11"/><circle class="core" cx="${p[0]}" cy="${p[1]}" r="3.5"/>`;
  });
  svg += `<circle class="node" cx="${O[0]}" cy="${O[1]}" r="7"/><circle class="core" cx="${O[0]}" cy="${O[1]}" r="2.5"/>`;
  const label = (txt: string, x: number, y: number, cls: string) => `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle">${txt}</text>`;
  const es = lang === "es";
  svg += label(es ? "DISCERNIR" : "DISCERN", A[0], A[1] - 72, "vname");
  svg += label(es ? "Delimitar · Triangular · Evigilar" : "Delimit · Triangulate · Evigilar", A[0], A[1] - 42, "triad");
  svg += label(es ? "EXPLORAR" : "EXPLORE", B[0], B[1] + 82, "vname");
  svg += label(es ? "Percibir · Relacionar · Posibilitar" : "Perceive · Relate · Make possible", B[0], B[1] + 112, "triad");
  svg += label(es ? "RECONFIGURAR" : "RECONFIGURE", C[0], C[1] + 82, "vname");
  svg += label(es ? "Transmutar · Observar · Intervenir" : "Transmute · Observe · Intervene", C[0], C[1] + 112, "triad");
  svg += label(es ? "hacer visible la configuración invisible" : "making the invisible configuration visible", O[0], O[1] + 52, "motto");
  return svg + `</g></svg>`;
}

export function HiddenLayer({ lang }: { lang: "es" | "en" }) {
  const layerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const glow = glowRef.current;
    const hero = layer?.parentElement;
    if (!layer || !glow || !hero) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cur = { x: -999, y: -999 };
    const tgt = { x: -999, y: -999 };
    let mode: "idle" | "sweep" | "rest" | "wander" | "mouse" | "touch" = "idle";
    let t0 = 0, lastInput = 0, raf = 0, started = false;

    const R = () => Math.max(210, Math.min(340, hero.clientWidth * 0.22));
    const viewH = () => Math.min(hero.clientHeight, window.innerHeight);
    const setVars = () => {
      layer.style.setProperty("--x", `${cur.x.toFixed(1)}px`);
      layer.style.setProperty("--y", `${cur.y.toFixed(1)}px`);
      layer.style.setProperty("--r", `${R().toFixed(0)}px`);
      glow.style.transform = `translate3d(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px,0)`;
    };
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const sweep = (now: number) => {
      const w = hero.clientWidth, hh = viewH();
      const t = Math.min(1, (now - t0) / 3200), e = ease(t);
      tgt.x = w * (0.06 + 0.86 * e);
      tgt.y = hh * (0.62 - 0.3 * Math.sin(e * Math.PI));
      if (t >= 1) {
        mode = fine ? "rest" : "wander";
        t0 = now;
        if (fine) { tgt.x = w * 0.42; tgt.y = hh * 0.52; }
      }
    };
    const wander = (now: number) => {
      const w = hero.clientWidth, hh = viewH(), s = (now - t0) / 1000;
      tgt.x = w * (0.5 + 0.36 * Math.sin(s * 0.21));
      tgt.y = hh * (0.5 + 0.28 * Math.sin(s * 0.33 + 1.1));
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (mode === "sweep") sweep(now);
      else if (mode === "wander") wander(now);
      else if (mode === "touch" && now - lastInput > 3500 && !calm) { mode = "wander"; t0 = now; }
      const k = mode === "sweep" ? 0.16 : calm ? 0.35 : 0.14;
      if (cur.x < -900) { cur.x = tgt.x; cur.y = tgt.y; }
      cur.x += (tgt.x - cur.x) * k;
      cur.y += (tgt.y - cur.y) * k;
      setVars();
    };
    const start = () => {
      started = true;
      hero.classList.add(styles.on);
      if (calm) {
        tgt.x = cur.x = hero.clientWidth * 0.5;
        tgt.y = cur.y = viewH() * 0.5;
        mode = "rest";
      } else {
        mode = "sweep";
        t0 = performance.now();
        cur.x = -999;
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const local = (e: PointerEvent) => {
      const b = hero.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    const onMove = (e: PointerEvent) => {
      if (mode === "sweep") return;
      const p = local(e);
      tgt.x = p.x; tgt.y = p.y; lastInput = performance.now();
      mode = e.pointerType === "mouse" ? "mouse" : "touch";
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      tgt.x = p.x; tgt.y = p.y; lastInput = performance.now();
      if (e.pointerType !== "mouse") mode = "touch";
    };
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerdown", onDown, { passive: true });
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { if (!raf && started) raf = requestAnimationFrame(frame); }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    io.observe(hero);
    const timer = window.setTimeout(start, 700);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerdown", onDown);
      hero.classList.remove(styles.on);
    };
  }, []);

  return (
    <>
      <div className={styles.halo} aria-hidden="true"><div ref={glowRef} className={styles.glow} /></div>
      <div ref={layerRef} className={styles.layer} aria-hidden="true" dangerouslySetInnerHTML={{ __html: buildSvg(lang) }} />
    </>
  );
}
