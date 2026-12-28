"use client";

import Link from "next/link";
import Image from "next/image";
import { Cosmos } from "../components/Cosmos";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { useLanguage } from "../lib/i18n/LanguageContext";

export default function MpaPage() {
  const { t, locale } = useLanguage();

  const BRANDS = [
    { href: "/mpa/que-es-mpa", label: t.nav.queEsMpa, symbol: "/mpa-simbolo-dorado.webp" },
    { href: "/mpa/universe", label: t.nav.mpaUniverse, symbol: "/mpa-universe-umbral.svg" },
    { href: "/stray-sheep", label: "Stray Sheep", symbol: "/stray-sheep-glasses.png" },
    { href: "/mpa/publishing-house", label: t.nav.mpaPublishingHouse, symbol: "/mpa-publishing-house-logo.png" },
  ];

  return (
    <>
      <Cosmos />
      <SiteHeader />

      <main className="rd-editorial-page">
        <section className="page-hero">
          <div className="container">
            <nav className="breadcrumb">
              <Link href="/">{t.nav.inicio}</Link>
              <span className="sep">/</span>
              <span className="current">{t.nav.mpa}</span>
            </nav>
            <h1>{t.mpa.titleIndex}</h1>
          </div>
        </section>

        <section className="page-body">
          <div className="container">
            <p className="mpa-index-mantra">{t.mpa.mantra}</p>
            <p>{t.mpa.introIndex}</p>
            <Link className="home-section-link" href="/mpa/que-es-mpa">{t.mpa.introCta} <span aria-hidden="true">→</span></Link>

            <p className="mpa-capabilities-label">{t.mpa.brandsTitle}</p>
            <div className="pillar-links mpa-brand-grid">
              {BRANDS.map((child, i) => (
                <Link className="pillar-link-card" href={child.href} key={child.href}>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <Image className="pillar-link-symbol" src={child.symbol} alt="" width={240} height={240} sizes="(max-width: 700px) 100px, 130px" unoptimized={child.symbol.startsWith("https:")} />
                  <div className="pillar-link-copy"><h3>{child.label}</h3><small>{child.href === "/mpa/universe" ? (locale === "es" ? "Tengo una llave · acceso al universo" : "I have a key · universe access") : t.mpa.enterTerritory}</small></div>
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              ))}
            </div>

            <p id="experiencias" style={{scrollMarginTop:112}} className="mpa-capabilities-label">{locale === "es" ? "Juegos y experiencias de Magia para Atrevidos" : "Magia para Atrevidos games & experiences"}</p>
            <div className="pillar-links mpa-brand-grid">
              <a className="pillar-link-card" href="https://radar-agencia.rociodopazo.com/" target="_blank" rel="noopener noreferrer">
                <b aria-hidden="true">◉</b>
                <Image className="pillar-link-symbol" src="/radar-agencia-simbolo-preview.svg" alt="" width={240} height={240} sizes="(max-width: 700px) 100px, 130px" unoptimized />
                <div className="pillar-link-copy"><h3>Radar de Agencia</h3><small>{locale === "es" ? "Jugar · presencia y campo de intervención" : "Play · presence and sphere of action"}</small></div>
                <span className="arrow" aria-hidden="true">↗</span>
              </a>
              <Link className="pillar-link-card" href="/mpa/enciende-tu-voz">
                <b aria-hidden="true">✦</b>
                <Image className="pillar-link-symbol mpa-voice-cover" src="/etv/assets/etv-luz-interior.jpg" alt="" width={240} height={240} sizes="(max-width: 700px) 100px, 130px" />
                <div className="pillar-link-copy"><h3>Enciende tu Voz</h3><small>{locale === "es" ? "Entrenamiento vocal · ETV FLOW" : "Voice training · ETV FLOW"}</small></div>
                <span className="arrow" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
