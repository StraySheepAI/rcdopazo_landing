"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ConstellationTitle.module.css";

/*
 * Frase que se arma: al entrar en pantalla, puntos dorados dispersos viajan
 * hasta formar las letras del título y se unen con líneas finas, como una
 * constelación. Cuando la forma queda completa, aparece el texto real y los
 * puntos se apagan dejando unos pocos destellos.
 * El texto real siempre está en la página (lectores de pantalla y buscadores).
 * Con "reducir movimiento" el título se muestra quieto, sin animación.
 */

type Particle = {
  sx: number; sy: number; // origen disperso
  tx: number; ty: number; // destino en la letra
  delay: number;          // demora de salida (de izquierda a derecha)
  r: number;              // radio del punto
  sparkle: boolean;       // queda brillando un rato al final
};

const FLIGHT = 1500;   // ms de viaje de cada punto
const SPREAD = 650;    // ms de escalonado de izquierda a derecha
const REVEAL_AT = 1750; // ms en que aparece el texto real
const END = 3600;      // ms en que termina todo

function easeOutCubic(t: number) { return 1 - Math.pow(1 - t, 3); }
function easeInOut(t: number) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

export function ConstellationTitle({ children, className }: { children: ReactNode; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const title = titleRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !title || !canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      wrap.dataset.state = "done";
      return;
    }
    wrap.dataset.state = "waiting";

    let raf = 0;
    let cancelled = false;

    const run = async () => {
      try { await document.fonts?.ready; } catch { /* sigue igual */ }
      if (cancelled) return;

      const style = getComputedStyle(title);
      const color = style.color || "#e9c46a";
      const box = title.getBoundingClientRect();
      if (!box.width || !box.height) { wrap.dataset.state = "done"; return; }

      // El lienzo cubre el título y un margen alrededor, de donde salen los puntos.
      const PAD = Math.round(Math.min(160, Math.max(70, box.width * .16)));
      const W = Math.ceil(box.width + PAD * 2);
      const H = Math.ceil(box.height + PAD * 2);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      canvas.style.left = -PAD + "px"; canvas.style.top = -PAD + "px";
      const ctx = canvas.getContext("2d");
      if (!ctx) { wrap.dataset.state = "done"; return; }

      // 1. Dibujo el texto tal como lo armó la página (mismos cortes de línea),
      //    palabra por palabra, en un lienzo oculto.
      const off = document.createElement("canvas");
      off.width = W; off.height = H;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) { wrap.dataset.state = "done"; return; }
      octx.fillStyle = "#fff";
      octx.textBaseline = "alphabetic";
      octx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent || "";
        const re = /\S+/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(text))) {
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          const r = range.getBoundingClientRect();
          const metrics = octx.measureText(m[0]);
          const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
          const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
          const baseline = r.top - box.top + PAD + (r.height - (ascent + descent)) / 2 + ascent;
          octx.fillText(m[0], r.left - box.left + PAD, baseline);
        }
      }

      // 2. Tomo puntos de las letras.
      const data = octx.getImageData(0, 0, W, H).data;
      // Densidad según el tamaño de letra: con letras finas hacen falta puntos cercanos.
      const step = Math.max(2, Math.round(parseFloat(style.fontSize) / 12));
      const targets: { x: number; y: number }[] = [];
      for (let y = 0; y < H; y += step) {
        for (let x = (y / step) % 2 ? Math.floor(step / 2) : 0; x < W; x += step) {
          if (data[(y * W + x) * 4 + 3] > 110) targets.push({ x, y });
        }
      }
      if (!targets.length) { wrap.dataset.state = "done"; return; }

      let minX = Infinity, maxX = -Infinity;
      for (const t of targets) { if (t.x < minX) minX = t.x; if (t.x > maxX) maxX = t.x; }
      const spanX = Math.max(1, maxX - minX);

      const particles: Particle[] = targets.map((t) => {
        const angle = Math.random() * Math.PI * 2;
        const dist = (.35 + Math.random() * .75) * Math.max(W, H) * .55;
        return {
          sx: W / 2 + Math.cos(angle) * dist * (W / Math.max(W, H)),
          sy: H / 2 + Math.sin(angle) * dist * (H / Math.max(W, H)),
          tx: t.x, ty: t.y,
          delay: ((t.x - minX) / spanX) * SPREAD + Math.random() * 180,
          r: .6 + Math.random() * .8,
          sparkle: Math.random() < .05,
        };
      });

      // 3. Hilos de la constelación: cada punto con sus vecinos más cercanos en la letra.
      const linkDist = step * 1.9;
      const cell = Math.ceil(linkDist);
      const grid = new Map<string, number[]>();
      particles.forEach((p, i) => {
        const k = `${Math.floor(p.tx / cell)},${Math.floor(p.ty / cell)}`;
        (grid.get(k) || grid.set(k, []).get(k)!).push(i);
      });
      const links: [number, number][] = [];
      particles.forEach((p, i) => {
        const cx = Math.floor(p.tx / cell), cy = Math.floor(p.ty / cell);
        let made = 0;
        for (let gx = cx - 1; gx <= cx + 1 && made < 2; gx++) {
          for (let gy = cy - 1; gy <= cy + 1 && made < 2; gy++) {
            for (const j of grid.get(`${gx},${gy}`) || []) {
              if (j <= i || made >= 2) continue;
              const q = particles[j];
              if (Math.hypot(p.tx - q.tx, p.ty - q.ty) < linkDist && Math.random() < .5) { links.push([i, j]); made++; }
            }
          }
        }
      });

      wrap.dataset.state = "playing";
      const start = performance.now();
      const pos = new Float32Array(particles.length * 2);

      const frame = (now: number) => {
        if (cancelled) return;
        const t = now - start;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        // Brillo general de los puntos: sube al llegar, baja cuando aparece el texto.
        const fadeOut = t < REVEAL_AT ? 1 : Math.max(0, 1 - (t - REVEAL_AT) / 900);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const k = Math.min(1, Math.max(0, (t - p.delay) / FLIGHT));
          const e = easeOutCubic(k);
          // Un leve arco en el viaje, para que no sean líneas rectas.
          const arc = Math.sin(e * Math.PI) * 18 * (p.sx < p.tx ? 1 : -1);
          pos[i * 2] = p.sx + (p.tx - p.sx) * e;
          pos[i * 2 + 1] = p.sy + (p.ty - p.sy) * e - arc;
        }

        // Hilos: aparecen cuando los puntos ya están casi en su lugar.
        const linkAlpha = Math.min(1, Math.max(0, (t - 900) / 700)) * Math.max(0, 1 - Math.max(0, t - REVEAL_AT) / 700) * .35;
        if (linkAlpha > .01) {
          ctx.strokeStyle = color;
          ctx.globalAlpha = linkAlpha;
          ctx.lineWidth = .5;
          ctx.beginPath();
          for (const [a, b] of links) {
            ctx.moveTo(pos[a * 2], pos[a * 2 + 1]);
            ctx.lineTo(pos[b * 2], pos[b * 2 + 1]);
          }
          ctx.stroke();
        }

        // Puntos con halo.
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const k = Math.min(1, Math.max(0, (t - p.delay) / FLIGHT));
          let a = Math.min(1, k * 3) * (.55 + .45 * easeInOut(k));
          if (t >= REVEAL_AT) {
            if (p.sparkle) {
              const s = (t - REVEAL_AT) / (END - REVEAL_AT);
              a = Math.max(0, Math.sin(Math.min(1, s) * Math.PI)) * .95;
            } else a *= fadeOut;
          }
          if (a <= .01) continue;
          ctx.globalAlpha = a;
          ctx.shadowBlur = p.sparkle && t >= REVEAL_AT ? 10 : 3;
          ctx.beginPath();
          ctx.arc(pos[i * 2], pos[i * 2 + 1], p.sparkle && t >= REVEAL_AT ? p.r + .8 : p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        if (t >= REVEAL_AT && wrap.dataset.state === "playing") wrap.dataset.state = "revealed";
        if (t < END) raf = requestAnimationFrame(frame);
        else { ctx.clearRect(0, 0, W, H); wrap.dataset.state = "done"; }
      };
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); run(); }
    }, { threshold: .55 });
    io.observe(title);

    return () => { cancelled = true; io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={wrapRef} className={styles.wrap} data-state="done">
      <h2 ref={titleRef} className={className}>{children}</h2>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </div>
  );
}
