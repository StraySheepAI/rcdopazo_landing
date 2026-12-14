import { cookies } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { hasRetoAccess, retoCookie, retoPath } from './acceso';
import styles from './reto.module.css';

export const metadata = {
  title: 'Dale la espalda a tu realidad · Desafíos atrevidos',
  description: 'Una práctica gratuita de Magia para Atrevidos: 27 días para ampliar tu visión y elegir una acción posible hoy.',
};
const campus = '/mpa/transmuta/pulsus-fractum?entry=mpa#cartelera';
const grados = [
  { name: 'Evigila', days: 'Días 1 a 9', horizon: 'De una semana a tres meses', action: 'Elegí una escena cercana que puedas imaginar o escribir. Buscá un detalle concreto que te muestre cómo se vería.' },
  { name: 'Lude', days: 'Días 10 a 18', horizon: 'De uno a cinco años', action: 'Ampliá el horizonte. Probá distintas versiones de esa escena y observá qué decisiones se vuelven visibles.' },
  { name: 'Transmuta', days: 'Días 19 a 27', horizon: 'De cinco a diez años', action: 'Elegí una dirección, no un plan cerrado. Volvé al presente con un gesto que dependa de vos. Al día 27, integrá lo que viste en los tres grados.' },
];
export default async function Reto({ searchParams }: { searchParams: Promise<{ clave?: string }> }) {
  const opened = hasRetoAccess((await cookies()).get(retoCookie)?.value);
  const failed = (await searchParams).clave === 'incorrecta';
  return (
    <main className={styles.shell}>
      <nav className={styles.nav} aria-label="Navegación del reto"><Link href={campus}>← Cartelera viva</Link><span>Magia para Atrevidos</span></nav>
      <section className={styles.hero}>
        <p className={styles.kicker}>Ágora Pulsus · Desafíos atrevidos · Club MPA</p>
        <h1>Dale la espalda a tu realidad</h1>
        <p>Un reto gratuito para ampliar tu visión y elegir qué podés hacer hoy para acercarte a lo que querés vivir.</p>
        <ul className={styles.meta} aria-label="Formato"><li>27 días</li><li>3 grados</li><li>10–15 min por día</li></ul>
      </section>
      {!opened ? (
        <section className={styles.panel} aria-labelledby="reto-ingreso">
          <h2 id="reto-ingreso">Entrá al reto</h2>
          <p>Usá la clave que compartimos en la comunidad para ver el video, seguir la práctica y descargar la guía.</p>
          <form action={retoPath + '/entrar'} method="post" className={styles.form}>
            <label htmlFor="reto-clave">Clave de la comunidad</label>
            <input id="reto-clave" name="clave" type="password" required maxLength={100} autoComplete="current-password" aria-invalid={failed || undefined} aria-describedby={failed ? 'reto-error' : undefined} />
            {failed && <p id="reto-error" role="alert">Esa clave no coincide. Revisala y volvé a intentar.</p>}
            <button className={styles.action} type="submit">Entrar al reto →</button>
          </form>
        </section>
      ) : (
        <>
          <section className={styles.panel} aria-labelledby="reto-video">
            <h2 id="reto-video">Mirá el video para empezar</h2>
            <video className={styles.video} controls playsInline preload="metadata" aria-labelledby="reto-video" src={retoPath + '/material/video'}>Tu navegador no puede reproducir el video. La explicación del reto está abajo.</video>
          </section>
          <section className={styles.panel} aria-labelledby="reto-practica">
            <p className={styles.kicker}>Un pie en el presente</p>
            <h2 id="reto-practica">¿Qué significa darle la espalda?</h2>
            <p>Lo que te pasó ayer pasó. No se trata de negarlo ni de desentenderte de lo que pasa hoy. Se trata de no usar lo que ya pasó como único punto de partida para lo que podés hacer ahora.</p>
            <p>Elegí algo que quieras vivir. Imaginá una escena concreta que te muestre cómo sería. Si no te sale visualizarla, escribila: un gesto, una frase o un detalle alcanzan. Después volvé al presente y preguntate: <strong>¿qué puedo hacer hoy para acercarme a eso?</strong></p>
            <ol className={styles.steps}>
              <li><strong>Volvé al presente.</strong> Sentí los pies y registrá dónde estás.</li>
              <li><strong>Imaginá o escribí.</strong> Elegí tu propio horizonte dentro de la banda del grado.</li>
              <li><strong>Elegí un gesto posible.</strong> Anotá lo que viste y una acción para hoy.</li>
            </ol>
            <p>Revisá cada tres días qué imaginaste, qué hiciste y qué querés ajustar. Si te salteás un día, retomá donde quedaste. Compartir tu objetivo en el Club es opcional.</p>
          </section>
          <section className={styles.panel} aria-labelledby="reto-grados">
            <h2 id="reto-grados">Los tres grados</h2>
            <div className={styles.grados}>{grados.map((grado) => <article key={grado.name}><p className={styles.kicker}>{grado.days}</p><h3>{grado.name}</h3><strong>{grado.horizon}</strong><p>{grado.action}</p></article>)}</div>
            <a className={styles.action} href={retoPath + '/material/guia'} download>Descargar la guía (PDF) ↓</a>
          </section>
          <section className={styles.panel} aria-labelledby="reto-en-vivo">
            <p className={styles.kicker}>Club MPA · Acompañamiento</p>
            <h2 id="reto-en-vivo">Los miércoles, practicamos en vivo</h2>
            <p>Nos encontramos unos 20 minutos para hacer juntos la práctica del reto. Podés venir a practicar, traer una duda o compartir lo que observaste. No hace falta contar tu objetivo ni hablar si preferís escuchar.</p>
            <p>El horario lo compartimos en la comunidad del Club MPA.</p>
            <p>Gracias por atreverte. Bienvenido a Magia para Atrevidos.<br /><strong>Rochi y Sofi</strong></p>
          </section>
        </>
      )}
      <footer className={styles.signature} aria-label="Quién propone el reto">
        <Image src="/mpa-general-logo.png" width={44} height={44} alt="Magia para Atrevidos" unoptimized />
        <a href="https://www.rociodopazo.com/">
          <Image src="/RD_Brillante_Web.webp" width={44} height={36} alt="" unoptimized />
          <span>RocíoDopazo.com ↗</span>
        </a>
      </footer>
    </main>
  );
}
