"use client";

import Image from "next/image";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { useLanguage } from "../lib/i18n/LanguageContext";
import type { StorefrontLinks, StorefrontCatalog } from "./storefront-data";
import styles from "./storefront.module.css";

const copy = {
  es: {
    nav: "Explorar la tienda",
    eyebrow: "Tienda · Rocío Dopazo",
    lead: "Obras propias y hallazgos elegidos por mí.",
    intro: "Libros, objetos y experiencias que invitan a mirar distinto. Algunos los hice yo; otros los encontré y quiero contarte por qué los recomiendo.",
    explore: "Explorar la tienda",
    digital: "Digitales",
    physical: "Ediciones físicas",
    curated: "Recomendados",
    featureLabel: "01 / Obra propia · Ebook",
    featureDesc: "¿Qué pasa cuando la rutina que te da seguridad empieza a quedarte chica? Un libro para mirar de nuevo lo que hacés en automático.",
    courseTitle: "Cursos en mi Campus",
    courseDesc: "Los cursos que sumemos a la tienda se van a cursar en mi Campus. Todavía no hay inscripciones habilitadas desde acá.",
    featureStatus: "La compra digital todavía no está habilitada.",
    featureLink: "Comprar ebook en Hotmart",
    bookLabel: "Portada de ¡Qué Embole!, de Rocío Dopazo",
    physicalLead: "Para leer en papel, barajar y volver a abrir.",
    physicalStatus: "La venta online de ediciones físicas todavía no está habilitada.",
    physicalLink: "Ir a la tienda de físicos",
    paperback: "Edición impresa",
    paperbackDetail: "La edición en papel del libro.",
    tarot: "Tarot EVIGILA",
    tarotDetail: "Un mazo ilustrado del universo Magia para Atrevidos.",
    curatedBrand: "Selección de Rocío",
    curatedLead: "Por qué lo elegí",
    curatedDesc: "Acá vas a encontrar obras de otras personas, elegidas por lo que me hicieron ver, pensar o probar. Algunas van a venir con un video en el que te cuente por qué las recomiendo.",
    curatedSeller: "Ver en la tienda del vendedor",
    curatedVideo: "Ver por qué lo elegí",
    affiliateNote: "Enlace de afiliación: puedo recibir una comisión si comprás.",
    courseInfo: "Conocer el curso",
    curatedStatus: "Todavía no hay recomendaciones publicadas.",
    how: "Cómo funciona la tienda",
    howDigital: "Si comprás un digital en Hotmart, el acceso llega al correo que usaste al pagar.",
    howPhysical: "Cuando estén habilitados, los envíos y medios de pago de los físicos se consultan en Tiendanube.",
    howCurated: "Si una ficha lleva a otro vendedor, lo vas a ver antes de salir. Si el enlace es de afiliación y puedo cobrar una comisión, lo voy a indicar en esa ficha.",
  },
  en: {
    nav: "Browse the shop",
    eyebrow: "Shop · Rocío Dopazo",
    lead: "Works I’ve made and finds I’ve chosen.",
    intro: "Books, objects and experiences that invite a different way of looking. Some I made myself; others I discovered and want to tell you why I recommend them.",
    explore: "Explore the shop",
    digital: "Digital",
    physical: "Physical editions",
    curated: "Recommendations",
    featureLabel: "01 / Original work · Ebook",
    featureDesc: "What happens when the routine that makes you feel safe starts to feel too small? A book about taking a fresh look at the things you do on autopilot.",
    courseTitle: "Courses in my Campus",
    courseDesc: "Courses added to the shop will be taken in my Campus. Enrollment is not open here yet.",
    featureStatus: "The ebook is not available to buy here yet.",
    featureLink: "Buy the ebook on Hotmart",
    bookLabel: "Cover of ¡Qué Embole! by Rocío Dopazo",
    physicalLead: "To read on paper, shuffle and revisit.",
    physicalStatus: "Online sales for physical editions are not open yet.",
    physicalLink: "Shop physical editions",
    paperback: "Print edition",
    paperbackDetail: "The book in print.",
    tarot: "EVIGILA Tarot",
    tarotDetail: "An illustrated deck from the Magia para Atrevidos universe.",
    curatedBrand: "Rocío’s selection",
    curatedLead: "Why I chose it",
    curatedDesc: "Here I’ll share work by others that made me notice, think about or try something different. Some recommendations will come with a short video on why I picked them.",
    curatedSeller: "View on the seller’s site",
    curatedVideo: "Watch why I chose it",
    affiliateNote: "Affiliate link: I may earn a commission if you buy.",
    courseInfo: "Explore the course",
    curatedStatus: "No recommendations have been published yet.",
    how: "How the shop works",
    howDigital: "If you buy a digital product through Hotmart, access is sent to the email address you used at checkout.",
    howPhysical: "Once physical sales open, you’ll find shipping and payment options on Tiendanube.",
    howCurated: "I’ll tell you when a product takes you to another seller. If a link is an affiliate link and I may earn a commission, I’ll say so on the product page.",
  },
};

export default function Storefront({ links, catalog }: { links: StorefrontLinks; catalog: StorefrontCatalog }) {
  const { locale } = useLanguage();
  const t = copy[locale];

  return (
    <>
      <SiteHeader />
      <main className={styles.store} id="top">
        <section className={styles.hero} aria-labelledby="store-title">
          <div className={styles.wrap}>
            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <p className={styles.eyebrow}><span aria-hidden="true" />{t.eyebrow}</p>
                <h1 id="store-title">{t.lead}</h1>
                <p className={styles.intro}>{t.intro}</p>
                <a className={styles.primary} href="#digitales">{t.explore}<span aria-hidden="true">↓</span></a>
              </div>
              <div className={styles.art} aria-hidden="true">
                <svg className={styles.orbits} viewBox="0 0 540 470" fill="none">
                  <defs>
                    <linearGradient id="rd-store-orbit" x1="50" y1="15" x2="490" y2="460" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#8c6b4b" stopOpacity=".25"/><stop offset=".48" stopColor="#d7b18a"/><stop offset="1" stopColor="#b36c9b" stopOpacity=".28"/>
                    </linearGradient>
                  </defs>
                  <ellipse cx="270" cy="235" rx="232" ry="114" transform="rotate(-34 270 235)" stroke="url(#rd-store-orbit)" />
                  <ellipse cx="270" cy="235" rx="247" ry="145" transform="rotate(30 270 235)" stroke="url(#rd-store-orbit)" strokeDasharray="2 7" />
                  <circle cx="412" cy="97" r="5" fill="#d4b08c"/><circle cx="113" cy="350" r="3" fill="#e895c2"/>
                  <path d="M444 262h26m-13-13v26M111 131h16m-8-8v16M379 368h20m-10-10v20" stroke="#deb98d" strokeOpacity=".82" />
                </svg>
                <div className={styles.heroBook}>
                  <Image src="/book-cover.jpg" fill sizes="(max-width: 620px) 43vw, 215px" alt="" priority />
                </div>
                <span className={styles.plate}>R. D. <b>✦</b> 01</span>
              </div>
            </div>
            <nav className={styles.index} aria-label={t.nav}>
              <a href="#digitales"><span aria-hidden="true">01</span><strong>{t.digital}</strong><span aria-hidden="true">↘</span></a>
              <a href="#fisicos"><span aria-hidden="true">02</span><strong>{t.physical}</strong><span aria-hidden="true">↘</span></a>
              <a href="#recomendados"><span aria-hidden="true">03</span><strong>{t.curated}</strong><span aria-hidden="true">↘</span></a>
            </nav>
          </div>
        </section>

        <div className={styles.wrap}>
          <section className={styles.feature} id="digitales" aria-labelledby="feature-title">
            <div className={styles.bookImage}>
              <Image src="/book-cover.jpg" fill sizes="(max-width: 620px) 54vw, 235px" alt={t.bookLabel} />
            </div>
            <div className={styles.featureContent}>
              <p className={styles.eyebrow}><span aria-hidden="true"/>{t.featureLabel}</p>
              <h2 id="feature-title" lang="es">¡Qué Embole!</h2>
              <p className={styles.byline}>Vol. I · Magia para Atrevidos</p>
              <p className={styles.bodyCopy}>{t.featureDesc}</p>
              {links.ebook
                ? <a href={links.ebook} className={styles.primary}>{t.featureLink}<span aria-hidden="true">↗</span></a>
                : <p className={styles.status}><span aria-hidden="true" />{t.featureStatus}</p>}
            </div>
          </section>

          <aside className={styles.course} aria-labelledby="campus-title">
            <span aria-hidden="true">✧</span>
            <div>
              <h3 id="campus-title">{t.courseTitle}</h3>
              {catalog.campus.length === 0 ? <p>{t.courseDesc}</p> : (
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

          <section className={styles.physical} id="fisicos" aria-labelledby="physical-title">
            <p className={styles.eyebrow}><span aria-hidden="true"/>02 / {t.physical}</p>
            <h2 id="physical-title">{t.physical}</h2>
            <p className={styles.bodyCopy}>{t.physicalLead}</p>
            <div className={styles.physicalGrid}>
              <article className={styles.product}>
                <div className={styles.productImage}>
                  <Image src="/book-cover.jpg" fill sizes="136px" alt="" />
                </div>
                <div><p className={styles.byline}>{t.paperback}</p><h3 lang="es">¡Qué Embole!</h3><p>{t.paperbackDetail}</p></div>
              </article>
              <article className={styles.product}>
                <div className={styles.productImage}>
                  <Image src="/portfolio-creativo/tarot-product-deck.png" fill sizes="160px" alt="" />
                </div>
                <div><p className={styles.byline}>Magia para Atrevidos</p><h3>{t.tarot}</h3><p>{t.tarotDetail}</p></div>
              </article>
            </div>
            {links.physicalStore
              ? <a href={links.physicalStore} className={styles.secondary}>{t.physicalLink}<span aria-hidden="true">↗</span></a>
              : <p className={styles.status}><span aria-hidden="true" />{t.physicalStatus}</p>}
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

          {catalog.curated.length > 0 && <div className={styles.editorialGrid}>
            {catalog.curated.map((pick) => <article className={styles.editorialCard} key={pick.id}>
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
