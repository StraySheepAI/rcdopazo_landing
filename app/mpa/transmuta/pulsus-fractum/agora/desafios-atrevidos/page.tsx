import CampusArchitectTools from "@/app/components/CampusArchitectTools";
import { cookies } from 'next/headers';
import Link from 'next/link';
import Image from 'next/image';
import { getRetoSecret, hasRetoAccess, playerCookie, readPlayerId, retoCookie, retoPath } from './acceso';
import styles from './reto.module.css';
import { RetoLanguage } from './RetoLanguage';

const metadataEs = {
  title: 'Dale la espalda a tu realidad · Desafíos atrevidos',
  description: 'Una práctica gratuita de Magia para Atrevidos: 27 días para ampliar tu visión y elegir una acción posible hoy.',
};
const campus = '/mpa/transmuta/pulsus-fractum?entry=mpa#cartelera';
const gradosEs = [
  { name: 'Evigila', days: 'Días 1 a 9', horizon: 'De una semana a tres meses', action: 'Elegí una escena cercana que puedas imaginar o escribir. Buscá un detalle concreto que te muestre cómo se vería.' },
  { name: 'Lude', days: 'Días 10 a 18', horizon: 'De uno a cinco años', action: 'Ampliá el horizonte. Probá distintas versiones de esa escena y observá qué decisiones se vuelven visibles.' },
  { name: 'Transmuta', days: 'Días 19 a 27', horizon: 'De cinco a diez años', action: 'Elegí una dirección, no un plan cerrado. Volvé al presente con un gesto que dependa de vos. Al día 27, integrá lo que viste en los tres grados.' },
];
const titleEn = 'Turn Your Back on Your Reality';
const gradosEn = [
  { name: 'Evigila', days: 'Days 1–9', horizon: 'One week to three months', action: 'Pick a scene in your near future that you can picture or write down. Find one concrete detail that shows you what it would look like.' },
  { name: 'Lude', days: 'Days 10–18', horizon: 'One to five years', action: 'Look further ahead. Try different versions of that scene and notice which decisions come into view.' },
  { name: 'Transmuta', days: 'Days 19–27', horizon: 'Five to ten years', action: 'Choose a direction rather than a fixed plan. Return to the present with one action you can take. On day 27, bring together what you noticed across all three stages.' },
];
type Props = { searchParams: Promise<{ clave?: string; lang?: string; destino?: string }> };

export async function generateMetadata({ searchParams }: Props) {
  if ((await searchParams).lang !== 'en') return metadataEs;
  return {
    title: titleEn + ' · Desafíos Atrevidos',
    description: 'A free, 27-day Magia para Atrevidos practice to broaden your view and choose one action you can take today.',
  };
}

export default async function Reto({ searchParams }: Props) {
  const jar = await cookies();
  const opened = hasRetoAccess(jar.get(retoCookie)?.value);
  const config = getRetoSecret();
  const hasPlayer = Boolean(config && readPlayerId(jar.get(playerCookie)?.value, config.key));
  const params = await searchParams;
  const failed = params.clave === 'incorrecta';
  const en = params.lang === 'en';
  const lang = en ? 'en' : 'es';
  const grados = en ? gradosEn : gradosEs;
  const register = params.destino === "registro";
  return (
    <main className={styles.shell} lang={lang}>
      <nav className={styles.nav} aria-label={en ? 'Challenge navigation' : 'Navegación del reto'}>
        <Link href={campus}>{en ? '← Back to Cartelera viva' : '← Cartelera viva'}</Link>
        <span>Magia para Atrevidos</span>
        <RetoLanguage lang={lang} explicit={params.lang === 'en' || params.lang === 'es'} />
      </nav>
      <CampusArchitectTools where="challenge" english={en} />
      <section className={styles.hero}>
        <p className={styles.kicker}>{en ? "Ágora Pulsus · Daring Challenges · Club MPA" : "Ágora Pulsus · Desafíos atrevidos · Club MPA"}</p>
        <h1>{en ? titleEn : 'Dale la espalda a tu realidad'}</h1>
        <p>{en ? "A free challenge to broaden your view and choose one thing you can do today to move toward the life you want." : "Un reto gratuito para ampliar tu visión y elegir qué podés hacer hoy para acercarte a lo que querés vivir."}</p>
        <ul className={styles.meta} aria-label={en ? 'Format' : 'Formato'}><li>{en ? "27 days" : "27 días"}</li><li>{en ? "3 stages" : "3 grados"}</li><li>{en ? "10–15 min a day" : "10–15 min por día"}</li></ul>
      </section>
      {!opened ? (
        <section className={styles.panel} aria-labelledby="reto-ingreso">
          <h2 id="reto-ingreso">{en ? "Join the challenge" : "Entrá al reto"}</h2>
          <p>{en ? "Use the passcode we shared with the community to watch the video, follow the practice, and download the guide." : "Usá la clave que compartimos en la comunidad para ver el video, seguir la práctica y descargar la guía."}</p>
          <form action={retoPath + '/entrar'} method="post" className={styles.form}>
            <input type="hidden" name="lang" value={lang} />
            {register && <input type="hidden" name="destino" value="registro" />}
            <label htmlFor="reto-clave">{en ? "Community passcode" : "Clave de la comunidad"}</label>
            <input id="reto-clave" name="clave" type="password" required maxLength={100} autoComplete="current-password" aria-invalid={failed || undefined} aria-describedby={failed ? 'reto-error' : undefined} />
            {failed && <p id="reto-error" role="alert">{en ? "That passcode doesn’t match. Check it and try again." : "Esa clave no coincide. Revisala y volvé a intentar."}</p>}
            <button className={styles.action} type="submit">{(register || !hasPlayer) ? (en ? "Continue to registration →" : "Seguir al registro →") : (en ? "Join the challenge →" : "Entrar al reto →")}</button>
          </form>
        </section>
      ) : (
        <>
          <section className={`${styles.panel} ${styles.gameLaunch}`} aria-labelledby="reto-juego">
            <div className={styles.gameIntro}>
              <p className={styles.kicker}>{en ? "The challenge game · 27 days" : "El juego del reto · 27 días"}</p>
              <h2 id="reto-juego">{en ? "A Day on the Other Side" : "Un día del otro lado"}</h2>
              <p>{en ? "Pick a character, download the worksheet for your level, and move your token after each practice. Write in your notebook, not in the game." : "Elegí tu personaje, bajá la hoja de tu piso y mové tu ficha cuando termines la práctica. Escribís en tu cuaderno, no en el juego."}</p>
              {process.env.MPA_RETO_NETLIFY_ORIGIN && process.env.MPA_GAME_ORIGIN_SECRET ? <a className={styles.action} href={`${retoPath}/jugar/?lang=${lang}`}>{en ? "Play the game" : "Entrar al juego"}</a> : null}
            </div>
            <details className={styles.howTo}>
              <summary id="reto-tutorial">{en ? "How to play · 36 seconds" : "Cómo jugar · 36 segundos"}</summary>
              <p>{en ? "Spanish audio. Turn on English captions in the player." : "Mirá cómo elegir tu ficha, descargar la hoja y marcar tu avance."}</p>
              <video className={styles.tutorialVideo} controls playsInline preload="none" aria-labelledby="reto-tutorial" src={retoPath + '/material/tutorial'}>
                <track kind="captions" src={retoPath + '/material/tutorial-sub-en'} srcLang="en" label="English" default={en} />
                {en ? "Download the worksheets inside the game to follow along." : "Podés descargar las hojas dentro del juego."}
              </video>
            </details>
          </section>
          <section className={styles.panel} aria-labelledby="reto-video">
            <h2 id="reto-video">{en ? "Watch the video to get started" : "Mirá el video para empezar"}</h2>
            {en && <p>The video is in Spanish. The full practice is explained in English below.</p>}
            <video className={styles.video} controls playsInline preload="metadata" aria-labelledby="reto-video" src={retoPath + '/material/video'}>{en ? "Your browser can’t play this video. You’ll find the written instructions below." : "Tu navegador no puede reproducir el video. La explicación del reto está abajo."}</video>
          </section>
          <section className={styles.panel} aria-labelledby="reto-practica">
            <p className={styles.kicker}>{en ? "One foot in the present" : "Un pie en el presente"}</p>
            <h2 id="reto-practica">{en ? "What does it mean to turn your back?" : "¿Qué significa darle la espalda?"}</h2>
            <p>{en ? "What happened yesterday happened. You don’t have to deny it or ignore what’s happening today. Just don’t let the past be your only starting point for what you can do now." : "Lo que te pasó ayer pasó. No se trata de negarlo ni de desentenderte de lo que pasa hoy. Se trata de no usar lo que ya pasó como único punto de partida para lo que podés hacer ahora."}</p>
            <p>{en ? "Choose something you want to experience. Picture a specific scene that shows you what it would be like. If it’s hard to picture, write it down: a gesture, a line of dialogue, or a detail is enough. Then come back to the present and ask yourself: " : "Elegí algo que quieras vivir. Imaginá una escena concreta que te muestre cómo sería. Si no te sale visualizarla, escribila: un gesto, una frase o un detalle alcanzan. Después volvé al presente y preguntate: "}<strong>{en ? "What can I do today to get closer to that?" : "¿qué puedo hacer hoy para acercarme a eso?"}</strong></p>
            <ol className={styles.steps}>
              <li><strong>{en ? "Come back to the present." : "Volvé al presente."}</strong>{en ? " Feel your feet and notice where you are." : " Sentí los pies y registrá dónde estás."}</li>
              <li><strong>{en ? "Picture it or write it down." : "Imaginá o escribí."}</strong>{en ? " Pick a time horizon within the range for this stage." : " Elegí tu propio horizonte dentro de la banda del grado."}</li>
              <li><strong>{en ? "Choose one action you can take." : "Elegí un gesto posible."}</strong>{en ? " Write down what you saw and one thing you can do today." : " Anotá lo que viste y una acción para hoy."}</li>
            </ol>
            <p>{en ? "Every three days, review what you pictured, what you did, and what you want to adjust. If you miss a day, pick up where you left off. Sharing your goal with the Club is optional." : "Revisá cada tres días qué imaginaste, qué hiciste y qué querés ajustar. Si te salteás un día, retomá donde quedaste. Compartir tu objetivo en el Club es opcional."}</p>
          </section>
          <section className={styles.panel} aria-labelledby="reto-grados">
            <h2 id="reto-grados">{en ? "The three stages" : "Los tres grados"}</h2>
            <div className={styles.grados}>{grados.map((grado) => <article key={grado.name}><p className={styles.kicker}>{grado.days}</p><h3>{grado.name}</h3><strong>{grado.horizon}</strong><p>{grado.action}</p></article>)}</div>
            <a className={styles.action} href={retoPath + '/material/guia'} download>{en ? "Download the guide (PDF, in Spanish) ↓" : "Descargar la guía (PDF) ↓"}</a>
          </section>
          <section className={styles.panel} aria-labelledby="reto-en-vivo">
            <p className={styles.kicker}>{en ? "Club MPA · Live practice" : "Club MPA · Acompañamiento"}</p>
            <h2 id="reto-en-vivo">{en ? "We practice together live on Wednesdays" : "Los miércoles, practicamos en vivo"}</h2>
            <p>{en ? "We meet for about 20 minutes to do the practice together. Come to practice, bring a question, or share what you noticed. You don’t have to share your goal or speak if you’d rather listen." : "Nos encontramos unos 20 minutos para hacer juntos la práctica del reto. Podés venir a practicar, traer una duda o compartir lo que observaste. No hace falta contar tu objetivo ni hablar si preferís escuchar."}</p>
            <p>{en ? "We’ll share the time in the Club MPA community." : "El horario lo compartimos en la comunidad del Club MPA."}</p>
            <p>{en ? "Welcome to the threshold of Magia para Atrevidos." : "Bienvenido al Umbral de Magia para Atrevidos."}<br />{en ? "With love," : "Con amor,"}<br /><strong className={styles.signOff}>Rochi y Sofi</strong></p>
          </section>
        </>
      )}
      <footer className={styles.signature} aria-label={en ? 'Who created the challenge' : 'Quién propone el reto'}>
        <Image src="/mpa-simbolo-dorado.webp" width={44} height={44} alt="Magia para Atrevidos" unoptimized />
        <a href="https://www.rociodopazo.com/">
          <Image src="/RD_Brillante_Web.webp" width={44} height={36} alt="" unoptimized />
          <span>RocíoDopazo.com ↗</span>
        </a>
      </footer>
    </main>
  );
}
