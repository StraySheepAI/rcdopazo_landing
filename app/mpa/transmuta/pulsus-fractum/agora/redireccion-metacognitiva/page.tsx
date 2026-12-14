import Link from 'next/link';
import styles from '../desafios-atrevidos/reto.module.css';

export const metadata = {
  title: 'Herramientas de Metalkimia · Grado 1',
  description: 'Redirección metacognitiva e introducción al Radar de Agencia. Próxima aula de la Escuela de Metalkimia.',
};
const cartelera = '/mpa/transmuta/pulsus-fractum?entry=mpa#cartelera';

export default function RedireccionMetacognitivaAccess() {
  return (
    <main className={styles.shell}>
      <nav className={styles.nav} aria-label="Navegación del curso">
        <Link href={cartelera}>← Cartelera viva</Link>
        <span>Escuela de Metalkimia</span>
      </nav>
      <section className={styles.hero}>
        <p className={styles.kicker}>Herramientas de Metalkimia · Grado 1</p>
        <h1>Redirección metacognitiva</h1>
        <p>Introducción al Radar de Agencia</p>
      </section>
      <section className={styles.panel} aria-labelledby="curso-acceso">
        <h2 id="curso-acceso">Acceso con clave</h2>
        <p id="curso-acceso-estado">El aula está en preparación. Cuando abra, va a tener una clave propia, distinta de la del reto.</p>
        <fieldset className={styles.form} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }} disabled aria-describedby="curso-acceso-estado">
          <label htmlFor="curso-clave">Clave del curso</label>
          <input id="curso-clave" type="password" autoComplete="off" placeholder="Disponible en la apertura" />
          <button className={styles.action} type="button">Aula todavía cerrada</button>
        </fieldset>
      </section>
    </main>
  );
}
