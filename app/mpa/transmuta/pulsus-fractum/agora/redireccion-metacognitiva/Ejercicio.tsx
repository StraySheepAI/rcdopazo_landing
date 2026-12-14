"use client";
import { useId, useState } from "react";
import styles from "./aula.module.css";

export default function Ejercicio({ preguntas, respuesta }: { preguntas: string[]; respuesta: string }) {
  const id = useId();
  const [entered, setEntered] = useState(preguntas.map(() => ""));
  const [show, setShow] = useState(false);
  const ready = entered.every(x => x.trim().length > 0);
  return <div className={styles.exercise}>
    {preguntas.map((pregunta, i) => <div key={pregunta}>
      <label htmlFor={id + i}>{pregunta}</label>
      <textarea id={id + i} rows={2} value={entered[i]} onChange={e => setEntered(old => old.map((v, ix) => i === ix ? e.target.value : v))} />
    </div>)}
    <small>Estos apuntes no se envían ni se guardan al salir del aula.</small>
    <button type="button" aria-expanded={show} aria-controls={id+"ejemplo"} disabled={!ready && !show} onClick={() => setShow(!show)}>{show ? "Ocultar el ejemplo" : "Ver una respuesta posible →"}</button>
    <div id={id+"ejemplo"} hidden={!show}>{show && <p>{respuesta}</p>}</div>
  </div>;
}
