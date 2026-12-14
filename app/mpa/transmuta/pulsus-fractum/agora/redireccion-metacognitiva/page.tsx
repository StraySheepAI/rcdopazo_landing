import { cookies } from 'next/headers';
import Link from 'next/link';
import styles from '../desafios-atrevidos/reto.module.css';
import aulaStyles from './aula.module.css';
import Ejercicio from './Ejercicio';
import { getRetoSecret, hasRetoAccess, retoCookie, retoPath } from './acceso';
import { loadAula } from './contenido';

export const metadata = {
  title: 'Herramientas de Metalkimia · Grado 1',
  description: 'Redirección metacognitiva e introducción al Radar de Agencia. Aula de la Escuela de Metalkimia.',
  robots: { index: false, follow: false },
};
const cartelera = '/mpa/transmuta/pulsus-fractum?entry=mpa#cartelera';
const radar = 'https://radar-agencia-presencia-ludusmpa.netlify.app/';

export default async function RedireccionMetacognitivaAccess({ searchParams }: { searchParams: Promise<{ clave?: string }> }) {
  const allowed = hasRetoAccess((await cookies()).get(retoCookie)?.value);
  const active = !!getRetoSecret();
  const invalid = (await searchParams).clave === 'incorrecta';
  const aula = allowed ? await loadAula() : null;
  return (
    <main className={styles.shell}>
      <nav className={styles.nav} aria-label="Navegación del curso">
        <Link href={cartelera}>← Cartelera viva</Link><span>Escuela de Metalkimia</span>
      </nav>
      <section className={styles.hero}>
        <p className={styles.kicker}>Herramientas de Metalkimia · Grado 1</p>
        <h1>Redirección metacognitiva</h1>
        <p>Introducción al Radar de Agencia</p>
      </section>
      {aula ? <>
        <section className={styles.panel}>
          <p className={styles.kicker}>{aula.estudio}</p><h2>¿Dónde está tu atención?</h2><p>{aula.objetivo}</p>
        </section>
        {aula.bloques.map(b => <section className={styles.panel} key={b.n}>
          <p className={styles.kicker}>Práctica {b.n} · {b.duracion}</p>
          <h2>{b.nombre}</h2><p>{b.intro}</p><p>{b.ejercicio}</p>
          <details className={aulaStyles.info}><summary>Ver un ejemplo</summary><p>{b.ejemplo}</p></details>
        </section>)}
        <section className={styles.panel}>
          <p className={styles.kicker}>Laboratorio · 12–18 min</p>
          <h2>Aportar sin compensar</h2><p>{aula.escena}</p>
          <Ejercicio preguntas={aula.preguntas} respuesta={aula.respuesta} />
        </section>
        <section className={styles.panel}>
          <h2>Probá el Radar de Agencia</h2><p>{aula.juego}</p>
          <a className={aulaStyles.practica} href={radar} target="_blank" rel="noopener noreferrer">Abrir el juego ↗</a>
        </section>
        <section className={styles.panel}><h2>Volvé a una situación propia</h2><p>{aula.cierre}</p></section>
      </> : <section className={styles.panel} aria-labelledby="curso-acceso">
        <h2 id="curso-acceso">Acceso con clave</h2>
        <p id="curso-acceso-estado">{allowed ? "El material no está disponible en este momento." : active ? "Usá la clave específica de este curso. La clave del reto no abre el aula." : "El aula está en preparación. Cuando abra, va a tener una clave propia, distinta de la del reto."}</p>
        {!allowed && <form action={retoPath + '/entrar'} method="post">
          <fieldset className={styles.form} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }} disabled={!active} aria-describedby="curso-acceso-estado">
            <label htmlFor="curso-clave">Clave del curso</label>
            <input id="curso-clave" name="clave" type="password" required maxLength={100} autoComplete="current-password" aria-invalid={invalid || undefined} />
            {invalid && <p role="alert">La clave no coincide. Revisala y volvé a intentar.</p>}
            <button className={styles.action} type="submit">{active ? 'Entrar al aula →' : 'Aula todavía cerrada'}</button>
          </fieldset>
        </form>}
      </section>}
    </main>
  );
}
