"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import styles from "./campus-signin.module.css";

type Props = {
  password: string;
  onPassword: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  checking: boolean;
  pending: boolean;
  error: string;
};

export default function CampusSignIn({ password, onPassword, onSubmit, checking, pending, error }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <main className={styles.shell}>
      <div className={styles.entrance}>
        <a className={styles.back} href="/mpa/transmuta/pulsus-fractum">‹ Volver a la Escuela</a>
        <section className={styles.frame} aria-labelledby="campus-signin-title">
          <div className={styles.brand} aria-label="Pulsus Fractum, Escuela de Metalquimia">
            <Image src="/pulsus-agora-interior-v1.png" fill sizes="(max-width: 670px) 95vw, 460px" alt="" priority className={styles.scene} />
            <div className={styles.brandIdentity}>
              <Image src="/pulsus-fractum-shield-v6-warm.png" width={160} height={160} alt="" priority className={styles.emblem} />
              <p className={styles.school}>Escuela de Metalquimia</p>
              <p className={styles.wordmark}>Pulsus Fractum</p>
            </div>
          </div>
          <div className={styles.panel}>
            <p className={styles.eyebrow}><span aria-hidden="true">◆</span> Acceso privado</p>
            <h1 id="campus-signin-title">Administración<br className={styles.titleBreak}/> del Campus</h1>
            <p className={styles.lead}>Ingresá con tu clave de Arquitecta o de Editor.</p>
            <form className={styles.form} onSubmit={onSubmit}>
              <label htmlFor="campus-signin-password">Clave de administración</label>
              <div className={styles.secret}>
                <input id="campus-signin-password" type={visible ? "text" : "password"} name="password"
                  autoComplete="current-password" autoCapitalize="none" spellCheck={false} required
                  value={password} onChange={event=>onPassword(event.target.value)}
                  disabled={checking || pending} aria-describedby={error ? "campus-signin-help campus-signin-error" : "campus-signin-help"}/>
                <button className={styles.reveal} type="button" onClick={()=>setVisible(value=>!value)} aria-controls="campus-signin-password" disabled={checking || pending}>{visible ? "Ocultar" : "Mostrar"}</button>
              </div>
              <p id="campus-signin-help" className={styles.hint}>No es la clave que usan los participantes del reto.</p>
              <button className={styles.primary} type="submit" disabled={checking || pending} aria-busy={checking || pending}>
                <span>{checking ? "Comprobando sesión…" : pending ? "Ingresando…" : "Entrar al Campus"}</span>
                {!checking && !pending && <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h13m-5-5 5 5-5 5"/></svg>}
              </button>
              {error && <p className={styles.error} id="campus-signin-error" role="alert">{error}</p>}
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
