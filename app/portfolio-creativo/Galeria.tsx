"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { useLanguage } from "../lib/i18n/LanguageContext";
import styles from "./portfolio.module.css";

const publicity = [
  { file: "lamadrid-german-pradas-2026.png", es: ["Afiche promocional", "Invitar a un encuentro", "Pieza para comunicar una fecha de música en vivo en Espacio La Madrid. La jerarquía visual distingue al artista, el lugar y la información para asistir."], en: ["Event poster", "Invite people to an event", "A piece promoting a live music event at Espacio La Madrid. Its visual hierarchy distinguishes the artist, the venue, and the details people need to attend."] },
  { file: "lamadrid-historias-experiencia.png", es: ["Historieta", "Contar el encuentro", "Una historia visual que convierte el proceso de preparar la experiencia en parte de lo que el público puede descubrir."], en: ["Illustrated story", "Tell the story behind the event", "A visual story that makes creating the experience part of what the audience can discover."] },
  { file: "lamadrid-carrusel-1.png", es: ["Carrusel · 1", "Abrir la secuencia", "Primera pieza de una selección del carrusel. El desafío es sostener una misma identidad a lo largo de varias placas."], en: ["Carousel · 1", "Open the sequence", "The first piece in a selection from the carousel. The design challenge is to sustain one identity across multiple slides."] },
  { file: "lamadrid-carrusel-2.png", es: ["Carrusel · 2", "Sostener el hilo", "Segunda pieza de la secuencia: cambia el contenido sin romper su continuidad visual."], en: ["Carousel · 2", "Keep the thread", "The second piece in the sequence: the content changes without breaking visual continuity."] },
  { file: "lamadrid-carrusel-3.png", es: ["Carrusel · 3", "Cerrar la serie", "Última de las tres piezas del carrusel que se muestran acá."], en: ["Carousel · 3", "Close the series", "The last of the three carousel pieces shown here."] },
] as const;

type View = "all" | "diseno" | "indice";
const studioCase = [
  {
    id: "idea",
    image: "/portfolio-creativo/embole-book-cover.png",
    es: ["La idea", "Una sensación se vuelve relato", "¡Qué Embole! parte de una vida que parece funcionar, pero en la que algo ya no alcanza. Esa tensión abre la historia y orienta las decisiones de diseño.", "Tapa del libro ¡Qué Embole!"],
    en: ["The idea", "A feeling becomes a story", "¡Qué Embole! begins with a life that seems to work, yet something no longer fits. That tension opens the story and guides the design decisions.", "Cover of ¡Qué Embole!"],
  },
  {
    id: "libro",
    image: "/portfolio-creativo/embole-book-bolas.png",
    es: ["Abrir el libro", "La ilustración narra", "Los personajes, la composición y el ritmo de las páginas vuelven visible lo que el texto no dice solo. La identidad de la obra también está en cómo se la recorre.", "Doble página ilustrada de ¡Qué Embole!"],
    en: ["Open the book", "Illustration tells the story", "Characters, composition, and the rhythm of the pages make visible what the words alone don’t say. How you move through the book is part of its identity.", "Illustrated spread from ¡Qué Embole!"],
  },
  {
    id: "juego",
    image: "/portfolio-creativo/embole-app-jugar.png",
    es: ["Pasar al juego", "La historia se vuelve experiencia", "La miniapp no repite el libro: toma sus símbolos y los convierte en decisiones, recorridos y consignas. El lector pasa a participar.", "Una escena de juego de la miniapp de ¡Qué Embole!"],
    en: ["Move into play", "The story becomes an experience", "The mini app doesn’t repeat the book. It turns its symbols into decisions, paths, and prompts. The reader becomes a participant.", "A play screen from the ¡Qué Embole! mini app"],
  },
] as const;

const copy = {
  es: {
    eyebrow: "Vision Builder · Portfolio creativo",
    world: "Entrar al Espacio Creativo 3D", more: "Más", professional: "Portfolio profesional", voice: "Voz y expresión", voiceBody: "Enciende tu Voz: exploración de la voz, el canto y la expresión.", music: "Música", musicBody: "El universo sonoro de Rocío Dopazo y Magia para Atrevidos.",
    title: "Construyo nuevas formas de ver, narrar y jugar.",
    intro: "Soy R.C. Dopazo, escritora, ilustradora, diseñadora de experiencias y Vision Builder. Traduzco una intención en un sistema visual, narrativo o lúdico capaz de expresar lo que todavía no encontraba su forma.",
    pdf: "Descargar dossier breve",
    explore: "Explorar proyectos",
    visionKicker: "Vision Builder",
    visionTitle: "No llego con una estética prefabricada. Encuentro la forma que la visión necesita.",
    visionBody: "Observo el propósito, el público y la experiencia que una idea quiere producir. A partir de ahí construyo lenguajes: personajes, símbolos, ilustraciones, tableros, consignas, secuencias y mundos que vuelven la propuesta reconocible y jugable.",
    services: ["Dirección de arte e ilustración editorial", "Diseño visual de juegos de ingenio", "Personajes, símbolos y universos narrativos", "Conceptualización y rediseño de experiencias"],
    selected: "Trabajo seleccionado",
    selectedTitle: "Una idea puede convertirse en libro, juego, personaje o puerta.",
    emboleKicker: "Universo editorial · Libro + experiencia",
    emboleTitle: "¡Qué Embole!",
    emboleBody: "Una obra expandida desde la escritura hacia la ilustración, los personajes, las escenas, los objetos simbólicos y las experiencias interactivas. La identidad visual no acompaña el relato: también lo cuenta.",
    emboleAppKicker: "Expansión digital · Miniapp",
    emboleAppTitle: "El libro continúa después de cerrar la tapa.",
    emboleAppBody: "La miniapp transforma la lectura en recorrido: organiza umbrales, propone jugadas, registra la vigilia y conecta el universo editorial con experiencias interactivas.",
    tarotKicker: "Sistema simbólico · Ilustración + lectura",
    tarotTitle: "EVIGILA Tarot",
    tarotBody: "El Tarot de los Essentors: un universo visual y pedagógico donde cada imagen funciona como escena, personaje y dispositivo de observación. La guía integra ilustración, composición editorial y una lectura que enseña a mirar antes de interpretar.",
    productsKicker: "Objetos editoriales · EVIGILA",
    productsTitle: "El universo también se puede tocar.",
    productsBody: "La Box Tábula MPA es una caja-objeto de PVC: abre, guarda las cartas y permite cambiar los paneles de lectura según la tirada. Puede venir en acabado madera o negro, con una plancha de stickers MPA y Atrevia para personalizarla. Stickers MPA · Próximamente.",
    digitalKicker: "Diseño de sistemas digitales · Narrativa + interfaz",
    digitalTitle: "Universo Magia para Atrevidos.",
    digitalBody: "Diseñé un territorio digital donde la navegación también cuenta la historia: umbrales, portales, personajes, desafíos y dispositivos simbólicos construyen una experiencia inmersiva. Estas imágenes muestran su arquitectura, pero el Universo MPA no tiene un acceso directo: solo se llega jugando.",
    gamesKicker: "Diseño de experiencias · Ingenio + narrativa",
    gamesTitle: "Jugar también es una forma de mirar.",
    gamesBody: "Diseño mecánicas, consignas y recorridos visuales que convierten una idea abstracta en una experiencia clara, atractiva y participativa. Mi interés no es decorar el juego: es hacer que su lógica se vuelva visible y memorable.",
    writingKicker: "Escritura",
    writingQuote: "Todo parece estar en orden. Tenés rutina. Tenés estructura. Tenés una vida que funciona. Y, sin embargo, un día aparece la frase: ‘Uh… qué embole.’",
    writingBody: "Escribo para volver observable una configuración. El texto, la imagen y el juego son tres modos de abrir la misma pregunta.",
    contactKicker: "Colaboraciones editoriales",
    contactTitle: "¿Qué visión necesita encontrar una nueva forma?",
    contactBody: "Puedo integrarme a un universo existente, rediseñar su lenguaje visual o construir una experiencia desde cero junto al equipo editorial.",
    contact: "Conversar sobre un proyecto",
  },
  en: {
    eyebrow: "Vision Builder · Creative portfolio",
    world: "Enter the 3D Creative Space", more: "More", professional: "Professional portfolio", voice: "Voice and expression", voiceBody: "Enciende tu Voz: explore voice, singing and expression.", music: "Music", musicBody: "The sound of Rocío Dopazo and Magia para Atrevidos.",
    title: "I build new ways of seeing, narrating and playing.",
    intro: "I'm R.C. Dopazo, writer, illustrator, experience designer and Vision Builder. I translate an intention into a visual, narrative or playful system capable of expressing what had not yet found its form.",
    pdf: "Download short portfolio",
    explore: "Explore projects",
    visionKicker: "Vision Builder",
    visionTitle: "I do not arrive with a prefabricated aesthetic. I find the form each vision needs.",
    visionBody: "I observe the purpose, audience and experience an idea intends to create. From there I build languages: characters, symbols, illustrations, boards, prompts, sequences and worlds that make the proposal recognizable and playable.",
    services: ["Art direction and editorial illustration", "Visual design for puzzle games", "Characters, symbols and narrative universes", "Experience conceptualization and redesign"],
    selected: "Selected work",
    selectedTitle: "An idea can become a book, a game, a character or a doorway.",
    emboleKicker: "Editorial universe · Book + experience",
    emboleTitle: "¡Qué Embole!",
    emboleBody: "A work expanded from writing into illustration, characters, scenes, symbolic objects and interactive experiences. The visual identity does not merely accompany the story: it tells it too.",
    emboleAppKicker: "Digital expansion · Mini app",
    emboleAppTitle: "The book continues after the cover closes.",
    emboleAppBody: "The mini app turns reading into a journey: it organizes thresholds, proposes moves, records progress and connects the editorial universe with interactive experiences.",
    tarotKicker: "Symbolic system · Illustration + reading",
    tarotTitle: "EVIGILA Tarot",
    tarotBody: "The Tarot of the Essentors: a visual and pedagogical universe where each image works as a scene, a character and an observation device. The guide combines illustration, editorial composition and a reading that teaches us to look before interpreting.",
    productsKicker: "Editorial objects · EVIGILA",
    productsTitle: "The universe can also be held.",
    productsBody: "The Box Tábula MPA is a PVC object-box: it opens, stores the cards and lets you change the reading panels for each spread. It can come in wood-look or black, with an MPA and Atrevia sticker sheet for personalization. MPA stickers · Coming soon.",
    digitalKicker: "Digital systems design · Narrative + interface",
    digitalTitle: "The Magia para Atrevidos Universe.",
    digitalBody: "I designed a digital territory where navigation also tells the story: thresholds, portals, characters, challenges and symbolic devices build an immersive experience. These images reveal its architecture, but the MPA Universe has no direct entrance: it can only be reached through play.",
    gamesKicker: "Experience design · Puzzles + narrative",
    gamesTitle: "Playing is also a way of seeing.",
    gamesBody: "I design mechanics, prompts and visual journeys that transform an abstract idea into a clear, compelling and participatory experience. I am not interested in decorating a game, but in making its logic visible and memorable.",
    writingKicker: "Writing",
    writingQuote: "Everything seems to be in order. You have a routine. You have structure. You have a life that works. And yet, one day the phrase appears: ‘Ugh… how boring.’",
    writingBody: "I write to make a configuration observable. Text, image and play are three ways of opening the same question.",
    contactKicker: "Editorial collaborations",
    contactTitle: "What vision needs to find a new form?",
    contactBody: "I can enter an existing universe, redesign its visual language or build an experience from scratch together with an editorial team.",
    contact: "Discuss a project",
  },
};

export default function PortfolioCreativoGallery({ view }: { view: View }) {
  const { locale, setLocale } = useLanguage();
  const queryApplied = useRef(false);
  useEffect(() => {
    if (queryApplied.current) return;
    queryApplied.current = true;
    const choice = new URLSearchParams(window.location.search).get("lang");
    if (choice === "es" || choice === "en") setLocale(choice);
  }, [setLocale]);
  const t = copy[locale];
  const [caseStep, setCaseStep] = useState(0);
  const [desk, setDesk] = useState<"publicidad" | "web" | "tarot" | "editorial">("publicidad");
  const [webChoice, chooseWeb] = useState(0);
  const [tarotChoice, chooseTarot] = useState(0);
  const webCases = [
    { name: "RD Consulting", preview: "https://consulting.rociodopazo.com/", href: "https://consulting.rociodopazo.com/",
      es: ["Una web para orientar a organizaciones", "La estructura ayuda a distinguir qué tipo de transformación necesita una organización y por dónde empezar. La identidad y la navegación acompañan esa decisión."],
      en: ["A website that guides organizations", "The structure helps a team distinguish what kind of transformation it needs and where to begin. The visual identity and navigation support that decision."] },
    { name: "Enciende tu Voz", preview: "/mpa/enciende-tu-voz", href: "/mpa/enciende-tu-voz",
      es: ["Una web para entrar a una experiencia", "Acá el diseño presenta el entrenamiento, muestra cómo se practica y da acceso a sus recursos. El ritmo de la página acompaña el paso de conocer la propuesta a participar."],
      en: ["A website that opens into an experience", "Here the design introduces the training, shows how to practice, and provides access to its resources. The pace of the page supports the transition from discovery to participation."] },
  ] as const;
  const tarotCases = [
    { file: "/portfolio-creativo/tarot-product-deck.png", es: ["El mazo", "Ilustración, composición y símbolos construyen un lenguaje visual común. Cada carta tiene que poder reconocerse sin perder su relación con el conjunto."], en: ["The deck", "Illustration, composition, and symbols build a shared visual language. Each card needs to stand on its own without losing its relationship to the deck."] },
    { file: "/portfolio-creativo/codex-open-cutout.png", es: ["El Códex", "El diseño editorial lleva ese mismo lenguaje a una guía. La jerarquía y el ritmo de lectura acompañan la observación antes de interpretar."], en: ["The Codex", "The editorial design brings that visual language into a guide. Hierarchy and pacing support observation before interpretation."] },
  ] as const;
  const webCase = webCases[webChoice];
  const tarotCase = tarotCases[tarotChoice];
  const [adStep, setAdStep] = useState(0);
  const ad = publicity[adStep];
  const studioModes = [
    { id: "publicidad", es: "Publicidad · La Madrid", en: "Advertising · La Madrid" },
    { id: "web", es: "Diseño web", en: "Web design" },
    { id: "tarot", es: "Diseño de Tarot Evigila", en: "Tarot Evigila design" },
    { id: "editorial", es: "Editorial · ¡Qué Embole!", en: "Editorial design · ¡Qué Embole!" },
  ] as const;
  const viewUrl = (next: "diseno" | "indice", id: string) => "/portfolio-creativo?vista=" + next + "&lang=" + locale + "#" + id;
  const workStage = studioCase[caseStep];
  const galleryRef = useRef<HTMLElement>(null);
  const viewerRef = useRef<HTMLDialogElement>(null);
  const [frames, setFrames] = useState<{ src: string; alt: string }[]>([]);
  const [frame, setFrame] = useState(0);
  const openGallery = (id: string) => {
    const article = document.getElementById(id);
    const dialog = viewerRef.current;
    if (!article || !dialog || dialog.open) return;
    const images = Array.from(article.querySelectorAll<HTMLImageElement>("img")).flatMap((item) => {
      const served = new URL(item.getAttribute("src") || item.currentSrc || "", window.location.origin);
      const raw = served.pathname === "/_next/image" ? served.searchParams.get("url") : served.pathname;
      return raw?.startsWith("/portfolio-creativo/") ? [{ src: raw, alt: item.alt }] : [];
    });
    if (!images.length) return;
    setFrames(images);
    setFrame(0);
    dialog.showModal();
  };
  const moveFrame = (step: number) => setFrame((index) => frames.length ? (index + step + frames.length) % frames.length : 0);
  const caption = locale === "es" ? "Ver imágenes en detalle" : "See images in detail";
  const chapters = [
    ["libro-y-miniapp", locale === "es" ? "Literatura" : "Literature"],
    ["evigila-tarot", "EVIGILA Tarot"],
    ["territorios-digitales", locale === "es" ? "Mundos digitales" : "Digital worlds"],
    ["juegos", locale === "es" ? "Juegos" : "Games"],
    ["voz-y-musica", locale === "es" ? "Voz y música" : "Voice and music"],
  ];

  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-creative-arrived", "");
        observer.unobserve(entry.target);
      }
    }, { threshold: .16 });
    gallery.querySelectorAll("[data-creative-project]").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [view]);

  const followHeroLight = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    element.style.setProperty("--vision-x", (28 + x * 44) + "%");
    element.style.setProperty("--vision-y", (26 + y * 46) + "%");
    element.style.setProperty("--vision-rx", ((.5 - y) * 9) + "deg");
    element.style.setProperty("--vision-ry", ((x - .5) * 11) + "deg");
  };

  const resetHeroLight = (event: PointerEvent<HTMLElement>) => {
    ["--vision-x", "--vision-y", "--vision-rx", "--vision-ry"].forEach((key) => event.currentTarget.style.removeProperty(key));
  };

  return (
    <>
      <SiteHeader />
      <main className={styles.page} ref={galleryRef}>
        {view === "all" && <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>{t.eyebrow}</p>
            <h1>{t.title}</h1>
            <p className={styles.lead}>{t.intro}</p>
            <div className={styles.actions}>
              <a className={styles.primary} href={viewUrl("diseno","mesa-de-diseno")}>{locale === "es" ? "Ver la mesa de diseño" : "See the design table"} ↓</a>
              <a className={styles.secondary} href={viewUrl("indice","proyectos")}>{locale === "es" ? "Ver todas las obras" : "See all works"} →</a>
              <a className={styles.secondary} href={`https://portfolio.rociodopazo.com/creativo?lang=${locale}`}>{locale === "es" ? "Volver al escritorio 3D" : "Back to the 3D desk"} ↗</a>
            </div>
            <details className={styles.more}>
              <summary>{t.more}</summary>
              <a href="/portfolio-creativo/rocio-dopazo-portfolio-creativo.pdf" download>{t.pdf} ↓</a>
            </details>
          </div>
          <figure className={styles.heroVisionImage} onPointerMove={followHeroLight} onPointerLeave={resetHeroLight}>
            <Image src="/portfolio-creativo/portfolio-creativo-hero.png" alt="Mujer escribiendo frente a un libro abierto del que emergen las cartas, caminos, símbolos y portales del universo creativo MPA" width={690} height={962} priority sizes="(max-width: 900px) 92vw, 44vw" />
          </figure>
        </section>}

        {view !== "indice" && <section className={styles.studioTable} id="mesa-de-diseno" aria-labelledby="studio-table-title">
          <header className={styles.mesaHeader}>
            <p className={styles.kicker}>{locale === "es" ? "Vision Builder · Portfolio creativo" : "Vision Builder · Creative portfolio"}</p>
            {view === "diseno"
              ? <h1 id="studio-table-title">{locale === "es" ? "Mesa de diseño y comunicación" : "Design and communication table"}</h1>
              : <h2 id="studio-table-title">{locale === "es" ? "Mesa de diseño y comunicación" : "Design and communication table"}</h2>}
            <p>{locale === "es" ? "Un afiche, un sitio, un mazo o un libro: cada pieza resuelve una manera distinta de hacer llegar una idea." : "A poster, a website, a deck, or a book: each piece finds a different way to get an idea across."}</p>
            <div className={styles.studioTabs} role="group" aria-label={locale === "es" ? "Tipos de trabajo" : "Types of work"}>
              {studioModes.map((item) => <button key={item.id} type="button" aria-pressed={desk === item.id} onClick={() => setDesk(item.id)}>{item[locale]}</button>)}
            </div>
          </header>
          <div className={styles.studioCopy}>
            {desk === "publicidad" ? <>
              <p className={styles.kicker}>{locale === "es" ? "Espacio La Madrid · Diseño de comunicación" : "Espacio La Madrid · Communication design"}</p>
              <div className={styles.studioStory} aria-live="polite">
                <h2>{ad[locale][1]}</h2>
                <p>{ad[locale][2]}</p>
              </div>
              <div className={styles.studioTabs} role="group" aria-label={locale === "es" ? "Piezas de la campaña" : "Campaign pieces"}>
                {publicity.map((item,index) => <button key={item.file} type="button" aria-pressed={adStep === index} onClick={() => setAdStep(index)}>{item[locale][0]}</button>)}
              </div>
            </> : desk === "web" ? <>
              <p className={styles.kicker}>{locale === "es" ? "Diseño de páginas web" : "Website design"}</p>
              <div className={styles.studioTabs} role="group" aria-label={locale === "es" ? "Proyectos web" : "Web projects"}>
                {webCases.map((item,index) => <button key={item.name} type="button" aria-pressed={webChoice === index} onClick={() => chooseWeb(index)}>{item.name}</button>)}
              </div>
              <div className={styles.studioStory} aria-live="polite">
                <h2>{webCase[locale][0]}</h2><p>{webCase[locale][1]}</p>
              </div>
              <a className={styles.studioLink} href={webCase.href} target="_blank" rel="noreferrer">{locale === "es" ? "Abrir la página completa" : "Open the full website"} ↗</a>
            </> : desk === "tarot" ? <>
              <p className={styles.kicker}>{locale === "es" ? "Tarot Evigila · Diseño visual y editorial" : "Tarot Evigila · Visual and editorial design"}</p>
              <div className={styles.studioTabs} role="group" aria-label={locale === "es" ? "Piezas de diseño del Tarot" : "Tarot design pieces"}>
                {tarotCases.map((item,index) => <button key={item.file} type="button" aria-pressed={tarotChoice === index} onClick={() => chooseTarot(index)}>{item[locale][0]}</button>)}
              </div>
              <div className={styles.studioStory} aria-live="polite">
                <h2>{tarotCase[locale][0]}</h2><p>{tarotCase[locale][1]}</p>
              </div>
              <a className={styles.studioLink} href={viewUrl("indice","evigila-tarot")}>{locale === "es" ? "Ver el caso completo" : "See the full case"} →</a>
            </> : <>
              <p className={styles.kicker}>{locale === "es" ? "¡Qué Embole! · Dirección de arte editorial" : "¡Qué Embole! · Editorial art direction"}</p>
              <div className={styles.studioTabs} role="group" aria-label={locale === "es" ? "Etapas del caso" : "Case stages"}>
                {studioCase.map((stage, index) => <button key={stage.id} type="button" aria-pressed={caseStep === index} aria-controls="studio-case-copy" onClick={() => setCaseStep(index)}>{index + 1}. {stage[locale][0]}</button>)}
              </div>
              <div id="studio-case-copy" className={styles.studioStory} aria-live="polite">
                <h2>{workStage[locale][1]}</h2><p>{workStage[locale][2]}</p>
              </div>
              <a className={styles.studioLink} href={viewUrl("indice","libro-y-miniapp")}>{locale === "es" ? "Ver la obra completa" : "See the full work"} →</a>
            </>}
          </div>
          <div className={styles.studioDisplay}>
            <span className={styles.studioOrbit} aria-hidden="true"/>
            {desk === "publicidad" ? <figure key={ad.file} className={styles.studioPiece}>
              <Image src={`https://portfolio.rociodopazo.com/archive/${ad.file}`} alt={ad[locale][0] + " · Espacio La Madrid"} width={960} height={1120} unoptimized />
              <figcaption>{ad[locale][0]} · Espacio La Madrid</figcaption>
            </figure> : desk === "web" ? <figure key={webCase.name} className={`${styles.studioPiece} ${styles.websitePreview}`}>
              <div className={styles.websiteBar}><span aria-hidden="true">•••</span><strong>{webCase.name}</strong></div>
              <iframe src={webCase.preview} title={(locale === "es" ? "Vista previa del sitio: " : "Website preview: ") + webCase.name} loading="lazy" sandbox="allow-same-origin" referrerPolicy="strict-origin-when-cross-origin" />
              <figcaption><a href={webCase.href} target="_blank" rel="noreferrer">{locale === "es" ? "Ver la página completa" : "Open the full website"} ↗</a></figcaption>
            </figure> : desk === "tarot" ? <figure key={tarotCase.file} className={styles.studioPiece}>
              <Image src={tarotCase.file} alt={tarotCase[locale][0] + " · Tarot Evigila"} width={1200} height={1200} sizes="(max-width: 820px) 88vw, 39vw"/>
              <figcaption>{tarotCase[locale][0]} · Tarot Evigila</figcaption>
            </figure> : <figure key={workStage.id} className={styles.studioPiece}>
              <Image src={workStage.image} alt={workStage[locale][3]} width={1000} height={1000} sizes="(max-width: 820px) 88vw, 39vw"/>
              <figcaption>{workStage[locale][3]}</figcaption>
            </figure>}
          </div>
          <nav className={styles.mesaDoors} aria-label={locale === "es" ? "Otros recorridos del portfolio" : "Other ways to explore the portfolio"}>
            <a className={styles.studioLink} href={viewUrl("indice","proyectos")}>{locale === "es" ? "Ir al índice general de obras" : "Open the full work index"} →</a>
            <a className={styles.studioLink} href={`https://portfolio.rociodopazo.com/creativo?lang=${locale}`}>{locale === "es" ? "Volver al escritorio 3D" : "Back to the 3D desk"} ↗</a>
          </nav>
        </section>}

        {view !== "diseno" && <><section className={styles.projects} id="proyectos">
          <header>
            <p className={styles.kicker}>{t.selected}</p>
            <h2>{view === "indice" ? (locale === "es" ? "Índice de obras" : "Work index") : t.selectedTitle}</h2>
            <nav className={styles.chapterNav} aria-label={locale === "es" ? "Ir a una obra" : "Jump to a work"}>
              <a href={viewUrl("diseno","mesa-de-diseno")}>{locale === "es" ? "Diseño y comunicación" : "Design and communication"} →</a>
              {chapters.map(([id, name]) => <a href={"#" + id} key={id}>{name} <span aria-hidden="true">↓</span></a>)}
            </nav>
            <Link className={styles.allWorks} href="/obras?filtro=todas">{locale === "es" ? "Abrir el archivo completo" : "Open the complete archive"} →</Link>
          </header>

          <article id="libro-y-miniapp" className={`${styles.project} ${styles.embole}`} data-creative-project>
            <div className={styles.projectText}><p className={styles.kicker}>{t.emboleKicker}</p><h3>{t.emboleTitle}</h3><p>{t.emboleBody}</p><Link href="/mpa/publishing-house/stray-sheep-collection">{locale === "es" ? "Abrir universo" : "Open the universe"} →</Link><button type="button" className={styles.artButton} onClick={() => openGallery("libro-y-miniapp")}>{caption} ↗</button></div>
            <div className={`${styles.emboleGallery} ${styles.depthGallery}`} onPointerMove={followHeroLight} onPointerLeave={resetHeroLight}>
              <Image className={styles.book} src="/portfolio-creativo/embole-book-cover.png" alt="Ejemplar físico de ¡Qué Embole!" width={1086} height={1448} sizes="28vw" />
              <Image src="/portfolio-creativo/embole-book-bolas.png" alt="Doble página física de ¡Qué Embole! con personajes Bolas" width={1086} height={1448} sizes="28vw" />
              <Image src="/portfolio-creativo/embole-book-nigredo.png" alt="Doble página física del capítulo Nigredo" width={1086} height={1448} sizes="28vw" />
              <Image src="/portfolio-creativo/embole-book-lab.png" alt="Doble página física del Stray Mini Lab" width={1086} height={1448} sizes="28vw" />
            </div>
            <div className={styles.emboleAppFeature}>
              <div className={styles.emboleAppScreens}>
                <Image src="/portfolio-creativo/embole-miniapp.png" alt="Inicio de la miniapp interactiva de ¡Qué Embole!" width={1320} height={1522} sizes="34vw" />
                <Image src="/portfolio-creativo/embole-app-recorrido.png" alt="Recorrido del libro dentro de la miniapp de ¡Qué Embole!" width={1342} height={1528} sizes="28vw" />
                <Image src="/portfolio-creativo/embole-app-jugar.png" alt="Ruleta y juego interactivo de la miniapp de ¡Qué Embole!" width={1564} height={1564} sizes="28vw" />
              </div>
              <div>
                <p className={styles.kicker}>{t.emboleAppKicker}</p>
                <h4>{t.emboleAppTitle}</h4>
                <p>{t.emboleAppBody}</p>
              </div>
            </div>
          </article>

          <article id="evigila-tarot" className={`${styles.project} ${styles.tarot}`} data-creative-project>
            <div className={`${styles.tarotGallery} ${styles.depthGallery}`} onPointerMove={followHeroLight} onPointerLeave={resetHeroLight}>
              <Image className={styles.tarotProductDeck} src="/portfolio-creativo/tarot-product-deck.png" alt="Producto físico del Tarot MPA: composición del mazo Infants" width={1152} height={1441} sizes="36vw" />
              <Image className={styles.tarotProductHarmonia} src="/portfolio-creativo/tarot-product-harmonia.png" alt="Producto físico del Tarot MPA: carta Harmonia Pactum" width={1152} height={1402} sizes="30vw" />
              <Image className={styles.tarotBack} src="/portfolio-creativo/tarot-back.png" alt="Contracara del sistema de cartas MPA" width={1004} height={1476} sizes="16vw" />
              <Image className={styles.tarotCreatix} src="/portfolio-creativo/tarot-creatix.png" alt="Carta Creatrix Imperatum del set Infants" width={1004} height={1476} sizes="16vw" />
              <Image className={styles.tarotBox} src="/portfolio-creativo/products/evigila-box-enhanced-cutout.png" alt="Caja cerrada del Tarot EVIGILA" width={1024} height={1536} sizes="18vw" />
              <Image className={styles.tarotDorso} src="/portfolio-creativo/products/evigila-dorso.png" alt="Dorso del sistema EVIGILA Tarot" width={1024} height={1536} sizes="14vw" />
              <Image className={styles.tarotCodex} src="/portfolio-creativo/codex-open-cutout.png" alt="Códex EVIGILA abierto como publicación impresa" width={1536} height={1024} sizes="46vw" />
            </div>
            <div className={styles.projectText}><p className={styles.kicker}>{t.tarotKicker}</p><h3>{t.tarotTitle}</h3><p>{t.tarotBody}</p><button type="button" className={styles.artButton} onClick={() => openGallery("evigila-tarot")}>{caption} ↗</button></div>
          </article>

          <article className={`${styles.project} ${styles.products}`} data-creative-project>
            <div className={styles.productGallery}>
              <Image src="/portfolio-creativo/products/evigila-universo-completo.png" alt="Universo EVIGILA con Box Tábula, caja cerrada, cartas del tarot y dorso integrado" width={1536} height={1024} sizes="(max-width: 900px) 92vw, 44vw" />
            </div>
            <div className={styles.projectText}><p className={styles.kicker}>{t.productsKicker}</p><h3>{t.productsTitle}</h3><p>{t.productsBody}</p></div>
          </article>

          <article id="territorios-digitales" className={`${styles.project} ${styles.digital}`} data-creative-project>
            <div className={styles.projectText}>
              <p className={styles.kicker}>{t.digitalKicker}</p>
              <h3>{t.digitalTitle}</h3>
              <p>{t.digitalBody}</p>
              <button type="button" className={styles.artButton} onClick={() => openGallery("territorios-digitales")}>{caption} ↗</button>
            </div>
            <div className={`${styles.digitalGallery} ${styles.depthGallery}`} onPointerMove={followHeroLight} onPointerLeave={resetHeroLight}>
              <Image className={styles.digitalUniverse} src="/portfolio-creativo/embole-digital-universo.png" alt="Vista del Universo Magia para Atrevidos" width={2048} height={1002} sizes="62vw" />
              <Image className={styles.digitalPortals} src="/portfolio-creativo/embole-digital-portales.png" alt="Sistema de portales y experiencias del Universo MPA" width={2048} height={986} sizes="48vw" />
              <Image className={styles.digitalMirror} src="/portfolio-creativo/embole-digital-espejo.png" alt="Experiencia narrativa del Espejo en el Universo MPA" width={1528} height={1446} sizes="28vw" />
            </div>
          </article>

          <article id="juegos" className={`${styles.project} ${styles.games}`} data-creative-project>
            <div className={styles.projectText}><p className={styles.kicker}>{t.gamesKicker}</p><h3>{t.gamesTitle}</h3><p>{t.gamesBody}</p><button type="button" className={styles.artButton} onClick={() => openGallery("juegos")}>{caption} ↗</button><Link href="/dima">Explorar DIMA →</Link></div>
            <div className={`${styles.gameGallery} ${styles.depthGallery}`} onPointerMove={followHeroLight} onPointerLeave={resetHeroLight}>
              <Image src="/stray-laboratorio.png" alt="Experiencia lúdica del universo Stray Sheep" width={715} height={944} sizes="30vw" />
              <Image src="/dima-machine-cutout-v1.png" alt="DIMA, dispositivo interactivo de palabras" width={1024} height={1536} sizes="30vw" />
              <Image className={styles.gamesTarot} src="/portfolio-creativo/products/evigila-universo-completo.png" alt="Universo de juego del Tarot EVIGILA" width={1536} height={1024} sizes="40vw" />
            </div>
          </article>
        </section>

        <section id="voz-y-musica" className={styles.creativeMedia} data-creative-project aria-label={locale === "es" ? "Voz y música" : "Voice and music"}>
          <div><h2>{t.voice}</h2><p>{t.voiceBody}</p><Link href="/mpa/enciende-tu-voz">Enciende tu Voz →</Link></div>
          <div><h2>{t.music}</h2><p>{t.musicBody}</p><Link href="/obras?filtro=musica">{locale === "es" ? "Explorar música" : "Explore music"} →</Link></div>
        </section>

        <section className={styles.vision}>
          <div>
            <p className={styles.kicker}>{t.visionKicker}</p>
            <h2>{t.visionTitle}</h2>
            <p>{t.visionBody}</p>
          </div>
          <ol>{t.services.map((service, index) => <li key={service}><span>{String(index + 1).padStart(2, "0")}</span>{service}</li>)}</ol>
        </section>

        <section className={styles.writing}>
          <p className={styles.kicker}>{t.writingKicker}</p>
          <blockquote>{t.writingQuote}</blockquote>
          <p>{t.writingBody}</p>
        </section>

        <section className={styles.contact}>
          <p className={styles.kicker}>{t.contactKicker}</p>
          <h2>{t.contactTitle}</h2>
          <p>{t.contactBody}</p>
          <Link href="/#contacto">{t.contact} →</Link>
        </section>
        </>}
        <dialog ref={viewerRef} className={styles.artViewer} aria-label={locale === "es" ? "Galería de detalle" : "Image detail gallery"} onKeyDown={(event) => {
          if (event.key === "ArrowLeft") { event.preventDefault(); moveFrame(-1); }
          if (event.key === "ArrowRight") { event.preventDefault(); moveFrame(1); }
        }}>
          <div className={styles.artViewerBar}>
            <p aria-live="polite">{frames.length ? frame + 1 + " / " + frames.length : ""}</p>
            <button type="button" onClick={() => viewerRef.current?.close()}>{locale === "es" ? "Cerrar" : "Close"} ×</button>
          </div>
          {frames[frame] && <figure>
            <Image src={frames[frame].src} alt={frames[frame].alt} width={1600} height={1600} sizes="90vw" unoptimized />
            <figcaption>{frames[frame].alt}</figcaption>
          </figure>}
          {frames.length > 1 && <div className={styles.artViewerNav}>
            <button type="button" onClick={() => moveFrame(-1)}>← {locale === "es" ? "Anterior" : "Previous"}</button>
            <button type="button" onClick={() => moveFrame(1)}>{locale === "es" ? "Siguiente" : "Next"} →</button>
          </div>}
        </dialog>
      </main>
      <SiteFooter />
    </>
  );
}
