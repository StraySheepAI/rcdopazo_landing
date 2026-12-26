"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { useLanguage } from "../lib/i18n/LanguageContext";
import { LanguageToggle } from "./LanguageToggle";

type NavItem = {
  href: string;
  label: string;
  kind?: "text";
  logo?: string;
  children?: NavItem[];
};

function StoreGlyph() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h14l1.2 12H3.8L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const { t, locale } = useLanguage();

  // Navegación principal: HOME | MPA | OBRAS | SOBRE R.C. | CONTACTO.
  // "Obras" es la entrada de menú de la sección general (portada del
  // catálogo transversal en /obras); "Obras destacadas" es la vidriera
  // editorial dentro de Home/Obras, no tiene entrada propia de menú.
  const NAV_LINKS: NavItem[] = [
    { href: "/", label: t.nav.inicio },
    {
      href: "/mpa/ego-sum",
      label: "EgoSUM",
      logo: "/egosum-simbolo-oro.webp",
      children: [
        { href: "/mpa/ego-sum", label: "EgoSUM" },
        { href: "/mpa/ego-sum#intervencion-1a1", label: locale === "es" ? "Redirección y reconfiguración 1:1" : "1:1 redirection and reconfiguration" },
        { href: "/mpa/transmuta/pulsus-fractum?entry=mpa", label: locale === "es" ? "Escuela de Metalkimia · Pulsus Fractum" : "School of Metalkimia · Pulsus Fractum" },
      ],
    },
    {
      href: "/mpa",
      label: "Magia para Atrevidos",
      logo: "/mpa-simbolo-dorado.webp",
      children: [
        { href: "/mpa/que-es-mpa", label: t.nav.queEsMpa },
        { href: "https://queembolebook.magiaparaatrevidos.com", label: "¡Qué Embole!" },
        { href: "/mpa/enciende-tu-voz", label: "Enciende tu Voz · ETV FLOW" },
        { href: "https://evigilatarot.rociodopazo.com/tarot", label: "Tarot Evigila" },
        { href: "/stray-sheep", label: "Stray Sheep", logo: "/stray-sheep-glasses.png" },
        { href: "/mpa/publishing-house", label: t.nav.mpaPublishingHouse },
      ],
    },
    {
      href: "https://consulting.rociodopazo.com/",
      label: "Consulting",
    },
    {
      href: "/obras",
      label: locale === "es" ? "Obras y creaciones" : "Works and creations",
      kind: "text",
      children: [
        { href: "/obras", label: locale === "es" ? "Ver obras" : "View works" },
        { href: `https://portfolio.rociodopazo.com/creativo?lang=${locale}`, label: locale === "es" ? "Portfolio creativo" : "Creative portfolio" },
      ],
    },
    { href: "/tienda", label: locale === "es" ? "Tienda" : "Shop" },
    { href: "/#sobre", label: t.nav.sobreRC },
    { href: "/#contacto", label: t.nav.contacto },
  ];

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const closeMobileMenu = () => {
    setMenuOpen(false);
    setMobileSection(null);
  };

  return (
    <header className="nav-shell">
      <div className="nav-inner">
        <Link className="brand" href="/" aria-label={`${t.nav.inicio} — R.C. Dopazo`}>
          <span style={{ display: "block", flexShrink: 0, overflow: "hidden", width: "clamp(42px, calc(20vw - 22px), 72px)", aspectRatio: "1600 / 1080" }}>
            <Image
              className="brand-mark"
              src="/RD_Brillante_Web.webp"
              alt=""
              width={1600}
              height={1293}
              unoptimized
              priority
            />
          </span>
          <span className="brand-name">R.C. Dopazo</span>
        </Link>

        <nav className="nav-links">
          {NAV_LINKS.filter((link) => link.href !== "/").map((link) => (
            <Fragment key={link.href}>
            {link.children ? (
              <div className="nav-item">
                {link.kind === "text" ? (
                  <button className="nav-text-trigger" type="button">{link.href === "/obras" ? (locale === "es" ? "Obras" : "Works") : link.label}</button>
                ) : (
                  <button className="nav-mpa-trigger" type="button" aria-label={link.label} title={link.label}>
                    <Image src={link.logo || "/mpa-simbolo-dorado.webp"} alt="" width={64} height={64} />
                  </button>
                )}
                <div className="nav-dropdown">
                  {link.children.map((child) => child.children ? (
                    <div className="nav-submenu" key={child.href}>
                      <a href={child.href}>{child.label}<span aria-hidden="true">›</span></a>
                      <div className="nav-submenu-panel">
                        {child.children.map((nested) => <a key={nested.href} href={nested.href}>{nested.label}{nested.href.startsWith("http") ? " ↗" : ""}</a>)}
                      </div>
                    </div>
                  ) : (
                    <a key={child.href} href={child.href}>{child.logo && <Image className="nav-territory-mark" src={child.logo} alt="" width={48} height={20} />}{child.label}{child.href.startsWith("http") ? " ↗" : ""}</a>
                  ))}
                </div>
              </div>
            ) : (
              <Link className={link.href === "/tienda" ? "nav-store-entry" : link.logo ? "nav-direct-branded" : undefined} href={link.href}>
                {link.href === "/tienda" ? <><StoreGlyph /><span>{link.label}</span></> : link.href === "https://consulting.rociodopazo.com/" ? (
                  <span>Consulting</span>
                ) : <>{link.logo && <span className="nav-direct-frame"><Image className="nav-direct-mark" src={link.logo} alt="" width={54} height={54} unoptimized /></span>}{link.label}</>}
              </Link>
            )}
            </Fragment>
          ))}
          <LanguageToggle variant="desktop" />
        </nav>

        <div className="nav-mobile-tools">
          <LanguageToggle variant="mobile" />
          <button
            className={`menu-toggle${menuOpen ? " active" : ""}`}
            aria-label={menuOpen ? t.nav.cerrarMenu : t.nav.abrirMenu}
            aria-expanded={menuOpen}
            onClick={() => {
              if (menuOpen) setMobileSection(null);
              setMenuOpen((v) => !v);
            }}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`mobile-menu${menuOpen ? " open" : ""}`}>
        {NAV_LINKS.map((link) => (
          <Fragment key={link.href}>
          {link.children ? (
            <div className={`mobile-nav-group${mobileSection === link.href ? " expanded" : ""}`}>
              <button
                className={`mobile-parent${link.kind === "text" ? "" : " mobile-mpa-parent"}`}
                type="button"
                aria-expanded={mobileSection === link.href}
                onClick={() => setMobileSection((current) => current === link.href ? null : link.href)}
              >
                <span className="mobile-parent-label">
                  {link.kind !== "text" && (
                    <span className="mobile-nav-mark-slot"><Image src={link.logo || "/mpa-simbolo-dorado.webp"} alt="" width={58} height={58} /></span>
                  )}
                  <span>{link.label}</span>
                </span>
                <span className="mobile-parent-chevron" aria-hidden="true">⌄</span>
              </button>
              {mobileSection === link.href && (
                <div className="mobile-children">
                  {link.children.map((child) => child.children ? (
                    <div className="mobile-subgroup" key={child.href}>
                      <a className="mobile-child" href={child.href} onClick={closeMobileMenu}>{child.label}</a>
                      {child.children.map((nested) => <a className="mobile-grandchild" key={nested.href} href={nested.href} onClick={closeMobileMenu}>{nested.label}{nested.href.startsWith("http") ? " ↗" : ""}</a>)}
                    </div>
                  ) : (
                    <a className="mobile-child" key={child.href} href={child.href} onClick={closeMobileMenu}>{child.logo && <Image className="nav-territory-mark" src={child.logo} alt="" width={48} height={20} />}{child.label}{child.href.startsWith("http") ? " ↗" : ""}</a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Link className={link.href === "/tienda" ? "nav-store-entry" : link.logo ? "mobile-nav-branded-link" : undefined} href={link.href} onClick={closeMobileMenu}>
              {link.href === "/tienda" ? <><StoreGlyph /><span>{link.label}</span></> : link.href === "https://consulting.rociodopazo.com/" ? (
                <span>Consulting</span>
              ) : link.logo ? (
                <span className="mobile-parent-label">
                  <span className="mobile-nav-mark-slot"><span className="nav-direct-frame"><Image className="nav-direct-mark" src={link.logo} alt="" width={72} height={72} unoptimized /></span></span>
                  <span>{link.label}</span>
                </span>
              ) : link.label}
            </Link>
          )
          }
          </Fragment>
        ))}
      </div>
    </header>
  );
}
