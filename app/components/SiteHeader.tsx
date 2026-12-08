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

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const { t } = useLanguage();

  // Navegación principal: HOME | MPA | OBRAS | SOBRE R.C. | CONTACTO.
  // "Obras" es la entrada de menú de la sección general (portada del
  // catálogo transversal en /obras); "Obras destacadas" es la vidriera
  // editorial dentro de Home/Obras, no tiene entrada propia de menú.
  const NAV_LINKS: NavItem[] = [
    { href: "/", label: t.nav.inicio },
    {
      href: "/mpa",
      label: t.nav.mpa,
      logo: "/mpa-general-logo.png",
      children: [
        { href: "/mpa/que-es-mpa", label: t.nav.queEsMpa },
        { href: "/mpa/universe", label: t.nav.mpaUniverse },
        { href: "/mpa/enciende-tu-voz", label: "Enciende tu Voz · ETV FLOW" },
        { href: "https://evigilatarot.rociodopazo.com/tarot", label: t.nav.mpaEvigila },
        { href: "/mpa/publishing-house", label: t.nav.mpaPublishingHouse },
      ],
    },
    {
      href: "https://consulting.rociodopazo.com",
      label: "MPA Flow",
      logo: "/mpa-flow-logo.png",
      children: [
        { href: "https://consulting.rociodopazo.com", label: "RD Consulting" },
        { href: "https://consulting.rociodopazo.com/flow-systems/", label: "Flow Systems" },
        { href: "https://consulting.rociodopazo.com/flow-potentia/", label: "Flow Potentia" },
      ],
    },
    {
      href: "/mpa/ego-sum",
      label: "EgoSUM",
      logo: "/ego-sum-seal.png",
      children: [
        { href: "/mpa/ego-sum", label: "EgoSUM" },
        { href: "/mpa/transmuta/pulsus-fractum?entry=mpa", label: "Pulsus Fractum · Escuela de Metalkimia" },
      ],
    },
    {
      href: "/portfolio-creativo",
      label: "Creative Studio",
      kind: "text",
      children: [
        { href: "/portfolio-creativo", label: "Vision Builder Portfolio" },
        {
          href: "/obras?filtro=todas",
          label: "All Works",
          children: [
            { href: "https://snd.click/a450", label: t.nav.obrasMusica },
            { href: "/obras?filtro=juegos", label: t.nav.obrasJuegos },
            { href: "/obras?filtro=apps-experiencias", label: "Experience" },
            { href: "/obras?filtro=libros", label: "Books" },
          ],
        },
      ],
    },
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
          {NAV_LINKS.map((link, index) => (
            <Fragment key={link.href}>
            {link.children ? (
              <div className="nav-item">
                {link.kind === "text" ? (
                  <button className="nav-text-trigger" type="button">{link.label}</button>
                ) : (
                  <button className="nav-mpa-trigger" type="button" aria-label={link.label} title={link.label}>
                    <Image src={link.logo || "/mpa-general-logo.png"} alt="" width={64} height={64} />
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
                    <a key={child.href} href={child.href}>{child.label}{child.href.startsWith("http") ? " ↗" : ""}</a>
                  ))}
                </div>
              </div>
            ) : (
              <Link href={link.href}>
                {link.label}
              </Link>
            )}
            {index === 3 && (
              <>
                <a className="nav-stray-sheep" href="/stray-sheep" aria-label="Stray Sheep" title="Stray Sheep">
                  <Image src="/stray-sheep-glasses.png" alt="" width={120} height={44} />
                  <span role="tooltip">Stray Sheep</span>
                </a>
              </>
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
        {NAV_LINKS.map((link, index) => (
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
                  {link.kind !== "text" && <Image src={link.logo || "/mpa-general-logo.png"} alt="" width={58} height={58} />}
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
                    <a className="mobile-child" key={child.href} href={child.href} onClick={closeMobileMenu}>{child.label}{child.href.startsWith("http") ? " ↗" : ""}</a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Link href={link.href} onClick={closeMobileMenu}>
              {link.label}
            </Link>
          )
          }
          {index === 3 && (
            <>
              <a className="mobile-stray-sheep" href="/stray-sheep" onClick={closeMobileMenu}>
                <Image src="/stray-sheep-glasses.png" alt="" width={90} height={34} />
                <span>Stray Sheep</span>
              </a>
            </>
          )}
          </Fragment>
        ))}
      </div>
    </header>
  );
}
