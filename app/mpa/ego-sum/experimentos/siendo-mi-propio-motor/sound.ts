// Sonido del laboratorio: un solo ambiente para todas las páginas (sigue sonando al cambiar de puerta).
type LabSound = { ctx: AudioContext; master: GainNode | null; on: boolean };

declare global {
  interface Window {
    __labSound?: LabSound;
  }
}

function getCtx(): LabSound | null {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  if (!window.__labSound) window.__labSound = { ctx: new window.AudioContext(), master: null, on: false };
  return window.__labSound;
}

export function soundIsOn() {
  return typeof window !== "undefined" && !!window.__labSound?.on;
}

export function startAmbient() {
  const s = getCtx();
  if (!s || s.on) return;
  const { ctx } = s;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 3);
  master.connect(ctx.destination);
  [110, 164.81, 220, 277.18].forEach((f, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    o.type = i % 2 ? "triangle" : "sine";
    o.frequency.value = f;
    o.detune.value = i % 2 ? 4 : -4;
    g.gain.value = 0.22 / (i + 1);
    lfo.frequency.value = 0.05 + i * 0.03;
    lfoGain.gain.value = 0.08 / (i + 1);
    lfo.connect(lfoGain);
    lfoGain.connect(g.gain);
    o.connect(g);
    g.connect(master);
    o.start();
    lfo.start();
  });
  s.master = master;
  s.on = true;
  void ctx.resume();
  window.dispatchEvent(new Event("labsound"));
}

export function stopAmbient() {
  const s = getCtx();
  if (!s || !s.on || !s.master) return;
  const { ctx, master } = s;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
  setTimeout(() => master.disconnect(), 1400);
  s.master = null;
  s.on = false;
  window.dispatchEvent(new Event("labsound"));
}

// Acorde suave al abrir una puerta.
export function playDoorChime() {
  const s = getCtx();
  if (!s) return;
  const { ctx } = s;
  void ctx.resume();
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, ctx.currentTime);
  out.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + 0.12);
  out.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.6);
  out.connect(ctx.destination);
  [293.66, 369.99, 440, 587.33].forEach((f, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + i * 0.12;
    o.type = "sine";
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + 2.3);
  });
}
