"use client";

// Capa oculta bajo la luz (reemplaza a la linterna en la primera pantalla).
// La página se ve completa desde el primer segundo. Al entrar, una luz dorada
// cruza la primera pantalla una vez y después sigue al cursor, con un retardo
// suave. Donde pasa deja ver una capa escondida: la trama, las tres triadas
// (Discernir, Explorar, Reconfigurar) y la frase «hacer visible la
// configuración invisible».
// - Después del recorrido inicial la luz se queda quieta; solo se mueve si
//   alguien mueve el mouse o toca la pantalla.
// - En el celular parado se usa un dibujo vertical, con los tres vértices a la vista.
// - Con "reducir movimiento": sin recorrido inicial; la luz aparece quieta.
// Solo mueve una luz y una máscara, y se pausa cuando la primera pantalla
// no se ve. No toca el contenido del hero: es una capa que deja pasar clics.

import { useEffect, useRef } from "react";
import styles from "./HiddenLayer.module.css";

// Dos dibujos de la misma capa: horizontal (pantallas anchas) y vertical
// (celular parado), para que los tres vértices queden siempre a la vista.
type Layout = {
  W: number; H: number; fit: string;
  A: number[]; B: number[]; C: number[]; O: number[];
  orbit: [number, number]; rings: number[]; ringC: number[];
  vname: number; triad: number; motto: number;
  labels: { t: [string, string]; x: number; y: number; anchor: string; dy: number }[];
  mottoXY: number[];
  mottoSplit: boolean;
};

function layout(vertical: boolean, es: boolean): Layout {
  const names = {
    d: [es ? "DISCERNIR" : "DISCERN", es ? "Delimitar · Triangular · Evigilar" : "Delimit · Triangulate · Evigilar"] as [string, string],
    e: [es ? "EXPLORAR" : "EXPLORE", es ? "Percibir · Relacionar · Posibilitar" : "Perceive · Relate · Make possible"] as [string, string],
    r: [es ? "RECONFIGURAR" : "RECONFIGURE", es ? "Transmutar · Observar · Intervenir" : "Transmute · Observe · Intervene"] as [string, string],
  };
  if (!vertical) {
    const A = [800, 205], B = [455, 805], C = [1145, 805], O = [800, 605];
    return {
      W: 1600, H: 1000, fit: "xMidYMid slice", A, B, C, O,
      orbit: [400, 200], rings: [190, 300, 430, 560], ringC: [800, 520],
      vname: 30, triad: 19, motto: 17,
      labels: [
        { t: names.d, x: A[0], y: A[1] - 72, anchor: "middle", dy: 30 },
        { t: names.e, x: B[0], y: B[1] + 82, anchor: "middle", dy: 30 },
        { t: names.r, x: C[0], y: C[1] + 82, anchor: "middle", dy: 30 },
      ],
      // La frase va en dos líneas, dentro del triángulo y hacia la derecha,
      // para no quedar encima de los botones de la columna izquierda.
      mottoXY: [1002, 722], mottoSplit: true,
    };
  }
  const A = [450, 330], B = [130, 860], C = [770, 860], O = [450, 683];
  return {
    W: 900, H: 1400, fit: "xMidYMid meet", A, B, C, O,
    orbit: [355, 178], rings: [170, 270, 380], ringC: [450, 700],
    vname: 44, triad: 27, motto: 29,
    labels: [
      { t: names.d, x: A[0], y: A[1] - 96, anchor: "middle", dy: 40 },
      { t: names.e, x: 48, y: B[1] + 100, anchor: "start", dy: 40 },
      { t: names.r, x: 852, y: B[1] + 210, anchor: "end", dy: 40 },
    ],
    mottoXY: [450, 1240], mottoSplit: false,
  };
}

function buildSvg(lang: "es" | "en", vertical: boolean) {
  const L = layout(vertical, lang === "es");
  const { W, H, A, B, C, O } = L;
  let svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="${L.fit}">`;
  svg += `<g class="${styles.grid}">`;
  const step = 120;
  const h = (step * Math.sqrt(3)) / 2;
  // En el dibujo vertical la trama sigue más allá del recuadro, para que no
  // se vea un corte arriba y abajo en pantallas más altas.
  const y0 = vertical ? -H * 0.6 : 0, y1 = vertical ? H * 1.6 : H;
  const xa = vertical ? -W : 0, xb = vertical ? W * 2 : W;
  for (let row = Math.floor(y0 / h) - 1; row * h < y1 + h; row++) {
    const y = row * h;
    svg += `<line x1="${xa}" y1="${y.toFixed(1)}" x2="${xb}" y2="${y.toFixed(1)}"/>`;
  }
  const dx = (y1 - y0) / Math.tan(Math.PI / 3);
  for (let k = -24; k < 30; k++) {
    const x0 = k * step;
    svg += `<line x1="${x0}" y1="${y0}" x2="${(x0 + dx).toFixed(1)}" y2="${y1}"/>`;
    svg += `<line x1="${x0}" y1="${y0}" x2="${(x0 - dx).toFixed(1)}" y2="${y1}"/>`;
  }
  L.rings.forEach((r) => { svg += `<circle cx="${L.ringC[0]}" cy="${L.ringC[1]}" r="${r}"/>`; });
  svg += `</g><g class="${styles.dots}">`;
  for (let d = 0; d < 70; d++) {
    const px = (d * 233.7) % W;
    const py = y0 + ((d * 151.3 + (d % 7) * 41) % (y1 - y0));
    svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${d % 5 === 0 ? 1.8 : 1}"/>`;
  }
  svg += `</g>`;
  const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ab = mid(A, B), bc = mid(B, C), ca = mid(C, A);
  svg += `<g class="${styles.main}">`;
  svg += `<circle class="orbit" cx="${O[0]}" cy="${O[1]}" r="${L.orbit[0]}"/><circle class="orbit" cx="${O[0]}" cy="${O[1]}" r="${L.orbit[1]}"/>`;
  svg += `<path class="edge" d="M${A}L${B}L${C}Z"/><path class="inner" d="M${ab}L${bc}L${ca}Z"/>`;
  [A, B, C].forEach((p) => { svg += `<line class="thread" x1="${p[0]}" y1="${p[1]}" x2="${O[0]}" y2="${O[1]}"/>`; });
  [A, B, C].forEach((p) => {
    svg += `<circle class="orbit" cx="${p[0]}" cy="${p[1]}" r="46"/><circle class="node" cx="${p[0]}" cy="${p[1]}" r="11"/><circle class="core" cx="${p[0]}" cy="${p[1]}" r="3.5"/>`;
  });
  svg += `<circle class="node" cx="${O[0]}" cy="${O[1]}" r="7"/><circle class="core" cx="${O[0]}" cy="${O[1]}" r="2.5"/>`;
  L.labels.forEach((l) => {
    svg += `<text class="vname" x="${l.x}" y="${l.y}" text-anchor="${l.anchor}" style="font-size:${L.vname}px">${l.t[0]}</text>`;
    svg += `<text class="triad" x="${l.x}" y="${l.y + l.dy}" text-anchor="${l.anchor}" style="font-size:${L.triad}px">${l.t[1]}</text>`;
  });
  const motto = lang === "es"
    ? ["hacer visible", "la configuración invisible"]
    : ["making the invisible", "configuration visible"];
  const lines = L.mottoSplit ? motto : [motto.join(" ")];
  lines.forEach((line, i) => {
    svg += `<text class="motto" x="${L.mottoXY[0]}" y="${L.mottoXY[1] + i * L.motto * 1.6}" text-anchor="middle" style="font-size:${L.motto}px">${line}</text>`;
  });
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
    let mode: "idle" | "sweep" | "rest" | "mouse" | "touch" = "idle";
    let t0 = 0, raf = 0, started = false, vertical: boolean | null = null;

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
        mode = "rest";
        if (fine) { tgt.x = w * 0.42; tgt.y = hh * 0.52; }
        else { tgt.x = w * 0.5; tgt.y = hh * 0.5; }
      }
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (mode === "sweep") sweep(now);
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
      tgt.x = p.x; tgt.y = p.y;
      mode = e.pointerType === "mouse" ? "mouse" : "touch";
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      tgt.x = p.x; tgt.y = p.y;
      if (e.pointerType !== "mouse") mode = "touch";
    };
    const pickDrawing = () => {
      const v = hero.clientWidth < viewH() * 0.9;
      if (v !== vertical) { vertical = v; layer.innerHTML = buildSvg(lang, v); }
    };
    pickDrawing();
    window.addEventListener("resize", pickDrawing, { passive: true });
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
      window.removeEventListener("resize", pickDrawing);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerdown", onDown);
      hero.classList.remove(styles.on);
    };
  }, [lang]);

  return (
    <>
      <div className={styles.halo} aria-hidden="true"><div ref={glowRef} className={styles.glow} /></div>
      <div ref={layerRef} className={styles.layer} aria-hidden="true" />
    </>
  );
}
