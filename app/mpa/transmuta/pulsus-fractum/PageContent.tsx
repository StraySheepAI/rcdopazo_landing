"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Miniatura } from "./Miniatura";
import { SchoolJourney } from "./SchoolJourney";
import CampusArchitectTools from "@/app/components/CampusArchitectTools";

const RETO_HREF = "/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos";

const NEXT_AGORA_EVENT = {
  title: "No entendí",
  detail: "Comunicación · taller presencial + campus",
  note: "El recorrido digital acompaña la práctica antes, durante y después del encuentro.",
  startsAt: "",
  href: "/mpa/transmuta/pulsus-fractum/agora/no-entendi",
};

function dismissBoardHash() {
  if (window.location.hash !== "#cartelera") return false;
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  return true;
}

export default function PulsusFractumPage() {
  const [hash, setHash] = useState("");
  const [view, setView] = useState<"arrival" | "agora" | "access" | "atlas">("arrival");
  const [ludusOpen, setLudusOpen] = useState(false);
  const [place, setPlace] = useState<"orientation" | "fundamentos" | "logica" | "custos" | "reconfigura" | "arquitectos" | null>(null);
  const [accessCode, setAccessCode] = useState("");
  const [accessError, setAccessError] = useState("");
  const [mpaEntry, setMpaEntry] = useState(false);
  const [heldPlate, setHeldPlate] = useState<string | null>(null);
  const [vigiliaStep, setVigiliaStep] = useState(0);
  const [releasedPlate, setReleasedPlate] = useState<string | null>(null);
  const [agencyDomain, setAgencyDomain] = useState<string | null>(null);
  const [vigiliaNote, setVigiliaNote] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [challengeActive, setChallengeActive] = useState<number | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const modalOpen = place !== null;

  useEffect(() => {
    if (place !== "orientation") return;
    const controller = new AbortController();
    const refresh = () => fetch(RETO_HREF + "/jugar/grupo?resumen=1", { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!controller.signal.aborted && Number.isSafeInteger(data?.active) && data.active >= 0) setChallengeActive(data.active);
      }).catch(() => {});
    void refresh();
    const timer = window.setInterval(refresh, 45000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [place]);

  useEffect(() => {
    if (!modalOpen) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => overlay.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }));
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); if (dismissBoardHash()) setHash(""); setPlace(null); }
      if (e.key !== "Tab") return;
      const nodes = [...(overlay.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),summary,input:not([disabled]),[tabindex="0"]') ?? [])].filter(n => n.getClientRects().length);
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (!nodes.includes(active as HTMLElement) || (e.shiftKey ? active === first : active === last)) {
        e.preventDefault(); (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", keyboard);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", keyboard);
      document.body.style.overflow = oldOverflow;
      if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    };
  }, [modalOpen]);

  useEffect(() => {
    if (place && overlay.current) {
      const heading = overlay.current.querySelector<HTMLElement>("h2");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus({ preventScroll: true });
      overlay.current.querySelector("article")?.scrollTo({ top: 0 });
    }
  }, [place]);

  useEffect(() => {
    const syncHash = () => {
      const currentHash = window.location.hash;
      setHash(currentHash);
      if (currentHash === "#cartelera") { setView("agora"); setPlace("orientation"); }
    };
    const params = new URLSearchParams(window.location.search);
    setMpaEntry(params.get("entry") === "mpa" || document.referrer.includes("/mpa/"));
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    if (!ludusOpen || !window.matchMedia("(max-width: 767px)").matches) return;
    const frame = window.requestAnimationFrame(() => document.getElementById("agora-vigilia")?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [ludusOpen, view]);

  const closePlace = () => {
    if (dismissBoardHash()) setHash("");
    setPlace(null);
  };

  const requestCampusAccess = () => {
    closePlace();
    if (window.sessionStorage.getItem("pulsus-campus-access") === "open") setView("atlas");
    else setView("access");
  };

  const openVigilia = () => {
    setLudusOpen(true);
    setVigiliaStep(0);
    setHeldPlate(null);
    setReleasedPlate(null);
    setAgencyDomain(null);
    setVigiliaNote("");
  };

  const closeVigilia = () => {
    setLudusOpen(false);
    setVigiliaStep(0);
    setHeldPlate(null);
    setReleasedPlate(null);
    setAgencyDomain(null);
    setVigiliaNote("");
  };

  const unlockCampus = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const bytes = new TextEncoder().encode(accessCode.trim().toUpperCase());
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const hashValue = Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
    if (hashValue === "53a262023ec1056f291cf2b332ffacbb2b790b9306ff9869e72c0d419d95e6eb") {
      window.sessionStorage.setItem("pulsus-campus-access", "open");
      setAccessError("");
      setAccessCode("");
      setView("atlas");
    } else {
      setAccessError("La Escuela todavía no reconoce esa palabra.");
    }
  };

  if (view === "arrival") return (
    <main className="school-visitor">
      <div className="school-visitor-stars" aria-hidden="true" />
      <header className="school-visitor-header">
        <Link href="/">← R.C. Dopazo</Link>
        <span>Escuela de Metalkimia</span>
        <button type="button" onClick={requestCampusAccess}>Ya estoy cursando</button>
      </header>

      <section className="school-campus-arrival">
        <div className="school-campus-copy">
          <p>Escuela de Metalkimia · Campus Pulsus Fractum</p>
          <h1>Conocé la Escuela<br />Pulsus Fractum.</h1>
          <span>Una escuela para aprender a distinguir configuraciones, ampliar agencia y transformar experiencia en práctica.</span>
          <div>
            <button type="button" onClick={() => setView("agora")}>Visitar el Ágora</button>
            <a href="#recorrido-formativo">Conocer el recorrido formativo ↓</a>
            {mpaEntry ? <button className="school-campus-access-button" type="button" onClick={requestCampusAccess}>Acceso de cursantes</button> : <a href="#vigilia-abierta">Conocer la primera experiencia ↓</a>}
            <a className="school-mobile-board-shortcut" href="#cartelera">Ver cartelera de retos y talleres →</a>
          </div>
        </div>

        <div className="school-arrival-portrait">
          <button type="button" onClick={() => setView("agora")} aria-label="Entrar al Ágora">
            <Image src="/pulsus-agora-interior-v1.png" alt="Interior del Ágora de la Escuela de Metalkimia" width={1680} height={945} priority />
            <span><small>Una mirada al interior</small><b>Ágora Pulsus</b><em>Atravesar la imagen →</em></span>
          </button>
          {mpaEntry && <div className="school-arrival-resources"><a href="/mapa-inicial-pulsus-fractum.svg" download>↓ Descargar mapa inicial</a><button type="button" onClick={() => { setView("agora"); openVigilia(); }}>Abrir Vigilia I</button></div>}
        </div>
      </section>

      <SchoolJourney onEnterAgora={() => setView("agora")} />

      <section className="school-open-ludus" id="vigilia-abierta">
        <div>
          <p>Primera experiencia abierta</p>
          <h2>Vigilia I</h2>
          <blockquote>“El que parte y reparte se lleva la mejor parte.”</blockquote>
        </div>
        <div>
          <p>No podés sostener todos los platos. La pregunta es quién decide cuál dejar caer.</p>
          <button type="button" onClick={() => { setView("agora"); openVigilia(); }}>Atravesar el primer Ludus →</button>
          <small>Acceso gratuito · No requiere experiencia previa</small>
        </div>
      </section>
    </main>
  );

  if (view === "agora") return (
    <main className="school-agora">
      <div className="school-visitor-stars" aria-hidden="true" />
      <header className="school-visitor-header">
        <button type="button" onClick={() => setView("arrival")}>← Entrada del Campus</button>
        <span>Ágora Pulsus</span>
        <button className="school-desktop-map" type="button" onClick={() => { setHash("#campus"); requestCampusAccess(); }}>Abrir mapa</button>
        <button className="school-mobile-menu-button" type="button" aria-expanded={mobileMenuOpen} aria-label="Abrir menú del campus" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}><i /><i /><i /></button>
        {mobileMenuOpen && <nav className="school-mobile-menu" aria-label="Menú del campus"><b>Ágora Pulsus</b><Link href="/mpa/transmuta/pulsus-fractum/mi-recorrido">Mi recorrido</Link><Link href="/mpa/transmuta/pulsus-fractum/oraculo">Oráculo de los Pasajes</Link><button type="button" onClick={() => { setMobileMenuOpen(false); setHash("#campus"); requestCampusAccess(); }}>Abrir mapa</button><button type="button" onClick={() => { setMobileMenuOpen(false); setPlace("orientation"); }}>Ver cartelera viva</button><button type="button" onClick={() => { setMobileMenuOpen(false); setPlace("fundamentos"); }}>Materias troncales</button><button type="button" onClick={() => { setMobileMenuOpen(false); setPlace("logica"); }}>Fundamentos de Lógica I</button></nav>}
      </header>

      <section className="school-agora-place">
        <div className="school-agora-intro">
          <p className="school-agora-kicker">Campus Pulsus Fractum · espacio común</p>
          <h1>Ágora</h1>
          <p className="school-agora-welcome">Acá empiezan todos. Elegí qué querés encontrar; el campus te mostrará hasta dónde podés entrar hoy.</p>
        </div>

        <nav className="school-agora-mobile-paths" aria-label="Accesos del Ágora">
          <button className="school-agora-mobile-tile" type="button" onClick={() => setPlace("orientation")}><Miniatura kind="cartelera" /><b>Cartelera viva</b><span>Desafíos atrevidos, talleres y encuentros</span></button>
          <button className="school-agora-mobile-tile" type="button" aria-expanded={ludusOpen} onClick={() => ludusOpen ? closeVigilia() : openVigilia()}><Miniatura kind="platos" /><b>Vigilia I</b><span>Experiencia abierta</span></button>
          <Link className="school-agora-mobile-tile" href="/mpa/transmuta/pulsus-fractum/oraculo"><Miniatura kind="oraculo" /><b>Oráculo de los Pasajes</b><span>Descubrí tus puertas</span></Link>
          <Link className="school-agora-mobile-tile" href="/mpa/transmuta/pulsus-fractum/mi-recorrido"><Miniatura kind="recorrido" /><b>Mi recorrido</b><span>Grado I</span></Link>
          <button className="school-agora-mobile-tile" type="button" onClick={() => setPlace("fundamentos")}><Miniatura kind="libro" /><b>Libro de Fundamentos</b><span>Abrí el índice</span></button>
          <details className="school-agora-mobile-fold"><summary>Ver pasajes</summary><div>
            <button className="school-agora-mobile-tile" type="button" onClick={() => setPlace("custos")}>Casa de Custos</button>
            <button className="school-agora-mobile-tile" type="button" onClick={() => setPlace("reconfigura")}>Casa de los Reconfiguradores</button>
            <button className="school-agora-mobile-tile" type="button" onClick={() => setPlace("arquitectos")}>Casa de Arquitectos</button>
          </div></details>
        </nav>
        <Link className="school-oracle-entry" href="/mpa/transmuta/pulsus-fractum/oraculo"><small>Orientación abierta</small><b>Oráculo de los Pasajes</b><span>Descubrir mis puertas →</span></Link><Link className="school-journey-entry" href="/mpa/transmuta/pulsus-fractum/mi-recorrido">Mi recorrido · Grado I →</Link>

        <div className="school-agora-world" aria-label="Interior del Ágora de Pulsus Fractum">
          <div className="school-magic-lights" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
          <div className="school-light-beam beam-left" aria-hidden="true" />
          <div className="school-light-beam beam-right" aria-hidden="true" />
          <section className="school-agora-agenda" aria-label="Cartelera viva">
            <div className="school-agora-agenda-heading"><p>Cartelera viva</p><h2>{NEXT_AGORA_EVENT.startsAt ? "Lo próximo" : "Aviso de la Escuela"}</h2></div>
            <article className="school-agora-agenda-event">
              <div><small>{NEXT_AGORA_EVENT.startsAt ? "Próximo encuentro" : "Fecha a confirmar"}</small><h3>{NEXT_AGORA_EVENT.title}</h3><p>{NEXT_AGORA_EVENT.detail}</p><span>{NEXT_AGORA_EVENT.note}</span></div>
              {NEXT_AGORA_EVENT.startsAt && <AgoraCountdown startsAt={NEXT_AGORA_EVENT.startsAt} />}
              <Link href={NEXT_AGORA_EVENT.href}>Ver aula →</Link>
            </article>
          </section>
          <button className="school-hotspot school-hotspot-board" type="button" onClick={() => setPlace("orientation")}><b>Cartelera viva</b><span>Orientación · talleres · encuentros</span></button>
          <button className="school-hotspot school-hotspot-custos school-hotspot-house" type="button" onClick={() => setPlace("custos")}><Image className="school-house-medallion" src="/simbolos-casas/custos-medallon-v2.png" alt="Símbolo del Pasaje a la Casa de Custos" width={724} height={724} /><span className="school-house-copy"><b>Pasaje a la Casa de Custos</b><span>Observar y delimitar</span></span></button>
          <button className="school-hotspot school-hotspot-center" type="button" onClick={() => ludusOpen ? closeVigilia() : openVigilia()}><small>Experiencia abierta</small><b>Vigilia I</b><span>Entrar al círculo</span></button>
          <button className="school-hotspot school-hotspot-reconfigura school-hotspot-house" type="button" onClick={() => setPlace("reconfigura")}><Image className="school-house-medallion" src="/simbolos-casas/reconfiguradores-medallon-v2.png" alt="Símbolo del Pasaje a la Casa de los Reconfiguradores" width={724} height={724} /><span className="school-house-copy"><b>Pasaje a la Casa de los Reconfiguradores</b><span>Intervenir y transformar</span></span></button>
          <button className="school-hotspot school-hotspot-book" type="button" onClick={() => setPlace("fundamentos")}><b>Libro de Fundamentos</b><span>Abrir el índice</span></button>
          <button className="school-hotspot school-hotspot-architect school-hotspot-house" type="button" onClick={() => setPlace("arquitectos")}><Image className="school-house-medallion" src="/simbolos-casas/architectus-medallon-v2.png" alt="Símbolo del Pasaje a la Casa de Arquitectos" width={724} height={724} /><span className="school-house-copy"><b>Pasaje a la Casa de Arquitectos</b><span>Integración · acceso posterior</span></span></button>
        </div>

        {ludusOpen && (
          <article className="school-ludus-threshold" id="agora-vigilia">
            <div className="school-ludus-sparks" aria-hidden="true"><i /><i /><i /><i /><i /></div>
            {vigiliaStep === 0 && <><Image className="school-ludus-emblem" src="/pulsus-fractum-shield-v6-warm.png" alt="Emblema de la Escuela de Metalkimia Pulsus Fractum" width={512} height={512} /><p>Experiencia abierta · Vigilia I</p><h2>Hay más platos de los que podés sostener.</h2><span className="school-ludus-lead">Vamos a mirar qué elegís cuidar, qué podés soltar y qué movimiento sí está en tus manos.</span></>}
            {vigiliaStep === 0 && <div className="school-ludus-screen"><p>Antes de empezar</p><h3>No podés sostener todo al mismo tiempo. Vamos a mirar qué elegís cuidar.</h3><button className="school-ludus-start" type="button" onClick={() => setVigiliaStep(1)}>Empezar →</button></div>}

            {vigiliaStep === 1 && <div className="school-ludus-screen"><p>1 · Elegir</p><h3>¿Qué querés cuidar hoy?</h3><div className="school-plates">{["Tiempo", "Certeza", "Ayuda", "Movimiento"].map((plate) => <button type="button" key={plate} onClick={() => { setHeldPlate(plate); setVigiliaStep(2); }}>{plate}</button>)}</div></div>}

            {vigiliaStep === 2 && <div className="school-ludus-screen"><p>2 · Soltar</p><h3>Para cuidar {heldPlate?.toLowerCase()}, ¿qué estás dispuesto a soltar?</h3><div className="school-release-options">{["Una expectativa ajena", "Una urgencia", "Una certeza", "El control total"].map((item) => <button type="button" key={item} onClick={() => { setReleasedPlate(item); setVigiliaStep(3); }}>{item}</button>)}</div></div>}

            {vigiliaStep === 3 && <div className="school-ludus-screen"><p>3 · Mirar tu margen</p><h3>¿Dónde podés hacer algo hoy?</h3><div className="school-domain-options">{["En mí", "Con otras personas", "En el sistema"].map((domain) => <button type="button" key={domain} onClick={() => { setAgencyDomain(domain); setVigiliaStep(4); }}>{domain}</button>)}</div></div>}

            {vigiliaStep === 4 && <div className="school-ludus-screen school-ludus-register"><p>4 · Elegir un movimiento</p><h3>Escribí una acción pequeña y posible.</h3><textarea value={vigiliaNote} onChange={(event) => setVigiliaNote(event.target.value)} placeholder="Hoy puedo…" aria-label="Escribí una acción pequeña y posible" /><button className="school-ludus-start" type="button" disabled={!vigiliaNote.trim()} onClick={() => setVigiliaStep(5)}>Ver mi configuración →</button></div>}

            {vigiliaStep === 5 && <div className="school-ludus-screen school-vigilia-result"><p>Tu configuración de hoy</p><h3>Cuidás {heldPlate?.toLowerCase()}, soltás {releasedPlate?.toLowerCase()} y podés actuar {agencyDomain?.toLowerCase()}.</h3>{vigiliaNote.trim() && <blockquote>“{vigiliaNote.trim()}”</blockquote>}<strong>Una elección concreta abre un movimiento posible.</strong><button className="school-ludus-start" type="button" onClick={closeVigilia}>Volver al Ágora →</button></div>}
            {vigiliaStep === 0 && <small>Acceso libre · 5 minutos · No requiere conocimientos previos</small>}
          </article>
        )}

        {place && (
          <div ref={overlay} className="school-place-overlay" role="dialog" aria-modal="true" aria-label="Información del espacio">
            <article>
              <button className="school-place-close" type="button" onClick={closePlace} aria-label="Cerrar">×</button>
              {place === "orientation" && <>
                <p>Cartelera viva · Ágora Pulsus</p><h2>Retos, prácticas y talleres</h2>
                <span className="school-place-lead">Elegí qué querés explorar. Cada ficha indica si podés entrar, si hace falta una clave o si el aula todavía está en preparación.</span>
                <CampusArchitectTools where="board" />
                <div className="school-student-entry" role="group" aria-label="Accesos rápidos" style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-start", gap: "10px", paddingBlock: "12px", borderTop: 0 }}>
                  <button type="button" style={{ minHeight: 44, color: "var(--pulsus-gold-text)", fontSize: ".7rem" }} onClick={() => { const section = document.getElementById("pulsus-board-abierto"); section?.focus({ preventScroll: true }); section?.scrollIntoView({ block: "start" }); }}>Empezar sin clave ↓</button>
                  <button type="button" style={{ minHeight: 44, color: "var(--pulsus-gold-text)", fontSize: ".7rem" }} onClick={requestCampusAccess}>Ya tengo clave →</button>
                </div>
                <section className="school-agora-challenges" aria-labelledby="school-reto-heading">
                  <p>Retos del Club MPA</p><h3 id="school-reto-heading">Desafíos atrevidos</h3>
                  <Link href={RETO_HREF} className="school-agora-reto-link">
                    <div className="school-agora-reto-copy"><strong>Dale la espalda a tu realidad</strong><span>Reto gratuito · 27 días · Con clave</span>{challengeActive !== null && <span aria-label="Fichas activas en el reto">{challengeActive} {challengeActive === 1 ? "ficha activa" : "fichas activas"}</span>}<b>Entrar al reto →</b></div>
                    <Image className="school-agora-reto-thumb" src="/pulsus-dale-la-espalda-miniatura.webp" alt="Atrevia escribe en su cuaderno junto a los nueve días de práctica." width={480} height={680} unoptimized />
                  </Link>
                  <Link className="school-agora-reto-link" href={RETO_HREF + "/registro?lang=es"}><div className="school-agora-reto-copy"><strong>Registrarme o seguir jugando →</strong><span>Por primera vez: elegí personaje y apodo.</span></div></Link>
                </section>
                <section id="pulsus-board-abierto" className="pulsus-board-section" aria-labelledby="pulsus-board-abierto-titulo" tabIndex={-1} style={{ scrollMarginBlockStart: "16px" }}>
                  <h3 id="pulsus-board-abierto-titulo">Juegos y experiencias sin clave</h3>
                  <div className="school-course-grid pulsus-board-grid">
                    <button type="button" onClick={() => { closePlace(); openVigilia(); }}><Miniatura kind="platos" /><small>Práctica abierta · 5 min</small><b>Vigilia I</b><em>Una experiencia de discernimiento.</em><span>Comenzar ahora →</span></button>
                    <a href="https://radar-agencia.rociodopazo.com/" target="_blank" rel="noopener noreferrer"><Miniatura kind="radar" /><small>Juego interactivo · Abierto</small><b>Radar de Agencia</b><em>Ubicá tus fichas y observá dónde está tu atención.</em><span>Probar el juego ↗</span></a>
                  </div>
                </section>
                <section className="pulsus-board-section" aria-labelledby="pulsus-board-practicas">
                  <h3 id="pulsus-board-practicas">Prácticas y talleres</h3>
                  <div className="school-course-grid pulsus-board-grid">
                    <Link href="/mpa/transmuta/pulsus-fractum/agora/el-tercero"><Miniatura kind="escena" /><small>Práctica breve · 7 min · Con clave</small><b>Introducción a los principios universales</b><em>Correspondencia y Generación, a partir de una escena.</em><span>Ver acceso al taller →</span></Link>
                    <Link href="/mpa/transmuta/pulsus-fractum/agora/no-entendi"><Miniatura kind="dialogo" /><small>Comunicación · Con clave</small><b>No entendí</b><em>Taller presencial + recorrido de campus.</em><span>Abrir la práctica →</span></Link>
                    <Link href="/mpa/transmuta/pulsus-fractum/agora/redireccion-metacognitiva"><Miniatura kind="radar" /><small>Herramientas de Metalkimia · Grado 1</small><b>Redirección metacognitiva</b><em>Introducción al Radar de Agencia.</em><span>Ver acceso · En preparación →</span></Link>
                    <Link href="/mpa/transmuta/pulsus-fractum/agora/principios-universales"><Miniatura kind="lentes" /><small>Taller guiado · 60 min · Con clave</small><b>Principios universales</b><em>Un recorrido de práctica por las siete lentes.</em><span>Entrar al aula →</span></Link>
                  </div>
                </section>
                <section className="pulsus-board-section" aria-labelledby="pulsus-board-cursantes">
                  <h3 id="pulsus-board-cursantes">Recorridos de la Escuela</h3>
                  <div className="school-course-grid pulsus-board-grid">
                    <button type="button" onClick={() => setPlace("fundamentos")}><Miniatura kind="libro" /><small>Grado I · Gratuito con clave</small><b>Fundamentos</b><em>Clase, práctica y material.</em><span>Ver el índice →</span></button>
                    <button type="button" onClick={() => setPlace("custos")}><Miniatura kind="custos" /><small>Pasaje · Con inscripción</small><b>Custos</b><em>Observar y delimitar.</em><span>Conocer su propósito →</span></button>
                    <button type="button" onClick={() => setPlace("reconfigura")}><Miniatura kind="reconfigura" /><small>Pasaje · Con inscripción</small><b>Reconfiguración</b><em>Intervenir y transformar.</em><span>Conocer su propósito →</span></button>
                  </div>
                </section>
              </>}
              {place === "fundamentos" && <><p>Grado I · recorrido común</p><h2>Materias troncales</h2><span>El primer Grado se construye entre Fundamentos de Metalkimia, Fundamentos de Lógica y ATRS. Cada línea entrena una capacidad distinta: comprender, discernir y operar.</span><div className="school-degree-route school-degree-route-three"><div><small>Fundamento · comprender</small><b>Metalkimia I</b><span><i>F1</i> Vigilia y semiverdad</span><span>Aprender qué estamos mirando.</span></div><div><small>Lógica · discernir</small><b>Fundamentos de Lógica I</b><span><i>L1</i> Distinción y proposición</span><span>Probar cómo pensamos lo observado.</span><button type="button" onClick={() => setPlace("logica")}>Conocer la materia →</button></div><div><small>ATRS · operar</small><b>ATRS I</b><span><i>A1</i> Triangulación inicial</span><span>Trabajar con lo que pudimos distinguir.</span></div></div><div className="school-depth"><b>Visitante</b><i>Puede conocer el recorrido y su primera experiencia</i><b>Con clave</b><i>Clases, laboratorios, encuentros, bitácora y materiales</i></div><p className="school-route-note">Recorrido estimado: entre tres y seis meses. El avance no se mide sólo por teoría, sino por una nueva capacidad operativa.</p><Link className="school-place-primary" href="/mpa/transmuta/pulsus-fractum/fundamentos/clase-1">Abrir Metalkimia I · Vigilia →</Link></>}
              {place === "logica" && <><p>Grado I · Materia troncal</p><h2>Fundamentos de Lógica I</h2><span>Una experiencia para separar lo ocurrido, lo dicho y la relación que introdujiste entre ambos. Los símbolos no se memorizan: vuelven visible la arquitectura que el lenguaje cotidiano suele esconder.</span><div className="school-logic-preview"><div><small>Lo observado</small><b>p</b><span>No respondió mi mensaje.</span></div><i>→</i><div><small>Lo concluido</small><b>q</b><span>No le importo.</span></div></div><blockquote className="school-logic-question">¿La relación estaba en los datos o apareció en tu lectura?</blockquote><div className="school-depth"><b>Capacidad</b><i>Distinguir</i><b>Recorrido</b><i>Concepto · símbolo · lenguaje · fractura · prueba · integración</i></div><button className="school-place-secondary" type="button" onClick={() => setPlace("fundamentos")}>← Volver a las materias</button><Link className="school-place-primary" href="/mpa/transmuta/pulsus-fractum/logica/clase-1">Entrar a Lógica I →</Link></>}
              {place === "custos" && <><p>Nivel 2 · Pasaje hacia la Casa de Custos</p><h2>Casa de Custos</h2><span>El camino de quienes aprenden a sostener el marco, cuidar el encuadre y reconocer dónde comienza y termina cada dominio antes de intervenir.</span><details className="school-path-fold"><summary><i>◐</i><span><small>Explorá tu afinidad</small><b>Este camino puede ser para vos si…</b></span></summary><div className="school-path-preview"><ul><li>Sos quien cuida que algo valioso no pierda su forma.</li><li>Antes de actuar, necesitás observar qué corresponde y qué no.</li><li>Te interesa aprender a poner límites sin cerrar posibilidades.</li></ul><div><b>Se entrena</b><span>Marco metodológico · Encuadre · Aion</span></div><p>No es una identidad fija. Custos es una capacidad que también puede convivir con la intervención y el diseño.</p></div></details><div className="school-depth"><b>Visitante</b><i>Puede reconocerse y conocer el propósito del Pasaje</i><b>Inscripto</b><i>Recibe acceso privado a prácticas y aulas</i></div><div className="school-seal-lock">◐ <b>El acceso no se abre desde la página pública</b></div></>}
              {place === "reconfigura" && <><p>Nivel 2 · Pasaje hacia la Casa de los Reconfiguradores</p><h2>Casa de los Reconfiguradores</h2><span>El camino de quienes quieren intervenir sobre lo que ya existe: discernir relaciones, mover piezas y construir otra configuración posible junto a otros.</span><details className="school-path-fold"><summary><i>↯</i><span><small>Explorá tu afinidad</small><b>Este camino puede ser para vos si…</b></span></summary><div className="school-path-preview"><ul><li>Detectás con rapidez dónde algo quedó trabado o se repite.</li><li>Te atrae relacionar, espejar y probar movimientos para observar qué cambia.</li><li>Buscás alternativas con mayor capacidad de acción y expresión.</li><li>Querés construir algo nuevo junto al Aude, sin imponerle tu respuesta.</li></ul><div><b>Se entrena</b><span>Redirección metacognitiva · Relación · Espejado · Reconfiguración sistémica</span></div><p>No reemplaza al Custos: interviene dentro de un marco que alguien también debe poder sostener. Tampoco diseña por sí solo el Ludus completo.</p></div></details><div className="school-depth"><b>Visitante</b><i>Puede reconocerse y conocer el propósito del Pasaje</i><b>Inscripto</b><i>Recibe acceso privado a laboratorios y materiales</i></div><div className="school-seal-lock">↯ <b>El acceso no se abre desde la página pública</b></div></>}
              {place === "arquitectos" && <><p>Pasaje hacia la Casa de Arquitectos</p><h2>Casa de Arquitectos</h2><span>El camino de quienes diseñan el dispositivo completo y articulan observación e intervención para que el sistema conserve correspondencia.</span><details className="school-path-fold"><summary><i>△</i><span><small>Explorá tu afinidad</small><b>Este camino puede ser para vos si…</b></span></summary><div className="school-path-preview"><ul><li>Pensás en relaciones, recorridos y sistemas completos.</li><li>Te interesa diseñar Ludus, Pasajes y estructuras de práctica.</li><li>Podés reconocer qué función cumple cada parte sin confundirlas.</li><li>Te importa que Custos y Reconfigurador operen con ritmo, correspondencia y propósito.</li></ul><div><b>Se entrena</b><span>Diseño de Ludus · Diseño de Pasajes · Integración · Configuraciones de intervención</span></div><p>No es un rango superior ni quien interviene en tiempo real: es otra contribución. El camino se revela después de haber habitado Custos y Reconfiguración.</p></div></details><div className="school-seal-lock">△ <b>Profundidad requerida</b></div><button className="school-place-primary" onClick={() => setPlace("orientation")}>Volver a la orientación →</button></>}
            </article>
          </div>
        )}
      </section>
    </main>
  );

  if (view === "access") return (
    <main className="school-access-gate">
      <div className="school-visitor-stars" aria-hidden="true" />
      <button className="school-access-back" type="button" onClick={() => setView("agora")}>← Volver al Ágora</button>
      <section>
        <div className="school-access-seal" aria-hidden="true"><i>PF</i></div>
        <p>Umbral de cursantes</p>
        <h1>El campus reconoce<br />a quienes tienen la palabra.</h1>
        <span>Ingresá la clave recibida para abrir las aulas, los materiales y tu recorrido.</span>
        <form onSubmit={unlockCampus}>
          <label htmlFor="pulsus-access">Palabra de acceso</label>
          <div><input id="pulsus-access" type="password" value={accessCode} onChange={(event) => { setAccessCode(event.target.value); setAccessError(""); }} autoComplete="current-password" autoFocus /><button type="submit">Abrir el campus →</button></div>
          <small className={accessError ? "is-error" : ""}>{accessError || "La palabra distingue mayúsculas y minúsculas por vos: podés escribirla como quieras."}</small>
        </form>
      </section>
    </main>
  );

  return (
    <main className="pf-original-shell">
      <iframe className="pf-original-frame" src={`/pulsus-fractum-original.html${hash}`} title="Pulsus Fractum · Escuela de Metalkimia" />
    </main>
  );
}

function AgoraCountdown({ startsAt }: { startsAt: string }) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!startsAt) return;
    const update = () => setRemaining(Math.max(0, new Date(startsAt).getTime() - Date.now()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [startsAt]);

  const units = remaining === null ? null : {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor(remaining / 3600000) % 24,
    minutes: Math.floor(remaining / 60000) % 60,
    seconds: Math.floor(remaining / 1000) % 60,
  };

  return <div className="school-agora-countdown" aria-label="Cuenta regresiva del próximo encuentro">
    <small>{units && remaining === 0 ? "El encuentro está comenzando" : "Cuenta regresiva"}</small>
    {units ? <div>{Object.entries(units).map(([key, value]) => <span key={key}><b>{String(value).padStart(2, "0")}</b><i>{key === "days" ? "días" : key === "hours" ? "hs" : key === "minutes" ? "min" : "seg"}</i></span>)}</div> : <strong>Fecha a confirmar</strong>}
  </div>;
}
