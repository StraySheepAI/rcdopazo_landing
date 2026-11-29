"use client";

import { useEffect, useState } from "react";
import styles from "./laboratorio.module.css";
import { soundIsOn, startAmbient, stopAmbient } from "./sound";

// Ambiente suave generado en el navegador (sin archivos ni derechos). Apagado de entrada;
// se enciende con este botón o al abrir una puerta.
export function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const sync = () => setOn(soundIsOn());
    sync();
    window.addEventListener("labsound", sync);
    return () => window.removeEventListener("labsound", sync);
  }, []);

  const toggle = () => (soundIsOn() ? stopAmbient() : startAmbient());

  return (
    <button type="button" className={styles.sound} onClick={toggle} aria-pressed={on}>
      ✦ Música {on ? "on" : "off"}
    </button>
  );
}
