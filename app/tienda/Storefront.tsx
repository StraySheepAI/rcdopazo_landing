"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type CSSProperties } from "react";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { useLanguage } from "../lib/i18n/LanguageContext";
import type { StorefrontLinks, StorefrontCatalog } from "./storefront-data";
import styles from "./storefront.module.css";
import { PlannerShelf } from "./PlannerShelf";

const bookPage = "https://queembolebook.magiaparaatrevidos.com/";
const printedBookCheckout = "https://www.mercadolibre.com.ar/que-embole-rc-dopazo/up/MLAU5280073228";

const copy = {
  es: {
    nav: "Explorar la tienda",
    eyebrow: "Creaciones y curaduría",
    lead: "Rocío Dopazo Store",
    intro: "Libros, cartas y cursos. Encontrá mis creaciones y una selección de productos que recomiendo.",
    explore: "Ver catálogo",
    jumpBook: "Conocé el e-book",
    bookPageLabel: "Ir a la página del libro",
    catalog: "Catálogo",
    featured: "Destacados",
    viewDetails: "Ver detalles",
    rotateBook: "Girar el libro",
    bookFormat: "Ebook",
    bookWorkFormat: "Experiencia interactiva",
    editionsLabel: "Elegí tu edición",
    editionsList: "Ebook · Libro impreso",
    viewEditions: "Ver ediciones",
    printedFormat: "Libro impreso",
    tarotFormat: "Mazo físico",
    ebookBadge: "Compra aún no habilitada",
    physicalBadge: "Venta online aún no habilitada",
    digital: "Digitales",
    physical: "Ediciones físicas",
    curated: "Recomendados",
    featureLabel: "01 / Obra propia · Ebook",
    featureDesc: "¿Qué pasa cuando la rutina que te da seguridad empieza a quedarte chica? Una experiencia narrativa, lúdica e interactiva del sistema Magia para Atrevidos para mirar de nuevo lo que hacés en automático.",
    courseTitle: "Cursos en mi Campus",
    courseDesc: "Los cursos que sumemos a la tienda se van a cursar en mi Campus. Todavía no hay inscripciones habilitadas desde acá.",
    featureStatus: "La compra digital todavía no está habilitada.",
    featureLink: "Comprar ebook en Hotmart",
    ebookIncludes: "PDF en español · 123 páginas · 8 experiencias interactivas · Bitácora de Transmutación incluida.",
    ebookDelivery: "Pago seguro por Hotmart. Recibís el acceso por email al confirmarse la compra.",
    bookLabel: "Portada de ¡Qué Embole!, de Rocío Dopazo",
    physicalLead: "Para leer en papel, barajar y volver a abrir.",
    physicalStatus: "El mazo Tarot EVIGILA todavía no tiene compra online habilitada.",
    physicalLink: "Ir a la tienda de físicos",
    printedCheckout: "Comprar en Mercado Libre",
    printedDelivery: "Compra protegida y envío gratis a través de Mercado Libre.",
    paperback: "Edición impresa",
    paperbackDetail: "Edición física de la experiencia, con acceso a su universo digital interactivo.",
    tarot: "Tarot EVIGILA",
    tarotDetail: "Un mazo ilustrado del universo Magia para Atrevidos.",
    curatedBrand: "Selección de Rocío",
    curatedLead: "Mi top 3 de libros recomendados",
    curatedDesc: "Acá vas a encontrar obras de otras personas, elegidas por lo que me hicieron ver, pensar o probar. Algunas van a venir con un video en el que te cuente por qué las recomiendo.",
    curatedSeller: "Ver edición",
    curatedVideo: "Ver por qué lo elegí",
    affiliateNote: "Enlace de afiliación: puedo recibir una comisión si comprás.",
    courseInfo: "Conocer el curso",
    curatedStatus: "Todavía no hay recomendaciones publicadas.",
    how: "Cómo funciona la tienda",
    howDigital: "Si comprás un digital en Hotmart, el acceso llega al correo que usaste al pagar.",
    howPhysical: "La edición física de ¡Qué Embole! se compra en Mercado Libre. Ahí podés consultar las opciones de pago y entrega.",
    howCurated: "Si una ficha lleva a otro vendedor, lo vas a ver antes de salir. Si el enlace es de afiliación y puedo cobrar una comisión, lo voy a indicar en esa ficha.",
  },
  en: {
    nav: "Browse the shop",
    eyebrow: "Creations and curation",
    lead: "Rocío Dopazo Store",
    intro: "Books, cards and courses. Find my own work and a selection of products I recommend.",
    explore: "Browse the catalog",
    jumpBook: "Explore the ebook",
    bookPageLabel: "Visit the book’s website",
    catalog: "Catalog",
    featured: "Highlights",
    viewDetails: "View details",
    rotateBook: "Rotate the book",
    bookFormat: "Ebook",
    bookWorkFormat: "Interactive experience",
    editionsLabel: "Choose your edition",
    editionsList: "Ebook · Print book",
    viewEditions: "View editions",
    printedFormat: "Print book",
    tarotFormat: "Physical deck",
    ebookBadge: "Checkout not open yet",
    physicalBadge: "Online orders not open yet",
    digital: "Digital",
    physical: "Physical editions",
    curated: "Recommendations",
    featureLabel: "01 / Original work · Ebook",
    featureDesc: "What happens when the routine that makes you feel safe starts to feel too small? A narrative, playful and interactive experience from the Magia para Atrevidos system that invites you to take a fresh look at the things you do on autopilot.",
    courseTitle: "Courses in my Campus",
    courseDesc: "Courses added to the shop will be taken in my Campus. Enrollment is not open here yet.",
    featureStatus: "The ebook is not available to buy here yet.",
    featureLink: "Buy the ebook on Hotmart",
    ebookIncludes: "Spanish-language PDF · 123 pages · 8 interactive experiences · Transmutation Journal included.",
    ebookDelivery: "Secure payment via Hotmart. Access arrives by email once payment is confirmed.",
    bookLabel: "Cover of ¡Qué Embole! by Rocío Dopazo",
    physicalLead: "To read on paper, shuffle and revisit.",
    physicalStatus: "Online orders for the EVIGILA Tarot deck are not open yet.",
    physicalLink: "Shop physical editions",
    printedCheckout: "Buy on Mercado Libre",
    printedDelivery: "Protected purchase and free shipping through Mercado Libre.",
    paperback: "Print edition",
    paperbackDetail: "The physical edition of the experience, with access to its interactive digital universe.",
    tarot: "EVIGILA Tarot",
    tarotDetail: "An illustrated deck from the Magia para Atrevidos universe.",
    curatedBrand: "Rocío’s selection",
    curatedLead: "My top 3 recommended books",
    curatedDesc: "Here I’ll share work by others that made me notice, think about or try something different. Some recommendations will come with a short video on why I picked them.",
    curatedSeller: "View edition",
    curatedVideo: "Watch why I chose it",
    affiliateNote: "Affiliate link: I may earn a commission if you buy.",
    courseInfo: "Explore the course",
    curatedStatus: "No recommendations have been published yet.",
    how: "How the shop works",
    howDigital: "If you buy a digital product through Hotmart, access is sent to the email address you used at checkout.",
    howPhysical: "The print edition of ¡Qué Embole! is sold through Mercado Libre, where you can check payment and delivery options.",
    howCurated: "I’ll tell you when a product takes you to another seller. If a link is an affiliate link and I may earn a commission, I’ll say so on the product page.",
  },
};

function checkoutLink(base: string | null, channel: string): string | null {
  if (!base) return null;
  const url = new URL(base);
  url.searchParams.set("sck", channel === "direct" ? "rd-store" : "rd-store-" + channel);
  return url.href;
}

function BookModel({ locale }: { locale: "es" | "en" }) {
  const [angle, setAngle] = useState(-24);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<{x: number; angle: number; moved: boolean} | null>(null);
  const suppressClick = useRef(false);
  const es = locale === "es";
  const turn = (delta: number) => setAngle(value => value + delta);
  const start = (e: PointerEvent<HTMLButtonElement>) => {
    if(e.button !== 0) return;
    suppressClick.current=false;
    gesture.current = { x:e.clientX, angle, moved:false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if(!gesture.current) return;
    const offset = e.clientX - gesture.current.x;
    if(Math.abs(offset)>5) { gesture.current.moved=true; setDragging(true); }
    if(gesture.current.moved) setAngle(gesture.current.angle + offset*1.65);
  };
  const stop = () => { if(gesture.current?.moved) suppressClick.current=true; gesture.current=null; setDragging(false); };
  return <div className={styles.bookViewer}>
    <button type="button" className={styles.bookScene} aria-label={es?"Girar el libro de ¡Qué Embole! 180 grados. Arrastrá o usá las flechas.":"Rotate the ¡Qué Embole! book 180 degrees. Drag or use the arrow keys."}
      data-dragging={dragging} style={{"--book-angle":`${angle}deg`} as CSSProperties}
      onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
      onClick={()=>{ if(suppressClick.current){suppressClick.current=false;return;}turn(180); }}
      onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();turn(e.key==="ArrowRight"?45:-45)}else if(e.key==="Home"){e.preventDefault();setAngle(-24)}}}>
      <span className={styles.heroBook} aria-hidden="true">
        <span className={styles.bookFace}><Image src="/book-cover.jpg" fill sizes="(max-width: 620px) 43vw, 220px" alt="" priority/></span>
        <span className={styles.bookBack}><Image src="/book-back-preview.webp" fill sizes="(max-width: 620px) 43vw, 220px" alt=""/></span>
        <span className={styles.bookSpine}><Image src="/book-spine-preview.webp" fill sizes="18px" alt=""/></span>
        <span className={styles.bookPages}/><span className={styles.bookTop}/><span className={styles.bookBottom}/>
      </span>
    </button>
    <div className={styles.bookControls}>
      <button type="button" onClick={()=>turn(-45)} aria-label={es?"Girar a la izquierda":"Rotate left"}>‹</button>
      <button type="button" onClick={()=>turn(180)} aria-label={es?"Girar 180 grados":"Rotate 180 degrees"}>↻ <span>{es?"Girar":"Rotate"}</span></button>
      <button type="button" onClick={()=>turn(45)} aria-label={es?"Girar a la derecha":"Rotate right"}>›</button>
    </div>
    <p className={styles.bookHint}>{es?"Arrastrá el libro para ver la portada, el lomo y la contratapa.":"Drag the book to see its cover, spine and back."}</p>
  </div>;
}

export default function Storefront({ links, catalog }: { links: StorefrontLinks; catalog: StorefrontCatalog }) {
  const { locale } = useLanguage();
  const t = copy[locale];
  const [bookEdition, setBookEdition] = useState<"ebook" | "print">("ebook");
  const [channel, setChannel] = useState("direct");
  useEffect(() => {
    const candidate = new URLSearchParams(window.location.search).get("utm_source")?.toLowerCase();
    if (candidate && ["instagram", "linkedin", "whatsapp", "email", "facebook", "youtube"].includes(candidate)) setChannel(candidate);
    const syncEdition = () => {
      const destination = window.location.hash;
      if (destination === "#fisicos" || destination === "#edicion-impresa") setBookEdition("print");
      if (destination === "#digitales") setBookEdition("ebook");
    };
    syncEdition();
    window.addEventListener("hashchange", syncEdition);
    return () => window.removeEventListener("hashchange", syncEdition);
  }, []);
  const ebookCheckout = checkoutLink(links.ebook, channel);

  return (
    <>
      <SiteHeader />
      <main className={styles.store} id="top" data-store-revision="5-local-preview">
        <section className={styles.hero} aria-labelledby="store-title">
          <div className={styles.wrap}>
            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <h1 id="store-title" className={styles.storeBrandLockup} aria-label={t.lead}>
                  <Image className={styles.storeBrand} src="/RD_Brillante_Web.webp" alt="" width={1600} height={1293} unoptimized priority />
                  <span>STORE</span>
                </h1>
                <p className={styles.eyebrow}><span aria-hidden="true" />{t.eyebrow}</p>
                <p className={styles.intro}>{t.intro}</p>
                <div className={styles.heroActions}>
                  <a className={styles.primary} href="#catalogo">{t.explore}<span aria-hidden="true">↓</span></a>
                  <a className={styles.textLink} href="#digitales" onClick={() => setBookEdition("ebook")}>{t.jumpBook}<span aria-hidden="true"> ↘</span></a>
                </div>
              </div>
              <div className={styles.heroInvitation}>
                <div aria-hidden="true" className={styles.heroOrbit}><span>✧</span><i /><i /></div>
                <p>{locale === "es" ? "Creaciones con las que vivir una experiencia. Lecturas que elegí compartir." : "Creations to experience. Readings I chose to share."}</p>
              </div>
            </div>
            <nav className={styles.index} aria-label={t.nav}>
              <a href="#digitales" onClick={() => setBookEdition("ebook")}><span aria-hidden="true">01</span><strong>{t.digital}</strong><span aria-hidden="true">↘</span></a>
              <a href="#fisicos" onClick={() => setBookEdition("print")}><span aria-hidden="true">02</span><strong>{t.physical}</strong><span aria-hidden="true">↘</span></a>
              <a href="#recomendados"><span aria-hidden="true">03</span><strong>{t.curated}</strong><span aria-hidden="true">↘</span></a>
            </nav>
          </div>
        </section>

        <div className={styles.wrap}>
          <div className={styles.catalogAnchor} id="catalogo">
            <p className={styles.eyebrow}><span aria-hidden="true"/>{locale === "es" ? "Mis creaciones" : "My creations"}</p>
          </div>
          <section className={styles.feature} id="digitales" aria-labelledby="feature-title">
            <span className={styles.editionAnchor} id="fisicos" aria-hidden="true" />
            <span className={styles.editionAnchor} id="edicion-impresa" aria-hidden="true" />
              <div className={`${styles.art} ${styles.featureCover}`}>
                <svg className={styles.orbits} viewBox="0 0 540 470" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="rd-store-orbit" x1="50" y1="15" x2="490" y2="460" gradientUnits="userSpaceOnUse">
                      <stop stopColor="var(--gold)" stopOpacity=".25"/><stop offset=".48" stopColor="var(--gold)"/><stop offset="1" stopColor="var(--fuchsia)" stopOpacity=".28"/>
                    </linearGradient>
                  </defs>
                  <ellipse cx="270" cy="235" rx="232" ry="114" transform="rotate(-34 270 235)" stroke="url(#rd-store-orbit)" />
                  <ellipse cx="270" cy="235" rx="247" ry="145" transform="rotate(30 270 235)" stroke="url(#rd-store-orbit)" strokeDasharray="2 7" />
                  <circle cx="412" cy="97" r="5" fill="var(--gold)"/><circle cx="113" cy="350" r="3" fill="var(--fuchsia)"/>
                  <path d="M444 262h26m-13-13v26M111 131h16m-8-8v16M379 368h20m-10-10v20" stroke="var(--gold)" strokeOpacity=".82" />
                </svg>
                <BookModel locale={locale}/>
              </div>
            <div className={styles.featureContent}>
              <p className={styles.eyebrow}><span aria-hidden="true"/>{locale === "es" ? "01 / Obra propia" : "01 / Original work"}</p>
              <h2 id="feature-title" lang="es">¡Qué Embole!</h2>
              <p className={styles.byline}>Vol. I · Magia para Atrevidos</p>
              <p className={styles.bodyCopy}>{t.featureDesc}</p>
              <div className={styles.editionPicker} role="group" aria-label={t.editionsLabel}>
                <p className={styles.byline}>{t.editionsLabel}</p>
                <div>
                  <button type="button" aria-pressed={bookEdition === "ebook"} onClick={() => setBookEdition("ebook")}>{t.bookFormat}</button>
                  <button type="button" aria-pressed={bookEdition === "print"} onClick={() => setBookEdition("print")}>{t.printedFormat}</button>
                </div>
              </div>
              <div className={styles.featureActions} aria-live="polite">
                {bookEdition === "ebook" ? <>
                  <p className={styles.bodyCopy}>{t.ebookIncludes}</p>
                  <p className={styles.editionPrice}>ARS $33.000</p>
                  {ebookCheckout
                    ? <><a href={ebookCheckout} className={styles.primary}>{t.featureLink}<span aria-hidden="true">↗</span></a><p className={styles.bodyCopy}>{t.ebookDelivery}</p></>
                    : <p className={styles.status}><span aria-hidden="true" />{t.featureStatus}</p>}
                </> : <>
                  <p className={styles.bodyCopy}>{t.paperbackDetail}</p>
                  <p className={styles.editionPrice}>ARS $49.900</p>
                  <a href={printedBookCheckout} className={styles.primary}>{t.printedCheckout}<span aria-hidden="true">↗</span></a>
                  <p className={styles.bodyCopy}>{t.printedDelivery}</p>
                </>}
                <a className={styles.secondary} href={bookPage}>{t.bookPageLabel}<span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </section>

          <PlannerShelf locale={locale} />

          <aside className={styles.course} aria-labelledby="campus-title">
            <span aria-hidden="true">✧</span>
            <div>
              <h3 id="campus-title">{t.courseTitle}</h3>
              {catalog.campus.length === 0 ? <><p>{t.courseDesc}</p><a className={styles.secondary} href="/mpa/transmuta/pulsus-fractum?entry=mpa">{locale === "es" ? "Conocer la Escuela" : "Explore the School"}<span aria-hidden="true">→</span></a></> : (
                <div className={styles.editorialGrid}>
                  {catalog.campus.map((course) => <article key={course.id} className={styles.editorialCard}>
                    <h4>{course.title[locale]}</h4>
                    <p>{course.summary[locale]}</p>
                    {course.informationUrl && <a className={styles.secondary} href={course.informationUrl}>{t.courseInfo}<span aria-hidden="true">↗</span></a>}
                  </article>)}
                </div>
              )}
            </div>
          </aside>

          <section className={styles.tarotShelf} id="tarot-evigila" aria-labelledby="tarot-title">
            <div className={styles.tarotArt}>
              <Image src="/portfolio-creativo/tarot-product-deck.png" fill sizes="(max-width: 620px) 58vw, 270px" alt={locale === "es" ? "Mazo Tarot EVIGILA" : "EVIGILA Tarot deck"} />
            </div>
            <div className={styles.tarotCopy}>
              <p className={styles.eyebrow}><span aria-hidden="true"/>02 / {locale === "es" ? "Obra propia · próxima disponibilidad" : "Original work · future availability"}</p>
              <h2 id="tarot-title">{t.tarot}</h2>
              <p className={styles.bodyCopy}>{t.tarotDetail}</p>
              <p className={styles.status}><span aria-hidden="true" />{t.physicalStatus}</p>
              {links.physicalStore && <a href={links.physicalStore} className={styles.secondary}>{t.physicalLink}<span aria-hidden="true">↗</span></a>}
              <a className={styles.secondary} href="https://evigilatarot.rociodopazo.com/tarot">{locale === "es" ? "Conocer el universo EVIGILA" : "Explore EVIGILA"}<span aria-hidden="true">↗</span></a>
            </div>
          </section>

          <section className={styles.curated} id="recomendados" aria-labelledby="curated-title">
            <div className={styles.curatedCopy}>
              <p className={styles.eyebrow}><span aria-hidden="true"/>03 / {t.curatedBrand}</p>
              <h2 id="curated-title">{t.curatedLead}</h2>
              <p className={styles.bodyCopy}>{t.curatedDesc}</p>
              {catalog.curated.length === 0 && <p className={styles.status}><span aria-hidden="true" />{t.curatedStatus}</p>}
            </div>
            <div className={styles.curatedArt} aria-hidden="true">
              <svg viewBox="0 0 320 300" fill="none">
                <circle cx="160" cy="150" r="102" stroke="currentColor" opacity=".4"/>
                <circle cx="160" cy="150" r="122" stroke="currentColor" strokeDasharray="1 6" opacity=".45"/>
                <path d="M160 89c-14 27-35 38-70 38 35 0 56 19 70 79 14-60 35-79 70-79-35 0-56-11-70-38Z" fill="currentColor" fillOpacity=".09" stroke="currentColor"/>
                <path d="M160 79v140m-77-92h154M112 91l96 112m0-112L112 203" stroke="currentColor" opacity=".33" />
                <circle cx="160" cy="127" r="8" fill="currentColor" opacity=".8" />
                <circle cx="248" cy="97" r="4" fill="#ee9cc7"/><path d="M70 186h22m-11-11v22" stroke="#e6af80"/>
              </svg>
            </div>
          </section>

          {catalog.curated.length > 0 && <div className={styles.picksGrid}>
            {catalog.curated.map((pick) => <article className={`${styles.editorialCard} ${styles.pickCard}`} key={pick.id}>
              {pick.coverUrl && <a className={styles.pickCover} href={pick.sellerUrl} rel={pick.affiliate ? "sponsored" : undefined} aria-label={t.curatedSeller+": "+pick.title}><img src={pick.coverUrl} alt={locale === "es" ? `Portada de ${pick.title}` : `Cover of ${pick.title}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" /></a>}
              <p className={styles.byline}>{pick.creator}</p>
              <h3>{pick.title}</h3>
              <p>{pick.reason[locale]}</p>
              <a href={pick.sellerUrl} rel={pick.affiliate ? "sponsored" : undefined} className={styles.secondary}>
                {t.curatedSeller}<span aria-hidden="true">↗</span>
              </a>
              {pick.videoUrl && <a href={pick.videoUrl} className={styles.secondary}>{t.curatedVideo}<span aria-hidden="true">↗</span></a>}
              {pick.affiliate && <p className={styles.disclosure}>{t.affiliateNote}</p>}
            </article>)}
          </div>}

          <details className={styles.faq}>
            <summary>{t.how}<span aria-hidden="true">+</span></summary>
            <ul><li>{t.howDigital}</li><li>{t.howPhysical}</li><li>{t.howCurated}</li></ul>
          </details>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
