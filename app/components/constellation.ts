/*
 * Motor de la "frase que se arma": puntos dorados dispersos viajan hasta formar
 * las letras de un texto ya armado en la página y se unen con hilos finos, como
 * una constelación. Cuando la forma está completa avisa (onReveal) para que la
 * página muestre el texto real, y los puntos se apagan dejando unos destellos.
 * Lo usan el título «De lo invisible, a la decisión» y las frases del globito.
 */

type Particle = {
  sx: number; sy: number; // origen disperso
  tx: number; ty: number; // destino en la letra
  delay: number;          // demora de salida (de izquierda a derecha)
  r: number;              // radio del punto
  sparkle: boolean;       // queda brillando un rato al final
};

export type ConstellationTiming = { flight: number; spread: number; reveal: number; end: number };

export const SLOW: ConstellationTiming = { flight: 1500, spread: 650, reveal: 1750, end: 3600 };
export const QUICK: ConstellationTiming = { flight: 1100, spread: 520, reveal: 1350, end: 2900 };

function easeOutCubic(t: number) { return 1 - Math.pow(1 - t, 3); }
function easeInOut(t: number) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

/** Color dorado del texto; si el texto usa relleno degradado (color transparente), toma el dorado de la marca. */
function goldFor(el: Element) {
  const c = getComputedStyle(el).color.replace(/\s/g, "");
  if (c && c !== "transparent" && !/^rgba\(.*,0(\.0+)?\)$/.test(c)) return getComputedStyle(el).color;
  const v = getComputedStyle(document.documentElement).getPropertyValue("--rd-gold").trim();
  return v || "#d9bf8a";
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Arma la constelación sobre `target`. `canvas` debe estar dentro de `host`
 * (position: relative). Devuelve una función para cortarla; al cortar se llama
 * a onReveal si todavía no se había llamado, para que el texto nunca quede oculto.
 */
export function playConstellation(opts: {
  target: HTMLElement;
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  timing?: ConstellationTiming;
  color?: string;
  onReveal?: () => void;
  onDone?: () => void;
}): () => void {
  const { target, host, canvas } = opts;
  const T = opts.timing ?? SLOW;
  let raf = 0;
  let cancelled = false;
  let revealed = false;
  const reveal = () => { if (!revealed) { revealed = true; opts.onReveal?.(); } };

  const fail = () => { reveal(); opts.onDone?.(); };

  (async () => {
    try { await document.fonts?.ready; } catch { /* sigue igual */ }
    if (cancelled) return;

    const box = target.getBoundingClientRect();
    const hostBox = host.getBoundingClientRect();
    if (!box.width || !box.height) return fail();
    const color = opts.color || goldFor(target);

    // El lienzo cubre el texto y un margen alrededor, de donde salen los puntos.
    const PAD = Math.round(Math.min(160, Math.max(70, box.width * .16)));
    const W = Math.ceil(box.width + PAD * 2);
    const H = Math.ceil(box.height + PAD * 2);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    canvas.style.left = (box.left - hostBox.left - PAD - host.clientLeft) + "px";
    canvas.style.top = (box.top - hostBox.top - PAD - host.clientTop) + "px";
    const ctx = canvas.getContext("2d");
    if (!ctx) return fail();

    // 1. Dibujo el texto tal como lo armó la página (mismos cortes de línea),
    //    palabra por palabra y con la letra de cada parte, en un lienzo oculto.
    const off = document.createElement("canvas");
    off.width = W; off.height = H;
    const octx = off.getContext("2d", { willReadFrequently: true });
    if (!octx) return fail();
    octx.fillStyle = "#fff";
    octx.textBaseline = "alphabetic";
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let mainSize = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent) continue;
      const st = getComputedStyle(parent);
      mainSize = Math.max(mainSize, parseFloat(st.fontSize) || 0);
      octx.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
      const text = node.textContent || "";
      const re = /\S+/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        const metrics = octx.measureText(m[0]);
        const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
        const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
        const baseline = r.top - box.top + PAD + (r.height - (ascent + descent)) / 2 + ascent;
        octx.fillText(m[0], r.left - box.left + PAD, baseline);
      }
    }

    // 2. Tomo puntos de las letras. Densidad según el tamaño de letra:
    //    con letras finas hacen falta puntos cercanos para que se lean.
    const data = octx.getImageData(0, 0, W, H).data;
    const step = Math.max(2, Math.round((mainSize || 36) / 12));
    const targets: { x: number; y: number }[] = [];
    for (let y = 0; y < H; y += step) {
      for (let x = (y / step) % 2 ? Math.floor(step / 2) : 0; x < W; x += step) {
        if (data[(y * W + x) * 4 + 3] > 110) targets.push({ x, y });
      }
    }
    if (!targets.length) return fail();

    let minX = Infinity, maxX = -Infinity;
    for (const t of targets) { if (t.x < minX) minX = t.x; if (t.x > maxX) maxX = t.x; }
    const spanX = Math.max(1, maxX - minX);
    const big = Math.max(W, H);

    const particles: Particle[] = targets.map((t) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = (.35 + Math.random() * .75) * big * .55;
      return {
        sx: W / 2 + Math.cos(angle) * dist * (W / big),
        sy: H / 2 + Math.sin(angle) * dist * (H / big),
        tx: t.x, ty: t.y,
        delay: ((t.x - minX) / spanX) * T.spread + Math.random() * 180,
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
      const list = grid.get(k);
      if (list) list.push(i); else grid.set(k, [i]);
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

    const linkFrom = T.flight * .6;
    const start = performance.now();
    const pos = new Float32Array(particles.length * 2);

    const frame = (now: number) => {
      if (cancelled) return;
      const t = now - start;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const fadeOut = t < T.reveal ? 1 : Math.max(0, 1 - (t - T.reveal) / 900);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const k = Math.min(1, Math.max(0, (t - p.delay) / T.flight));
        const e = easeOutCubic(k);
        // Un leve arco en el viaje, para que no sean líneas rectas.
        const arc = Math.sin(e * Math.PI) * 18 * (p.sx < p.tx ? 1 : -1);
        pos[i * 2] = p.sx + (p.tx - p.sx) * e;
        pos[i * 2 + 1] = p.sy + (p.ty - p.sy) * e - arc;
      }

      // Hilos: aparecen cuando los puntos ya están casi en su lugar.
      const linkAlpha = Math.min(1, Math.max(0, (t - linkFrom) / 700)) * Math.max(0, 1 - Math.max(0, t - T.reveal) / 700) * .35;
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
        const k = Math.min(1, Math.max(0, (t - p.delay) / T.flight));
        let a = Math.min(1, k * 3) * (.55 + .45 * easeInOut(k));
        const late = t >= T.reveal;
        if (late) {
          if (p.sparkle) {
            const s = (t - T.reveal) / (T.end - T.reveal);
            a = Math.max(0, Math.sin(Math.min(1, s) * Math.PI)) * .95;
          } else a *= fadeOut;
        }
        if (a <= .01) continue;
        ctx.globalAlpha = a;
        ctx.shadowBlur = p.sparkle && late ? 10 : 3;
        ctx.beginPath();
        ctx.arc(pos[i * 2], pos[i * 2 + 1], p.sparkle && late ? p.r + .8 : p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      if (t >= T.reveal) reveal();
      if (t < T.end) raf = requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, W, H); opts.onDone?.(); }
    };
    raf = requestAnimationFrame(frame);
  })();

  return () => {
    cancelled = true;
    cancelAnimationFrame(raf);
    const ctx = canvas.getContext("2d");
    ctx?.setTransform(1, 0, 0, 1, 0, 0);
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    reveal();
  };
}
