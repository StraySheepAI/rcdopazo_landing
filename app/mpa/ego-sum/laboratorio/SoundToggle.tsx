"use client";

import { useRef, useState } from "react";
import styles from "./laboratorio.module.css";

// Ambiente suave generado en el navegador (sin archivos ni derechos). Apagado de entrada.
export function SoundToggle() {
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);

  const start = () => {
    const Ctx = window.AudioContext;
    if (!Ctx) return;
    const ctx = ctxRef.current ?? new Ctx();
    ctxRef.current = ctx;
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
    masterRef.current = master;
    void ctx.resume();
  };

  const stop = () => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
    const old = master;
    setTimeout(() => old.disconnect(), 1400);
    masterRef.current = null;
  };

  const toggle = () => {
    if (on) stop();
    else start();
    setOn(!on);
  };

  return (
    <button type="button" className={styles.sound} onClick={toggle} aria-pressed={on}>
      ✦ Sonido {on ? "on" : "off"}
    </button>
  );
}
