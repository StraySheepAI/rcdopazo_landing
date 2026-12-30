"use client";

import { useEffect, useRef } from "react";
import styles from "./GoldenThread.module.css";

/*
 * Hilo dorado al bajar: una línea dorada fina que se va dibujando por el
 * margen izquierdo a medida que se baja por la página, con una punta que
 * brilla y un nudo en cada sección que se enciende cuando el hilo llega.
 * El recorrido se recalcula si la página cambia de alto (paneles que se abren).
 * Con "reducir movimiento" el hilo se muestra entero y quieto.
 */
export function GoldenThread() {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const trackRef = useRef<SVGPathElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGCircleElement>(null);
  const nodesRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    const track = trackRef.current;
    const line = lineRef.current;
    const head = headRef.current;
    const nodesG = nodesRef.current;
    const main = root?.parentElement;
    if (!root || !svg || !track || !line || !head || !nodesG || !main) return;
    if (getComputedStyle(main).position === "static") main.style.position = "relative";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const NS = "http://www.w3.org/2000/svg";
    let length = 0;
    let startY = 0;
    let nodeAt: { at: number; el: SVGCircleElement }[] = [];
    let raf = 0;
    let shown = -1;

    const build = () => {
      const mainBox = main.getBoundingClientRect();
      const width = main.clientWidth;
      const height = main.scrollHeight;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      svg.style.height = height + "px";

      // Margen izquierdo del contenido: el hilo corre por ahí sin tapar nada.
      const container = main.querySelector<HTMLElement>("#dimensiones .container") || main.querySelector<HTMLElement>(".container");
      const left = container ? container.getBoundingClientRect().left - mainBox.left : 32;
      const gap = Math.max(14, Math.min(36, left * .45));
      const x = Math.max(6, left - gap);
      // La ondulación nunca llega al contenido ni se sale de la pantalla.
      const wave = Math.max(3, Math.min(24, gap - 8, x - 2));

      const sections = Array.from(main.querySelectorAll<HTMLElement>(":scope > section")).filter((s) => !s.classList.contains("hero") && s.offsetHeight > 0);
      if (!sections.length) return;
      const ys = sections.map((s) => s.getBoundingClientRect().top - mainBox.top + Math.min(70, s.offsetHeight * .2));
      const last = sections[sections.length - 1];
      const endY = last.getBoundingClientRect().bottom - mainBox.top - 60;
      startY = ys[0] - 90;

      let d = `M ${x} ${startY}`;
      const points = [...ys, endY];
      let prev = startY;
      points.forEach((y, i) => {
        const mid = (prev + y) / 2;
        const dir = i % 2 ? -1 : 1;
        d += ` C ${x + wave * dir} ${prev + (mid - prev) * .6}, ${x + wave * dir} ${mid + (y - mid) * .4}, ${x} ${y}`;
        prev = y;
      });
      track.setAttribute("d", d);
      line.setAttribute("d", d);
      length = line.getTotalLength();
      line.style.strokeDasharray = `${length}`;

      // Nudos: dónde cae cada sección a lo largo del hilo.
      nodesG.replaceChildren();
      nodeAt = ys.map((y) => {
        let lo = 0, hi = length;
        for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (line.getPointAtLength(m).y < y) lo = m; else hi = m; }
        const el = document.createElementNS(NS, "circle");
        el.setAttribute("cx", String(x)); el.setAttribute("cy", String(y)); el.setAttribute("r", "3.2");
        el.setAttribute("class", styles.node);
        nodesG.appendChild(el);
        return { at: lo, el };
      });
      shown = -1;
      update();
    };

    const update = () => {
      raf = 0;
      if (!length) return;
      const mainTop = main.getBoundingClientRect().top + window.scrollY;
      // La punta va un poco por debajo de la mitad de la pantalla.
      const tipY = window.scrollY + window.innerHeight * .62 - mainTop;
      let lo = 0, hi = length;
      if (reduce) lo = length;
      else if (tipY <= startY) lo = 0;
      else {
        for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (line.getPointAtLength(m).y < tipY) lo = m; else hi = m; }
      }
      if (Math.abs(lo - shown) < .5) return;
      shown = lo;
      line.style.strokeDashoffset = `${length - lo}`;
      const p = line.getPointAtLength(lo);
      head.setAttribute("cx", String(p.x)); head.setAttribute("cy", String(p.y));
      head.style.opacity = lo > 4 && lo < length - 4 && !reduce ? "1" : "0";
      for (const n of nodeAt) n.el.classList.toggle(styles.lit, lo >= n.at - 2);
    };

    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    let resizeTimer = 0;
    const onResize = () => { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(build, 120); };

    build();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(main);
    // Las fuentes y las imágenes pueden mover las secciones después de cargar.
    document.fonts?.ready.then(build).catch(() => {});
    window.addEventListener("load", build, { once: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      <svg ref={svgRef} className={styles.svg} preserveAspectRatio="none">
        <defs>
          <linearGradient id="rd-thread-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--rd-gold, #d9bf8a)" stopOpacity=".2" />
            <stop offset=".08" stopColor="var(--rd-gold, #d9bf8a)" />
            <stop offset="1" stopColor="var(--rd-gold, #d9bf8a)" />
          </linearGradient>
        </defs>
        <path ref={trackRef} className={styles.track} />
        <path ref={lineRef} className={styles.line} stroke="url(#rd-thread-gold)" />
        <g ref={nodesRef} />
        <circle ref={headRef} className={styles.head} r="4" />
      </svg>
    </div>
  );
}
