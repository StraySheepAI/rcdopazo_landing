"use client";

import Link from "next/link";
import Image from "next/image";
import { Cosmos } from "../../components/Cosmos";
import { SiteHeader } from "../../components/SiteHeader";
import { SiteFooter } from "../../components/SiteFooter";
import { useLanguage } from "../../lib/i18n/LanguageContext";

export default function QueEsMpaPage() {
  const { t, locale } = useLanguage();
  const territories = [
    { href: "/mpa/universe", label: t.nav.mpaUniverse, symbol: "/mpa-universe-umbral.svg" },
    { href: "/mpa/portal", label: "Lude", symbol: "/lude-seal.png" },
    { href: "/stray-sheep", label: "Stray Sheep", symbol: "/stray-sheep-glasses.png" },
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
              <Link href="/mpa">{t.nav.mpa}</Link>
              <span className="sep">/</span>
              <span className="current">{t.nav.queEsMpa}</span>
            </nav>
            <div className="mpa-about-heading">
              <Image src="/mpa-simbolo-dorado.webp" alt="Símbolo MPA" width={320} height={320} priority />
              <h1>{t.nav.queEsMpa}</h1>
            </div>
          </div>
        </section>

        <section className="page-body">
          <div className="container">
            <blockquote className="mpa-manifesto-line">{t.mpa.mantra}</blockquote>
            <p>{t.mpa.queEsMpaBody1}</p>
            <p>{t.mpa.queEsMpaBody2}</p>
            <p>{t.mpa.queEsMpaBody3}</p>
            <nav className="mpa-symbol-gateway" aria-label={locale === "es" ? "Territorios MPA" : "MPA worlds"}>
              {territories.map((territory) => (
                <Link href={territory.href} key={territory.href} aria-label={territory.label}>
                  <Image src={territory.symbol} alt="" width={240} height={240} />
                  <span>{territory.label}</span>
                </Link>
              ))}
            </nav>
            <div className="mpa-related-out">
              <span>{t.mpa.relatedTitle}</span>
              <Link href="/mpa/publishing-house">{t.nav.mpaPublishingHouse} <b>→</b></Link>
              <Link href="/mpa/enciende-tu-voz">Enciende tu Voz <b>→</b></Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
