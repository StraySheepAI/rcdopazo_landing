"use client";

import Image from "next/image";
import styles from "./home-layout.module.css";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Cosmos } from "./components/Cosmos";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { ArchitectureField } from "./components/ArchitectureField";
import { ObraCard } from "./components/ObraCard";
import { ContactForm } from "./components/ContactForm";
import { CosmicMotion } from "./components/CosmicMotion";
import { useLanguage } from "./lib/i18n/LanguageContext";
import { OBRA_CATEGORIES, getFeaturedObras, getObrasByCategory, getPublishedObras } from "./lib/obras";
import { getVisibleContactChannels, metalkimiaWhatsAppUrl } from "./lib/contact";

function directPortalLight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "touch" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
  const element = event.currentTarget;
  const box = element.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const x = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
  const y = Math.max(0, Math.min(1, (event.clientY - box.top) / box.height));
  element.style.setProperty("--portal-x", (50 + (x - .5) * 50) + "%");
  element.style.setProperty("--portal-y", (50 + (y - .5) * 50) + "%");
  element.style.setProperty("--portal-ry", ((x - .5) * 19) + "deg");
  element.style.setProperty("--portal-rx", ((.5 - y) * 14) + "deg");
}

function releasePortalLight(event: PointerEvent<HTMLElement>) {
  ["--portal-x", "--portal-y", "--portal-rx", "--portal-ry"].forEach((key) => event.currentTarget.style.removeProperty(key));
}

export default function Home() {
  const mainRef = useRef<HTMLElement>(null);
  const { t, locale } = useLanguage();
  const contactChannels = getVisibleContactChannels();
  const [questionIndex, setQuestionIndex] = useState(0);
  const questionTouch = useRef<number | null>(null);
  const questions = locale === "es" ? [
    "¿Y si quien está decidiendo tu futuro es justamente la forma que ya no querés seguir sosteniendo?",
    "¿Qué posibilidades no estás viendo desde el lugar en el que estás mirando?",
    "¿Qué elegirías hoy si pudieras mirar desde otro lugar?",
  ] : [
    "What if the one deciding your future is the very version of yourself you no longer want to sustain?",
    "What possibilities can't you see from where you are looking?",
    "What would you choose today if you could look from another place?",
  ];
  const [openPanel, setOpenPanel] = useState<"revelation" | "polaris" | "about" | null>(null);
  const [obraFilter, setObraFilter] = useState<"destacadas" | "todas" | string>("destacadas");

  const togglePanel = (panel: "revelation" | "polaris" | "about", id: string) => {
    if (openPanel === panel) {
      setOpenPanel(null);
      return;
    }
    setOpenPanel(panel);
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const obraFilters = useMemo(
    () => [
      { id: "destacadas", label: t.obrasPage.filtroDestacadas, glyph: "★" },
      { id: "todas", label: t.obrasPage.filtroTodas, glyph: "◆" },
      ...OBRA_CATEGORIES.map((category) => ({ id: category.id, label: category.label, glyph: category.glyph, description: category.description })),
    ],
    [t]
  );

  const visibleObras = useMemo(() => {
    if (obraFilter === "destacadas") return getFeaturedObras();
    if (obraFilter === "todas") return getPublishedObras();
    return getObrasByCategory(obraFilter);
  }, [obraFilter]);

  const activeObraFilter = obraFilters.find((filter) => filter.id === obraFilter);

  useEffect(() => {
    const targets = mainRef.current?.querySelectorAll(".reveal");
    if (!targets || targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [openPanel]);

  return (
    <>
      <Cosmos />
      <CosmicMotion />
      <SiteHeader />

      <main id="top" ref={mainRef}>
        {/* HERO — ArchitectureField integrado como representación visual
            de "Hacer visible la configuración invisible." (id="universo"
            se mantiene porque el botón "Explorar el universo" ya apuntaba
            a esa ancla; el destino definitivo del CTA todavía no está
            confirmado, ver lib/site-config.ts). */}
        <section className={`hero ${styles.hero}`} id="universo">
          <div className="hero-photo">
            <Image
              src="/hero-cosmic-bg.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
            />
          </div>
          <div className="container">
            <div className={styles.layout}>
              <div className={styles.visual}>
                <div className="hero-portrait" aria-label="R.C. Dopazo">
                  <Image className="rd-hero-framed-photo" src="/rc-hero-retrato-luz.png" alt="R.C. Dopazo" fill priority sizes="(max-width: 760px) 84vw, 42vw" />
                  <div className={styles.mobilePortraitCutout} aria-hidden="true">
                    <Image src="/rc-hero-retrato-luz.png" alt="" fill loading="eager" sizes="(max-width:760px) 84vw, 1px" className={styles.mobilePortraitPixels} />
                  </div>
                  <Image className="hero-signature" src="/rc-dopazo-signature.png" alt="Firma de R.C. Dopazo" width={688} height={688} loading="eager" />
                  <div className="hero-portrait-caption"><small>Una configuración situada</small></div>
                </div>
              </div>
              <div className="hero-field"><ArchitectureField /></div>

              <div className={`hero-copy rd-home-welcome ${styles.intro}`}>
                <div className={styles.identity}>
                  
                  <p className="eyebrow"><span>{locale === "es" ? "Speaker · Mentora en Metalkimia" : "Speaker · Metalkimia mentor"}</span><span className={styles.credentialSeparator}> · </span><span className={styles.credentialRole}>{locale === "es" ? "Arquitecta de sistemas" : "Systems architect"}</span></p>
                </div>
                <div className={styles.questionBubble} aria-label={locale==="es"?"Tres preguntas para vos":"Three questions for you"}
                  onTouchStart={(e)=>{questionTouch.current=e.changedTouches[0].clientX;}}
                  onTouchEnd={(e)=>{const start=questionTouch.current;questionTouch.current=null;if(start===null)return;const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>42)setQuestionIndex(i=>Math.max(0,Math.min(2,i+(dx<0?1:-1))));}}>
                  <h1 aria-live="polite">{questions.map((question,i)=><span key={i} aria-hidden={i!==questionIndex} className={i===questionIndex?styles.questionCurrent:styles.questionHidden}>{question}{i===2&&<small className={styles.questionClosing}>{locale==="es"?"Porque una vez que ves, ya no podés desver.":"Because once you see, you can't unsee."}</small>}</span>)}</h1>
                  <div className={styles.questionNav}>
                    <button type="button" aria-label={locale==="es"?"Pregunta anterior":"Previous question"} disabled={questionIndex===0} onClick={()=>setQuestionIndex(i=>Math.max(0,i-1))}>‹</button>
                    <span aria-label={locale==="es"?`Pregunta ${questionIndex+1} de 3`:`Question ${questionIndex+1} of 3`}>{questionIndex+1} / 3</span>
                    {questionIndex<2?<button type="button" aria-label={locale==="es"?"Siguiente pregunta":"Next question"} onClick={()=>setQuestionIndex(i=>Math.min(2,i+1))}>›</button>:<a className={styles.questionVideo} href="#video-metalkimia" aria-label={locale==="es"?"Mirar el video":"Watch the video"}>{locale==="es"?"Ver video":"Watch"} ↓</a>}
                  </div>
                </div>
                <figure id="video-metalkimia" className={styles.videoFrame} aria-label={locale === "es" ? "Video de presentación de Metalkimia" : "Metalkimia introductory video"}>
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/UPH-fCarrPE?rel=0&playsinline=1"
                    title={locale === "es" ? "EgoSUM · Metalkimia" : "EgoSUM · Metalkimia introductory video"}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                  <figcaption><a href="https://www.youtube.com/watch?v=UPH-fCarrPE" target="_blank" rel="noopener noreferrer">{locale === "es" ? "Ver en YouTube" : "Watch on YouTube"} ↗</a></figcaption>
                  <a className={styles.radarGameLink} href="https://radar-agencia.rociodopazo.com/" target="_blank" rel="noopener noreferrer">
                    <span>{locale === "es" ? "Jugá al Radar de Agencia" : "Play the Agency Radar"}</span><span aria-hidden="true">↗</span>
                  </a>
                </figure>
                <div className="rd-home-thought">
                  <p>{locale === "es" ? "Ampliá tu libertad de elección. Transformá tu realidad." : "Expand your freedom to choose. Transform your reality."}</p>
                  <strong>{locale === "es" ? "Observá. Discerní. Elegí." : "Observe. Discern. Choose."}</strong>
                  <span className={styles.reconfigure}>{locale === "es" ? "Reconfigurá." : "Reconfigure."}</span>
                </div>
              </div>

              <nav className={styles.access} aria-label={locale === "es" ? "Accesos principales" : "Main links"}>
                <h2 className={styles.accessHeading}>{locale === "es" ? "¿Qué querés explorar?" : "What would you like to explore?"}</h2>
                <div className={styles.cards}>
                  <div className={styles.choice}>
                    <p className={styles.invitation}>{locale === "es" ? "Desidentificate ahora" : "Disidentify now"}</p>
                    <Link className="button primary" href="/mpa/ego-sum#intervencion-1a1">
                      <span>{locale === "es" ? "Redirección metacognitiva" : "Metacognitive redirection"}</span>
                      <span>{locale === "es" ? "y reconfiguración sistémica 1:1" : "and systemic reconfiguration 1:1"}</span>
                    </Link>
                    <a className={styles.whatsapp} href={metalkimiaWhatsAppUrl(locale)} target="_blank" rel="noopener noreferrer">{locale === "es" ? "Consultar por WhatsApp ↗" : "Ask on WhatsApp ↗"}</a>
                  </div>
                  <div className={styles.choice}>
                    <Link className="button primary" href="/mpa">
                      <span>Magia para Atrevidos</span>
                      <small>{locale === "es" ? "Comunidad, juegos, prácticas y encuentros" : "Community, play, practices and gatherings"}</small>
                    </Link>
                  </div>
                  <div className={styles.choice}>
                    <Link className="button primary" href="/mpa/transmuta/pulsus-fractum?entry=mpa">{locale === "es" ? "Escuela de Metalkimia · EgoSUM" : "School of Metalkimia · EgoSUM"}</Link>
                  </div>
                </div>
                <div className={styles.otherLinks}>
                  <a href="https://queembolebook.magiaparaatrevidos.com">¡Qué Embole! ↗</a>
                  <a href="https://consulting.rociodopazo.com/">{locale === "es" ? "Para tu organización · RD Consulting ↗" : "For your organization · RD Consulting ↗"}</a>
                  <a href="#dimensiones">{locale === "es" ? "Explorá mi universo ↓" : "Explore my universe ↓"}</a>
                </div>
              </nav>


              <div className={styles.method}>
                <h2>{locale === "es" ? "De lo invisible, a la decisión." : "From the invisible to a decision."}</h2>
                <p>{locale === "es" ? "Transformá tu manera de observar, decidir y crear. No sos una forma fija: podés explorar otras perspectivas, reconocer posibilidades y elegir tu próximo paso." : "Transform how you observe, decide, and create. You are not a fixed form: you can explore new perspectives and choose your next step."}</p>
                <p>{locale === "es" ? "MetalKIMIA: una práctica de observación, discernimiento, desidentificación y reconfiguración. Explorá cómo mirás una situación antes de decidir qué hacer." : "MetalKIMIA: a practice of observation, discernment, disidentification, and reconfiguration. Explore how you see a situation before deciding what to do."}</p>
              </div>
            </div>
          </div>
        </section>

        {/* SISTEMAS — tres expresiones de una misma mirada. */}
        <section className="section rd-home-systems" id="dimensiones" aria-labelledby="rd-system-heading">
          <div className="container">
            <p className="section-kicker">{locale === "es" ? "Para vos" : "For you"}</p>
            <h2 id="rd-system-heading">{locale === "es" ? "Dos caminos para ampliar tus posibilidades." : "Two paths to expand your possibilities."}</h2>
            <p className="rd-system-guide">{locale === "es" ? "Elegí por dónde empezar: explorar tu manera de observar o vivir una experiencia a través del juego." : "Choose where to begin: explore how you observe or live an experience through play."}</p>
            <div className="gradient-rule" />
            <div className="nodes-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" }}>
              <article className="node-card reveal rd-system-portal rd-portal-ego" onPointerMove={directPortalLight} onPointerLeave={releasePortalLight}>
                <Link className="rd-system-emblem" href="/mpa/ego-sum" aria-label="EgoSUM"><Image src="/egosum-simbolo-oro.webp" alt="" width={90} height={90} unoptimized /></Link>
                <span>{locale === "es" ? "Filosofía y formación" : "Philosophy and education"}</span>
                <h3>EgoSUM</h3>
                <p>{locale === "es" ? "Explorá la forma que llamás «yo» sin confundirla con todo lo que sos. Filosofía, experiencias de desidentificación y formación en Metalkimia." : "Explore the form you call “I” without confusing it with all that you are. Philosophy, experiences of disidentification, and Metalkimia education."}</p>
                <Link href="/mpa/ego-sum" className="home-section-link">{locale === "es" ? "Explorar EgoSUM" : "Explore EgoSUM"} →</Link>
                <Link href="/mpa/ego-sum#intervencion-1a1" className="home-section-link">{locale === "es" ? "Redirección metacognitiva y reconfiguración sistémica 1:1" : "1:1 metacognitive redirection and systemic reconfiguration"} →</Link>
                <Link href="/mpa/transmuta/pulsus-fractum?entry=mpa" className="home-section-link">Pulsus Fractum · {locale === "es" ? "Escuela de Metalkimia" : "School of Metalkimia"} →</Link>
                <details className="rd-portal-peek">
                  <summary>{locale === "es" ? "Ver un ejemplo" : "See an example"}</summary>
                  <p>{locale === "es" ? "En el Primer Destello, tomás una frase con la que te definís y separás lo que pasó de la forma en que aprendiste a nombrarte." : "In the First Flash, you take a phrase you use to define yourself and separate what happened from the way you learned to name yourself."}</p>
                </details>
              </article>
              <article className="node-card reveal rd-system-portal rd-portal-mpa" onPointerMove={directPortalLight} onPointerLeave={releasePortalLight}>
                <Link className="rd-system-emblem" href="/mpa" aria-label="Magia para Atrevidos"><Image src="/mpa-simbolo-dorado.webp" alt="" width={90} height={90} unoptimized /></Link>
                <span>{locale === "es" ? "Personas" : "People"}</span>
                <h3>Magia para Atrevidos</h3>
                <p>{locale === "es" ? "Transformación personal a través del juego, la narrativa y las experiencias compartidas." : "Personal transformation through play, storytelling and shared experiences."}</p>
                <Link href="/mpa" className="home-section-link">{locale === "es" ? "Explorar MPA" : "Explore MPA"} →</Link>
                <Link href="/mpa/enciende-tu-voz" className="home-section-link">Enciende tu Voz · ETV FLOW →</Link>
                <a href="https://evigilatarot.rociodopazo.com/tarot" className="home-section-link">Tarot Evigila ↗</a>
                <Link href="/stray-sheep" className="home-section-link">Stray Sheep →</Link>
                <details className="rd-portal-peek">
                  <summary>{locale === "es" ? "Ver un ejemplo" : "See an example"}</summary>
                  <p>{locale === "es" ? "En Dale la espalda a tu realidad, imaginás algo que querés vivir y elegís un gesto chiquito que podés hacer hoy." : "In Turn Your Back on Your Reality, you picture something you want to experience and choose one small action you can take today."}</p>
                </details>
              </article>
            </div>
          </div>
        </section>

        {/* OBRAS DESTACADAS — queda inmediatamente después del hero para que
            la página muestre primero la producción viva, antes de los bloques
            conceptuales plegables. */}
        <section className="novedades" id="libro">
          <div className="container">
            <p className="section-kicker">Novedades</p>
            <p className="novedades-tag"><span className="pulse-dot" /> {t.obrasDestacadas.kicker}</p>

            <div className="obras-filters home-obras-filters" role="tablist" aria-label={t.nav.obras}>
              {obraFilters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={obraFilter === filter.id}
                  className={`filter-chip${obraFilter === filter.id ? " active" : ""}`}
                  onClick={() => setObraFilter(filter.id)}
                >
                  <span className="filter-glyph" aria-hidden="true">{filter.glyph}</span>
                  <span className="filter-label">{filter.label}</span>
                </button>
              ))}
            </div>
            {activeObraFilter && "description" in activeObraFilter && <p className="filter-description">{activeObraFilter.description}</p>}
            {visibleObras.map((obra) => (
              <ObraCard key={obra.id} obra={obra} variant={obraFilter === "destacadas" ? "featured" : "catalog"} />
            ))}
            <Link href="/obras" className="home-section-link">
              {t.obrasDestacadas.verTodas} <span aria-hidden="true">→</span>
            </Link>
            <Link href="/tienda" className="home-section-link">{locale === "es" ? "Explorá la tienda" : "Explore the shop"} →</Link>
            <Link href="/mpa/publishing-house" className="home-section-link">RD Publishing House →</Link>
          </div>
        </section>

        <section className="home-panel-nav" aria-label="Recorridos de la página">
          <div className="container home-panel-grid">
            <button
              className={`home-panel-trigger ${openPanel === "revelation" ? "is-active" : ""}`}
              type="button"
              onClick={() => togglePanel("revelation", "distincion")}
            >
              <strong>{t.revelacion.kicker}</strong>
              <small>Ego SUM · la forma no es el ser</small>
            </button>
            <button
              className={`home-panel-trigger ${openPanel === "polaris" ? "is-active" : ""}`}
              type="button"
              onClick={() => togglePanel("polaris", "polaris")}
            >
              <strong>{t.revelacion.threeTitle}</strong>
              <small>{t.hero.eyebrow}</small>
            </button>
            <button
              className={`home-panel-trigger ${openPanel === "about" ? "is-active" : ""}`}
              type="button"
              onClick={() => togglePanel("about", "sobre")}
            >
              <strong>{t.sobreRC.kicker}</strong>
              <small>{t.sobreRC.title}</small>
            </button>
          </div>
        </section>

        {/* REVELACIÓN FUNDACIONAL — se abre desde el botón correspondiente. */}
        {openPanel === "revelation" && <section className="section home-panel-content" id="distincion">
          <div className="container">
            <p className="section-kicker">{t.revelacion.kicker}</p>
            <div className="section-split">
              <div>
                <h2 className="revelation-title">{t.revelacion.title}</h2>
                <p className="about-statement">{t.revelacion.intro}</p>
                <p className="section-body">{t.revelacion.fragmentationBody}</p>
              </div>
              <div className="note-card" id="ego-sum">
                <p className="note-kicker">Ego SUM</p>
                <Image className="ego-sum-emblem" src="/egosum-simbolo-oro.webp" alt="Ego SUM" width={220} height={220} />
                <h3>{t.revelacion.correspondencesTitle}</h3>
                <p>{t.revelacion.correspondencesBody}</p>
                <p className="fragment-closing">{t.revelacion.integrationQuote}</p>
                <div className="ego-sum-entry">
                  <Link className="ego-sum-motto" href="/mpa/ego-sum">
                    <span>Fragmentum · Amatur · Integratum</span>
                    <small>Entrar al laboratorio · Experimento 01 en curso</small>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>}

        {/* POLARIS — el recorrido de problema, alternativas y solución. */}
        {openPanel === "polaris" && <section className="section home-panel-content" id="polaris">
          <div className="container">
            <p className="section-kicker">Polos · Grados · Configuración · Presente</p>
            <h2 className="polaris-title">{t.revelacion.threeTitle}</h2>
            <blockquote className="revelation-balance-quote">{t.hero.title}</blockquote>
            <p className="section-body">{t.hero.tagline}</p>
            <p className="section-body">{t.revelacion.threeBody}</p>
            <p className="polaris-note">{t.revelacion.polarisNote}</p>
            <div className="revelation-triad">
              <article className="revelation-triad-card">
                <p className="triad-label">{t.revelacion.problemLabel}</p>
                <h4>{t.revelacion.problemTitle}</h4>
                <p>{t.revelacion.problemBody}</p>
              </article>
              <article className="revelation-triad-card">
                <p className="triad-label">{t.revelacion.alternativeLabel}</p>
                <h4>{t.revelacion.alternativeTitle}</h4>
                <p>{t.revelacion.alternativeBody}</p>
              </article>
              <article className="revelation-triad-card">
                <p className="triad-label">{t.revelacion.solutionLabel}</p>
                <h4>{t.revelacion.solutionTitle}</h4>
                <p>{t.revelacion.solutionBody}</p>
              </article>
            </div>
            <div className="polaris-diagram" aria-label="Diagrama animado de polos, grados y configuración">
              <ArchitectureField />
            </div>
            <blockquote className="revelation-balance-quote">{t.revelacion.balanceQuote}</blockquote>
            <p className="integration-highlight">{t.revelacion.integrationBody}</p>
          </div>
        </section>}

        {/* SOBRE R.C. — la persona y la foto aparecen después de la distinción,
            para que la nueva esencia se entienda antes de entrar en la obra. */}
        <section className="section home-panel-content rd-home-about" id="sobre" aria-labelledby="rd-about-heading">
          <div className="container">
            <p className="section-kicker">{t.sobreRC.kicker}</p>
            <div className="about-layout">
              <div className="about-copy">
                <h2 id="rd-about-heading">{locale === "es" ? "Sobre Rocío" : "About Rocío"}</h2>
                <p>{locale === "es" ? "No me interesa decirte quién tenés que ser. Me interesa que puedas reconocer desde dónde estás eligiendo y qué otras posibilidades tenés disponibles." : "I’m not interested in telling you who to be. I want you to recognize the position you’re choosing from and what other possibilities are available to you."}</p>
                <p>{locale === "es" ? "Creo sistemas y experiencias para que puedas observar las relaciones que sostienen tu realidad, discernir qué te corresponde y ampliar tu libertad de elección. A eso le llamo leer las correspondencias." : "I create systems and experiences to help you observe the relationships that sustain your reality, discern what is yours to do, and expand your freedom of choice. I call that reading correspondences."}</p>
                <details className="rd-about-more" open={openPanel === "about" || undefined}>
                  <summary>{locale === "es" ? "Mi forma de mirar y crear" : "How I see and create"}</summary>
                  <p className="about-statement">{t.sobreRC.statement}</p>
                </details>
                <div className="about-mensaje">
                  <p className="section-kicker">{t.sobreRC.mensajeKicker}</p>
                  <p>{locale === "es" ? "¿Qué margen de acción hay acá que todavía no estamos viendo?" : "What room for action is there here that we’re not seeing yet?"}</p>
                  <Link href="/bitacora" className="home-section-link">
                    {t.sobreRC.mensajeCta} <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="rd-about-professional">
                  <a className="home-section-link" href={`https://portfolio.rociodopazo.com/?lang=${locale}`}>{locale === "es" ? "Ver portfolio profesional" : "See professional portfolio"} ↗</a>
                </div>
              </div>
              <div className="about-photo">
                <Image src="/rc-bio-photo.jpg" alt="R.C. Dopazo" width={1000} height={1333} />
                <Image
                  className="about-signature"
                  src="/rc-dopazo-signature.png"
                  alt="Firma de R.C. Dopazo"
                  width={688}
                  height={688}
                />
              </div>
            </div>
          </div>
        </section>

        {/* PHRASE TICKER */}
        <div className="phrase-ticker">
          <div className="ticker-track">
            {[0, 1].map((set) => (
              <div className="ticker-set" key={set}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <span className="ticker-item" key={i}>
                    {i % 2 === 0 ? (
                      <>
                        <b>{t.ticker.algunasB}</b> {t.ticker.algunas}
                      </>
                    ) : (
                      <>
                        <b>{t.ticker.otrasB}</b> {t.ticker.otras}
                      </>
                    )}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* EXCEDIENDO CARACTERES — oculta de Home a pedido explícito de una
            ronda anterior (sigue "en construcción" solo en el perfil
            laboral/portfolio). No se borra: se comenta para conservar el
            contenido fuente.
        <section className="section" id="notas">
          <span className="section-index">01</span>
          <div className="container">
            <p className="section-kicker">Excediendo caracteres</p>
            <h2>Escribir para transformar experiencia en conocimiento compartido.</h2>
            <div className="gradient-rule" />
            <p className="section-body">
              Notas que nacen cuando una idea no entra en un post. Reflexiones
              sobre trabajo, identidad, sistemas, tecnología y las
              configuraciones que elegimos construir.
            </p>

            <div className="note-card reveal">
              <span className="dot-deco gold" style={{ top: 20, right: 64 }} />
              <span className="dot-deco fuchsia" style={{ top: 68, right: 26 }} />
              <span className="note-badge">Open to work</span>
              <p className="note-kicker">
                Reconfiguración en curso · Primera nota · Trabajo e identidad
              </p>
              <h3>Estrenando frame</h3>
              <p>
                Una reflexión sobre vulnerabilidad, trayectoria profesional y
                el acto de hacer visible una nueva configuración.
              </p>
              <a
                href="https://portfolio.rociodopazo.com/excediendo-caracteres/open-to-work"
                target="_blank"
                rel="noreferrer"
              >
                Leer la nota <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
        */}



        {/* CONTACTO — canales centralizados en lib/contact.ts. Página
            personal, contacto propio: no se comparte con MPA Flow ni con
            el portfolio laboral. */}
        <section className="section" id="contacto">
          <div className="container">
            <p className="section-kicker">{t.contacto.kicker}</p>
            <h2>{t.contacto.title}</h2>
            <div className="gradient-rule" />
            <p className="contact-intro">{t.contacto.intro}</p>

            <div className="contact-layout">
              <ContactForm copy={t.contacto.form} />
              <div className="contact-cards">
                {contactChannels.map((channel) =>
                  channel.href ? (
                    <a className="contact-card reveal" href={channel.href} key={channel.id}>
                      <span>{channel.label === "Email" ? t.contacto.email : channel.label}</span>
                      <strong>{channel.value}</strong>
                    </a>
                  ) : (
                    <div className="contact-card reveal" style={{ opacity: 0.6 }} key={channel.id}>
                      <span>{channel.label === "Redes" ? t.contacto.redes : channel.label}</span>
                      <strong>{channel.value === "Próximamente" ? t.contacto.proximamente : channel.value}</strong>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
