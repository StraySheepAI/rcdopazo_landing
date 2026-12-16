"use client";

import Image from "next/image";
import ChallengeRoster from "./ChallengeRoster";
import CampusSignIn from "./CampusSignIn";

import { useEffect, useState } from "react";
import { DEFAULT_CAMPUS_EXPERIENCE, type CampusAccessMode, type CampusBlock, type CampusExperience, type CampusExperienceKind, type CampusLanguage, type CampusStage } from "@/lib/campus-content";

const ACADEMY = "/mpa/transmuta/pulsus-fractum";
const BOARD = ACADEMY + "#cartelera";
const CHALLENGE = ACADEMY + "/agora/desafios-atrevidos";
type CampusView = "inicio" | "retos" | "experiencias";
type CampusHelp = CampusView | "cartelera";
const helpTitle: Record<CampusHelp, string> = { inicio: "Inicio", retos: "Retos del Ágora", cartelera: "Cartelera Viva", experiencias: "Editar experiencias" };
function viewFromHash(hash: string): CampusView {
  if (hash === "#retos" || hash === "#registro-reto") return "retos";
  return hash === "#experiencias" ? "experiencias" : "inicio";
}

type Role = "editor" | "architect";
type ExperienceSummary = { slug: string; name: string; kind: CampusExperienceKind; access: CampusAccessMode; status: "draft" | "published"; path: string; managed: boolean };
const cloneDefault = () => structuredClone(DEFAULT_CAMPUS_EXPERIENCE);
const blockNames = { text: "Texto", image: "Imagen", video: "Video", audio: "Audio", download: "Descargable", prompt: "Consigna" } as const;

export default function CampusAdmin() {
  const [role, setRole] = useState<Role | null>(null), [ready, setReady] = useState(false);
  const [password, setPassword] = useState(""), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const [view, setView] = useState<CampusView>("inicio");
  const [showPreview, setShowPreview] = useState(false);
  const [help, setHelp] = useState<CampusHelp | null>(null);
  useEffect(() => {
    if (!help) return;
    const frame = requestAnimationFrame(() => document.getElementById("campus-inline-help")?.focus());
    const escapeHelp = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setHelp(null);
      document.getElementById("campus-help-" + help)?.focus();
    };
    window.addEventListener("keydown", escapeHelp);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", escapeHelp); };
  }, [help]);
  const closeHelp = () => {
    const current = help;
    setHelp(null);
    if (current) document.getElementById("campus-help-" + current)?.focus();
  };
  const helpButton = (key: CampusHelp) => <button id={"campus-help-" + key} className="campus-hub-ask" type="button" aria-label={"Ayuda: " + helpTitle[key]} aria-expanded={help === key} aria-controls={help === key ? "campus-inline-help" : undefined} onClick={() => help === key ? closeHelp() : setHelp(key)}>?</button>;
  useEffect(() => {
    const syncView = () => {
      setView(viewFromHash(window.location.hash));
      setHelp(null);
      if (window.location.hash !== "#registro-reto") window.scrollTo(0, 0);
    };
    syncView();
    window.addEventListener("hashchange", syncView);
    return () => window.removeEventListener("hashchange", syncView);
  }, []);
  const [loginPending, setLoginPending] = useState(false);
  const [saving, setSaving] = useState(false), [uploading, setUploading] = useState(false), [storageReady, setStorageReady] = useState(false);
  const [lang, setLang] = useState<CampusLanguage>("es"), [active, setActive] = useState(0);
  const [content, setContent] = useState<CampusExperience>(cloneDefault);
  const [experiences, setExperiences] = useState<ExperienceSummary[]>([]), [selectedSlug, setSelectedSlug] = useState("principios-universales"), [creating, setCreating] = useState(false);
  const [newExperience, setNewExperience] = useState({ name: "", slug: "", kind: "course" as CampusExperienceKind, access: "key" as CampusAccessMode });

  const loadExperiences = async () => {
    const response = await fetch("/api/campus/experiences", { cache: "no-store" });
    if (response.ok) setExperiences((await response.json()).experiences);
  };
  const loadDraft = async (slug = selectedSlug) => {
    const response = await fetch(`/api/campus/content?state=draft&slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json(); setContent(data.content); setStorageReady(data.storageReady); setSelectedSlug(slug); setActive(0);
  };
  useEffect(() => {
    fetch("/api/admin-campus/session", { cache: "no-store" }).then(r=>r.json()).then(async data=>{
      setRole(data.role ?? null);
      if(data.role) await Promise.all([loadExperiences(),loadDraft("principios-universales")]);
    }).catch(()=>setError("No pudimos comprobar tu sesión. Podés intentar entrar de nuevo.")).finally(()=>setReady(true));
  }, []);
  const login = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!password || loginPending) return;
    setError(""); setLoginPending(true);
    try {
      const response = await fetch("/api/admin-campus/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok) { setError(data.error || "No pudimos comprobar la clave."); return; }
      setRole(data.role); setPassword("");
      await Promise.all([loadExperiences(), loadDraft("principios-universales")]);
    } catch { setError("No se pudo conectar. Volvé a intentar."); }
    finally { setLoginPending(false); }
  };
  const logout = async () => { await fetch("/api/admin-campus/session", { method: "DELETE" }); setRole(null); };
  const locale = content.locales[lang], stage = locale.stages[active] || locale.stages[0];
  const updateLocale = (patch: Partial<typeof locale>) => setContent(current => ({ ...current, locales: { ...current.locales, [lang]: { ...current.locales[lang], ...patch } } }));
  const updateStage = (patch: Partial<CampusStage>) => updateLocale({ stages: locale.stages.map((item, index) => index === active ? { ...item, ...patch } : item) });
  const updateBlock = (index: number, patch: Partial<CampusBlock>) => updateStage({ blocks: stage.blocks.map((block, blockIndex) => blockIndex === index ? { ...block, ...patch } : block) });
  const addBlock = (type: CampusBlock["type"]) => updateStage({ blocks: [...stage.blocks, { id: crypto.randomUUID(), type, content: "", url: "" }] });
  const moveBlock = (index: number, direction: number) => {
    const to = index + direction; if (to < 0 || to >= stage.blocks.length) return;
    const blocks = [...stage.blocks]; [blocks[index], blocks[to]] = [blocks[to], blocks[index]]; updateStage({ blocks });
  };
  const addStage = () => {
    if (role !== "architect") return;
    const id = `etapa-${Date.now()}`, blank = (name: string): CampusStage => ({ id, name, label: "", title: "", body: "", mediaUrl: "", blocks: [] });
    setContent(current => ({ ...current, locales: { es: { ...current.locales.es, stages: [...current.locales.es.stages, blank("Nueva etapa")] }, en: { ...current.locales.en, stages: [...current.locales.en.stages, blank("New stage")] } } }));
    setActive(content.locales.es.stages.length);
  };
  const move = (direction: number) => {
    if (role !== "architect") return;
    const to = active + direction; if (to < 0 || to >= locale.stages.length) return;
    setContent(current => ({ ...current, locales: Object.fromEntries((Object.keys(current.locales) as CampusLanguage[]).map(key => { const list = [...current.locales[key].stages]; [list[active], list[to]] = [list[to], list[active]]; return [key, { ...current.locales[key], stages: list }]; })) as CampusExperience["locales"] })); setActive(to);
  };
  const removeStage = () => {
    if (role !== "architect" || locale.stages.length <= 1) return;
    const stageId = locale.stages[active]?.id, stageName = locale.stages[active]?.name || "esta etapa";
    if (!window.confirm(`¿Eliminar “${stageName}” en español e inglés? El cambio recién será visible cuando publiques.`)) return;
    setContent(current => ({ ...current, locales: Object.fromEntries((Object.keys(current.locales) as CampusLanguage[]).map(key => [key, { ...current.locales[key], stages: current.locales[key].stages.filter(item => item.id !== stageId) }])) as CampusExperience["locales"] }));
    setActive(current => Math.max(0, Math.min(current - 1, locale.stages.length - 2)));
    setNotice("Etapa eliminada del borrador. Guardá o publicá para confirmar el cambio.");
  };
  const duplicateStage = () => {
    if (role !== "architect") return;
    const id = `etapa-${Date.now()}`;
    setContent(current => ({ ...current, locales: Object.fromEntries((Object.keys(current.locales) as CampusLanguage[]).map(key => { const stages = [...current.locales[key].stages], source = stages[active]; stages.splice(active + 1, 0, { ...structuredClone(source), id, name: `${source.name}${key === "es" ? " · copia" : " · copy"}`, blocks: source.blocks.map(block => ({ ...block, id: crypto.randomUUID() })) }); return [key, { ...current.locales[key], stages }]; })) as CampusExperience["locales"] }));
    setActive(active + 1); setNotice("Etapa duplicada en español e inglés. Ya podés editarla.");
  };
  const save = async (action: "draft" | "publish") => {
    setSaving(true); setNotice(""); setError("");
    const response = await fetch("/api/campus/content", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ content, action }) });
    const data = await response.json(); setSaving(false); if (!response.ok) return setError(data.error);
    setContent(data.content); setNotice(action === "publish" ? "Publicado en el Campus." : "Borrador guardado.");
    if (action === "publish") {
      setExperiences(items => items.map(item => item.slug === content.slug ? { ...item, status: "published" } : item));
      await fetch("/api/campus/experiences", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: content.slug, status: "published" }) });
    }
  };
  const createExperience = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true); setError("");
    const response = await fetch("/api/campus/experiences", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(newExperience) });
    const data = await response.json(); setSaving(false);
    if (!response.ok) return setError(data.error || "No se pudo crear la experiencia.");
    setExperiences(items => [...items, data.summary]); setContent(data.experience); setSelectedSlug(data.summary.slug); setActive(0); setCreating(false);
    setNewExperience({ name: "", slug: "", kind: "course", access: "key" }); setNotice("Experiencia creada como borrador. Ya podés construirla.");
  };
  const uploadFile = async (event: React.ChangeEvent<HTMLInputElement>, onUploaded: (url: string) => void, success: string) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true); setNotice(""); setError("");
    const body = new FormData(); body.append("file", file);
    try {
      const response = await fetch("/api/campus/media", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) setError(data.error || "No se pudo subir el archivo.");
      else { onUploaded(data.url); setNotice(success); }
    } catch { setError("No se pudo completar la subida. Intentá nuevamente."); }
    finally { setUploading(false); event.target.value = ""; }
  };
  const uploadMedia = (event: React.ChangeEvent<HTMLInputElement>) => uploadFile(event, url => updateStage({ mediaUrl: url }), "Archivo subido y conectado a esta etapa. Guardá o publicá para conservarlo.");
  const uploadBlockMedia = (index: number, event: React.ChangeEvent<HTMLInputElement>) => uploadFile(event, url => updateBlock(index, { url }), "Archivo subido y conectado al bloque. Guardá o publicá para conservarlo.");

  if (!ready || !role) return <CampusSignIn password={password} onPassword={setPassword} onSubmit={login} checking={!ready} pending={loginPending} error={error}/>;

  const selectedExperience = experiences.find(item => item.slug === selectedSlug);
  return <main className="campus-admin campus-hub">
    <style>{campusHubStyles}</style>
    <header className="campus-hub-top">
      <div><Image src="/pulsus-fractum-shield-v6-warm.png" alt="" width={48} height={48} className="campus-hub-seal"/><p><b>Campus · Escuela de Metalquimia</b><small>Administración · {role === "architect" ? "Arquitecta" : "Editor"}</small></p></div>
      <button onClick={logout}>Cerrar sesión</button>
    </header>
    <nav className="campus-hub-nav" aria-label="Secciones del Campus">
      <span className="campus-hub-nav-item"><a href="#inicio" aria-current={view === "inicio" ? "page" : undefined}>Inicio</a>{helpButton("inicio")}</span>
      <span className="campus-hub-nav-item"><a href="#retos" aria-current={view === "retos" ? "page" : undefined}>Retos del Ágora</a>{helpButton("retos")}</span>
      <span className="campus-hub-nav-item"><a href={BOARD}>Cartelera Viva ↗</a>{helpButton("cartelera")}</span>
      <span className="campus-hub-nav-item"><a href="#experiencias" aria-current={view === "experiencias" ? "page" : undefined}>Editar experiencias</a>{helpButton("experiencias")}</span>
    </nav>
    {help && <section className="campus-hub-help-card" id="campus-inline-help" tabIndex={-1} aria-labelledby="campus-help-heading">
      <div className="campus-hub-help-head"><div><p className="campus-hub-kicker">Guía rápida del Campus</p><h2 id="campus-help-heading">{helpTitle[help]}</h2></div><button type="button" onClick={closeHelp}>Cerrar ayuda</button></div>
      {help === "inicio" && <p>Usá <strong>Cartelera Viva</strong> para recorrer la Escuela tal como la ven los participantes. Entrá a <strong>Retos del Ágora</strong> para ir al desafío{role === "architect" ? " o administrar las fichas" : ""}. <strong>Editar experiencias</strong> es para trabajar sobre el contenido.</p>}
      {help === "cartelera" && <p>Abrí la cartelera real y elegí un reto, una práctica o un taller. {role === "architect" ? "La franja Herramientas de Arquitecta aparece solo en tu sesión y no cambia lo que ve un participante. Desde ahí podés volver al panel." : "Ves las mismas experiencias y condiciones de acceso que el público."}</p>}
      {help === "retos" && (role === "architect" ? <><p><strong>Abrir página del desafío</strong> te lleva a la experiencia de participante. <strong>Administrar fichas y cupos</strong> muestra jugadores, avance y pedidos de lugar.</p><p>Si se llenan los cupos, la persona toca <strong>Pedir un lugar</strong>. Su apodo y la fecha aparecen en <strong>Solicitudes de acceso</strong>. No llega un aviso automático. Agregá cupo y avisale por el canal que ya usen para que vuelva a registrarse. Quitar el pedido no le da acceso.</p><a className="campus-hub-exit" href="#registro-reto">Ir al registro del reto →</a></> : <p>Usá <strong>Abrir página del desafío</strong> para ver la guía y el vídeo, o <strong>Entrar al juego</strong> para ir al tablero. Las fichas y los cupos los gestiona Arquitecta.</p>)}
      {help === "experiencias" && <p>Elegí un curso o taller y editá en el idioma que corresponda. Podés revisar la vista previa en vivo. En el celular, tocá <strong>Ver cambios</strong>. <strong>Guardar borrador</strong> conserva tu trabajo sin cambiar la página pública. Solo <strong>Publicar</strong> hace visible el cambio.</p>}
    </section>}


    {view === "inicio" && <section className="campus-hub-body" aria-labelledby="campus-view-heading">
      <div className="campus-hub-hero"><p className="campus-hub-kicker">Pulsus Fractum</p><h1 id="campus-view-heading">Panel del Campus</h1><p>Abrí la Cartelera para recorrer la Escuela tal como la ven los participantes. Las herramientas de administración están en accesos separados.</p></div>
      <div className="campus-hub-cards">
        <article className="campus-hub-card campus-hub-card-featured"><p className="campus-hub-kicker">Entrada a la Escuela</p><h2>Cartelera Viva</h2><p>Entrá a la cartelera real: explorá retos, prácticas y talleres. Si estás como Arquitecta, vas a ver también tus accesos de gestión.</p><div className="campus-hub-actions"><a className="campus-hub-primary" href={BOARD}>Abrir Cartelera Viva <span aria-hidden="true">↗</span></a></div></article>
        <article className="campus-hub-card"><p className="campus-hub-kicker">Ágora · Magia para Atrevidos</p><h2>Retos del Ágora</h2><p>Encontrá el desafío, el tablero del juego y {role === "architect" ? "la administración de fichas y cupos." : "el acceso que usan los participantes."}</p><div className="campus-hub-actions"><a className="campus-hub-link" href="#retos">Ir a Retos del Ágora <span aria-hidden="true">→</span></a></div></article>
        <article className="campus-hub-card"><p className="campus-hub-kicker">Escuela · Contenido</p><h2>Editar experiencias</h2><p>Elegí un curso o taller, editá su contenido y revisá el borrador antes de publicar.</p><div className="campus-hub-actions"><a className="campus-hub-link" href="#experiencias">Abrir el editor <span aria-hidden="true">→</span></a></div></article>
      </div>
      <a className="campus-hub-exit" href={"https://www.rociodopazo.com" + ACADEMY}>Ver la Escuela pública ↗</a>
    </section>}

    {view === "retos" && <section className="campus-hub-body" aria-labelledby="campus-view-heading">
      <div className="campus-hub-hero"><p className="campus-hub-kicker">Ágora · Magia para Atrevidos</p><h1 id="campus-view-heading">Retos del Ágora</h1><p>Elegí si querés ver el reto como participante o administrarlo desde el Campus.</p></div>
      <article className="campus-hub-card campus-hub-challenge">
        <p className="campus-hub-kicker">Desafío · 27 días</p><h2>Dale la espalda a tu realidad 2027</h2><p>Un día del otro lado. Encontrá la guía y el video en la página del desafío, o entrá al tablero desde el acceso para jugadores.</p>
        <div className="campus-hub-actions">
          <a className="campus-hub-primary" href={CHALLENGE}>Abrir página del desafío <span aria-hidden="true">↗</span></a>
          <a className="campus-hub-link" href={CHALLENGE + "/jugar/?lang=es"}>Entrar al juego <span aria-hidden="true">↗</span></a>
          {role === "architect" && <a className="campus-hub-link" href="#registro-reto">Administrar fichas y cupos <span aria-hidden="true">↓</span></a>}
        </div>
        <small className="campus-hub-help">El juego conserva el acceso de participante. Tu sesión de administración no te crea una ficha.</small>
      </article>
      {role === "architect" && <div className="campus-hub-roster"><ChallengeRoster /></div>}
    </section>}

    {view === "experiencias" && <>
      <section className="campus-hub-body campus-hub-editor-heading" aria-labelledby="campus-view-heading"><div className="campus-hub-hero"><p className="campus-hub-kicker">Escuela · Contenido</p><h1 id="campus-view-heading">Editar experiencias</h1><p>Elegí qué experiencia editar. Guardar un borrador no modifica lo que ve el público.</p><div className="campus-hub-actions">{selectedExperience && <a className="campus-hub-link" href={selectedExperience.path} target="_blank" rel="noreferrer">Ver experiencia publicada ↗</a>}</div></div></section>
      <div className="campus-admin-shell">
    <aside aria-label="Experiencia para editar"><p>Catálogo de la Escuela</p><h2>Elegí una experiencia</h2>{experiences.map(item => item.managed ? <button key={item.slug} className={selectedSlug === item.slug ? "is-selected" : ""} onClick={() => loadDraft(item.slug)}>{item.name}<small>{item.status === "published" ? "Publicada" : "Borrador"} · {item.kind}</small></button> : <a key={item.slug} className="campus-static-experience" href={item.path} target="_blank">{item.name}<small>Experiencia existente ↗</small></a>)}{role === "architect" && <button onClick={() => setCreating(true)}>＋ Nueva experiencia</button>}<hr/><div className="campus-role"><span>{role === "architect" ? "Arquitecta" : "Editor"}</span><small>{role === "architect" ? "Contenido y estructura" : "Contenido"}</small></div></aside>
    <section className="campus-admin-editor">{creating && <form className="campus-create-experience" onSubmit={createExperience}><header><div><small>Nueva experiencia</small><h2>Creá la puerta y después construí su recorrido.</h2></div><button type="button" onClick={() => setCreating(false)}>Cerrar</button></header><label>Nombre<input required value={newExperience.name} onChange={event => setNewExperience(current => ({ ...current, name: event.target.value, slug: current.slug || event.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }))}/></label><label>Dirección<input required value={newExperience.slug} onChange={event => setNewExperience(current => ({ ...current, slug: event.target.value }))}/></label><label>Formato<select value={newExperience.kind} onChange={event => setNewExperience(current => ({ ...current, kind: event.target.value as CampusExperienceKind }))}><option value="workshop">Taller</option><option value="course">Curso</option><option value="class">Clase</option><option value="encounter">Encuentro</option></select></label><label>Acceso<select value={newExperience.access} onChange={event => setNewExperience(current => ({ ...current, access: event.target.value as CampusAccessMode }))}><option value="open">Abierto</option><option value="key">Con clave</option><option value="enrollment">Solo cursantes</option></select></label><button className="primary" disabled={saving}>Crear experiencia</button></form>}<div className="campus-admin-toolbar"><div><span>{storageReady ? "Almacenamiento conectado" : "Falta conectar almacenamiento"}</span><b>{notice || "Los cambios se previsualizan antes de publicar."}</b>{error && <small className="is-error">{error}</small>}</div><button disabled={saving} onClick={() => save("draft")}>{saving ? "Guardando…" : "Guardar borrador"}</button>{selectedExperience && <a className="campus-preview-link" href={`${selectedExperience.path}?preview=draft`} target="_blank" rel="noreferrer">Abrir borrador guardado ↗</a>}<button disabled={saving} className="primary" onClick={() => save("publish")}>Publicar</button></div>{role === "architect" && <div className="campus-experience-settings"><label>Nombre interno<input value={content.name || ""} onChange={event => setContent(current => ({ ...current, name: event.target.value }))}/></label><label>Formato<select value={content.kind || "course"} onChange={event => setContent(current => ({ ...current, kind: event.target.value as CampusExperienceKind }))}><option value="workshop">Taller</option><option value="course">Curso</option><option value="class">Clase</option><option value="encounter">Encuentro</option></select></label><label>Acceso<select value={content.access || "key"} onChange={event => setContent(current => ({ ...current, access: event.target.value as CampusAccessMode }))}><option value="open">Abierto</option><option value="key">Con clave</option><option value="enrollment">Solo cursantes</option></select></label><label>Grado<input type="number" min="0" max="9" value={content.grade || 0} onChange={event => setContent(current => ({ ...current, grade: Number(event.target.value) }))}/></label><label>Imagen de portada<input value={content.coverUrl || ""} onChange={event => setContent(current => ({ ...current, coverUrl: event.target.value }))} placeholder="Enlace de imagen"/></label></div>}<div className="campus-hub-preview-toggle" role="group" aria-label="Cambiar entre el editor y la vista previa"><button type="button" aria-pressed={!showPreview} onClick={() => setShowPreview(false)}>Editar</button><button type="button" aria-pressed={showPreview} onClick={() => setShowPreview(true)}>Ver cambios</button></div><div className={`campus-admin-grid${showPreview ? " campus-hub-show-preview" : ""}`}>
      <div className="campus-structure"><div className="panel-title"><p>Estructura</p>{role === "architect" && <button onClick={addStage}>＋ Etapa</button>}</div>{locale.stages.map((item, index) => <button key={item.id} className={active === index ? "active" : ""} onClick={() => setActive(index)}><em>{String(index + 1).padStart(2, "0")}</em><span>{item.name}</span><i aria-hidden="true">›</i></button>)}{role === "architect" && <div className="reorder"><button disabled={active === 0} onClick={() => move(-1)}>↑ Subir</button><button disabled={active === locale.stages.length - 1} onClick={() => move(1)}>↓ Bajar</button></div>}</div>
      <div className="campus-fields"><p className="panel-kicker">Contenido · {lang.toUpperCase()} <button onClick={() => setLang(lang === "es" ? "en" : "es")}>Editar {lang === "es" ? "EN" : "ES"}</button></p>{role === "architect" && <div className="campus-stage-actions"><span>Etapa seleccionada: <b>{stage.name}</b></span><button onClick={duplicateStage}>Duplicar</button><button className="danger" disabled={locale.stages.length <= 1} onClick={removeStage}>Eliminar etapa</button></div>}<label>Antetítulo del taller<input value={locale.eyebrow} onChange={event => updateLocale({ eyebrow: event.target.value })} /></label><label>Título principal<input value={locale.hero} onChange={event => updateLocale({ hero: event.target.value })} /></label><label>Subtítulo<input value={locale.subtitle} onChange={event => updateLocale({ subtitle: event.target.value })} /></label><hr/><label>Nombre de la etapa<input value={stage.name} onChange={event => updateStage({ name: event.target.value })} /></label><label>Rótulo y duración<input value={stage.label} onChange={event => updateStage({ label: event.target.value })} /></label><label>Título de la etapa<input value={stage.title} onChange={event => updateStage({ title: event.target.value })} /></label><label>Texto<textarea value={stage.body} onChange={event => updateStage({ body: event.target.value })} /></label><div className="campus-media"><p>Imagen, video o media</p><div><input value={stage.mediaUrl} onChange={event => updateStage({ mediaUrl: event.target.value })} placeholder="Pegá un enlace a YouTube, Vimeo, imagen o audio"/><label className={`campus-upload-button ${uploading || !storageReady ? "is-disabled" : ""}`}><input type="file" accept="image/*,audio/*,application/pdf" disabled={uploading || !storageReady} onChange={uploadMedia}/>{uploading ? "Subiendo…" : "＋ Subir archivo"}</label></div><small>Imágenes, audios y PDF de hasta 4 MB. Para videos, pegá un enlace de YouTube o Vimeo.</small></div><div className="campus-blocks"><p>Agregar bloque</p><div>{(Object.keys(blockNames) as CampusBlock["type"][]).map(type => <button key={type} onClick={() => addBlock(type)}>＋ {blockNames[type]}</button>)}</div></div>{stage.blocks.map((block, index) => <div className="campus-block-editor" key={block.id}><p><select aria-label="Tipo de bloque" value={block.type} onChange={event => updateBlock(index, { type: event.target.value as CampusBlock["type"] })}>{(Object.keys(blockNames) as CampusBlock["type"][]).map(type => <option key={type} value={type}>{blockNames[type]}</option>)}</select><span><button disabled={index === 0} onClick={() => moveBlock(index, -1)}>↑</button><button disabled={index === stage.blocks.length - 1} onClick={() => moveBlock(index, 1)}>↓</button><button className="danger" onClick={() => updateStage({ blocks: stage.blocks.filter((_, blockIndex) => blockIndex !== index) })}>Quitar</button></span></p><textarea value={block.content} onChange={event => updateBlock(index, { content: event.target.value })} placeholder="Contenido del bloque"/>{block.type !== "text" && block.type !== "prompt" && <div className="campus-block-media"><input value={block.url || ""} onChange={event => updateBlock(index, { url: event.target.value })} placeholder="Enlace del recurso"/><label className={`campus-upload-button ${uploading || !storageReady || block.type === "video" ? "is-disabled" : ""}`}><input type="file" accept={block.type === "image" ? "image/*" : block.type === "audio" ? "audio/*" : "application/pdf,image/*,audio/*"} disabled={uploading || !storageReady || block.type === "video"} onChange={event => uploadBlockMedia(index, event)}/>{block.type === "video" ? "Usar enlace" : uploading ? "Subiendo…" : "＋ Subir"}</label></div>}</div>)}</div>
      <aside className="campus-preview" aria-label="Vista previa en vivo"><p>Vista previa en vivo</p><small>Se actualiza con lo que escribís. Todavía no es público.</small><article><small>{locale.eyebrow}</small><h2>{locale.hero}</h2><blockquote>{locale.subtitle}</blockquote><h3>{String(active + 1).padStart(2, "0")} · {stage.name}</h3>{stage.label && <p>{stage.label}</p>}<b>{stage.title}</b><AdminMediaPreview url={stage.mediaUrl}/><p>{stage.body}</p>{stage.blocks.map(block => <p key={block.id}><small>{blockNames[block.type]}</small><br/>{block.content}</p>)}{stage.blocks.filter(block => block.url && block.type !== "text" && block.type !== "prompt").map(block => <AdminMediaPreview key={block.id} url={block.url || ""}/>)}</article><small>{storageReady ? "Guardar conserva el borrador. Publicar actualiza la experiencia visible." : "La interfaz está preparada; falta crear el almacén de Vercel para activar Guardar y Publicar."}</small></aside>
    </div></section></div></>}
  </main>;
}

function AdminMediaPreview({ url }: { url: string }) {
  if (!url) return <div className="preview-media">＋ MEDIA</div>;
  let decoded = url.toLowerCase();
  try { decoded = decodeURIComponent(url).toLowerCase(); } catch { /* Keep the original URL when it contains a literal percent sign. */ }
  if (/\.(png|jpe?g|webp|gif|avif|svg)(?:\?|$)/.test(decoded)) return <div className="preview-media has-media"><img src={url} alt="Vista previa del material" /></div>;
  if (/\.(mp3|wav|ogg|m4a|aac)(?:\?|$)/.test(decoded)) return <div className="preview-media has-media"><audio controls src={url} /></div>;
  if (/\.pdf(?:\?|$)/.test(decoded)) return <div className="preview-media has-media"><iframe src={url} title="Vista previa del documento" /></div>;
  return <div className="preview-media">MEDIA CONECTADA</div>;
}

const campusHubStyles = ".campus-hub{--hub-ink:#140b1a;--hub-text:#efe2e6;--hub-muted:#d7c5dc;--hub-gold:#e5cfc5;--hub-pink:#efafd3;background:radial-gradient(ellipse at 8% 2%,#3a1c3b 0,transparent 43%),radial-gradient(ellipse at 100% 7%,#2b1940 0,transparent 47%),#110817;color:var(--hub-text);font-family:system-ui,sans-serif}\n.campus-hub>header.campus-hub-top{height:auto;min-height:72px;gap:12px;padding:12px clamp(14px,4vw,40px);background:#190e20;color:var(--hub-text)}\n.campus-hub>header>div{min-width:0}.campus-hub .campus-hub-seal{flex:none;object-fit:contain}.campus-hub>header small{color:#dbbedb;line-height:1.4}.campus-hub>header>button{min-height:44px;flex:none;font-size:.85rem;color:var(--hub-gold)}\n.campus-hub-nav{display:flex;flex-wrap:wrap;gap:8px;padding:12px clamp(14px,4vw,40px);background:#180d1f;border-bottom:1px solid #765e48}\n.campus-hub-nav a,.campus-hub-actions a{display:inline-flex;gap:.45em;align-items:center;min-height:44px;padding:8px 13px;border:1px solid transparent;border-radius:10px;color:var(--hub-gold);font-size:.91rem;line-height:1.3;font-weight:700;text-decoration:none}\n.campus-hub-nav a:hover,.campus-hub-actions .campus-hub-link:hover{background:#3b2143;border-color:#91775b}.campus-hub-nav a[aria-current=\"page\"]{background:#3c2340;color:#f6dcec;border-color:#ba83a6}\n.campus-hub a:focus-visible,.campus-hub button:focus-visible,.campus-hub summary:focus-visible{outline:2px solid #e6b6de;outline-offset:3px}\n.campus-hub-body{width:min(100%,1216px);margin-inline:auto;padding:clamp(20px,4vw,49px) clamp(14px,4vw,32px) 46px}\n.campus-hub-hero{max-width:780px;margin:0 0 24px}.campus-hub-hero h1,.campus-hub-card h2{color:var(--hub-gold);font:600 clamp(2.2rem,5.2vw,4rem)/1 'Cormorant Garamond',Georgia,serif;margin:0 0 .45em;letter-spacing:-.018em}\n.campus-hub-hero p:not(.campus-hub-kicker),.campus-hub-card p:not(.campus-hub-kicker){color:var(--hub-muted);line-height:1.54;margin:0 0 .8rem;max-width:70ch}.campus-hub-kicker{margin:0 0 .76rem;color:var(--hub-pink);text-transform:uppercase;font-size:.73rem;font-weight:750;letter-spacing:.12em}\n.campus-hub-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.campus-hub-card{min-width:0;border:1px solid #7c6350;border-radius:17px;background:linear-gradient(132deg,#2e1832,#1e1228);padding:clamp(17px,3vw,29px)}.campus-hub-card h2{font-size:clamp(1.9rem,3.6vw,2.75rem);margin-bottom:.3em}\n.campus-hub-card-featured{grid-column:1/-1;background:radial-gradient(ellipse at 85% 18%,#653354b8,transparent 60%),linear-gradient(130deg,#3c2443,#211326)}\n.campus-hub-actions{display:flex;flex-wrap:wrap;gap:9px}.campus-hub-actions .campus-hub-link{border-color:#856276;background:#28182e}\n.campus-hub-actions .campus-hub-primary{position:relative;isolation:isolate;overflow:hidden;color:#f5e8ee;border-color:#ad8875;background:linear-gradient(113deg,#352035 0%,#563349 49%,#40243b 100%);box-shadow:inset 0 1px #d7ab8b53}\n.campus-hub-primary::before{content:\"\";position:absolute;z-index:-1;inset:0;pointer-events:none;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\");mix-blend-mode:overlay;opacity:.26}\n.campus-hub-primary:hover{filter:brightness(1.1)}.campus-hub-exit{display:inline-flex;align-items:center;min-height:44px;margin-top:14px;color:var(--hub-gold);text-underline-offset:3px}\n.campus-hub-help{display:block;color:var(--hub-muted);margin-top:13px;line-height:1.5}.campus-hub-roster{margin-top:17px;border:1px solid #7c6350;border-radius:16px;background:#22152b;overflow:hidden}.campus-hub-roster .campus-admin-toolbar{color:var(--hub-text);min-width:0}.campus-hub-roster .campus-admin-toolbar b{color:var(--hub-text);font-size:1rem}.campus-hub-roster .campus-admin-toolbar small{color:var(--hub-muted)}.campus-hub-roster summary{cursor:pointer;min-height:44px;display:list-item;line-height:44px;color:var(--hub-gold);font-weight:650}.campus-hub-roster input,.campus-hub-roster select{display:block;min-width:0;max-width:100%;min-height:42px;border:1px solid #937699;border-radius:8px;background:#180d21;color:var(--hub-text);padding:.35rem .55rem;font-size:16px}.campus-hub-roster input[type=number]{width:7rem}\n.campus-hub-editor-heading{padding-bottom:2px}.campus-hub .campus-admin-shell>aside h2{margin:.25em 0 .65em;font-size:1.7rem}.campus-hub .campus-admin-shell>aside button small{color:#c6b4cc}.campus-hub .campus-admin-toolbar b{color:#c9b5ca}\n@media(max-width:760px){.campus-hub .campus-admin-shell>aside{display:block;border-right:0;border-bottom:1px solid #5f4b53;padding:14px}.campus-hub-cards{grid-template-columns:minmax(0,1fr)}.campus-hub .campus-admin-toolbar{padding-inline:13px}.campus-hub>header>div{gap:6px}.campus-hub .campus-hub-seal{width:38px;height:38px}}\n@media(max-width:390px){.campus-hub>header>button{padding:6px 8px;font-size:.75rem}.campus-hub-nav{gap:4px}.campus-hub-nav a{padding-inline:8px}}\n\n.campus-hub-preview-toggle{display:none}.campus-hub .campus-preview>small{color:var(--hub-muted);margin:0 0 10px}.campus-hub .campus-preview article{margin-bottom:14px}.campus-hub .campus-preview article h2{overflow-wrap:anywhere}\n@media(min-width:1101px){.campus-hub .campus-admin-grid{grid-template-columns:minmax(145px,.68fr) minmax(245px,1.55fr) minmax(220px,1.24fr)}.campus-hub .campus-preview{position:sticky;align-self:start;top:16px;max-height:calc(100dvh - 32px);overflow:auto}}\n@media(max-width:1100px){.campus-hub-preview-toggle{display:flex;gap:8px;position:sticky;top:0;z-index:2;background:#1e1226;padding:9px 13px;border-block:1px solid #765e48}.campus-hub-preview-toggle button{min-height:44px}.campus-hub-preview-toggle button[aria-pressed=true]{color:#f6dcec;background:#3c2340;border-color:#ba83a6}.campus-hub .campus-admin-grid:not(.campus-hub-show-preview) .campus-preview{display:none}.campus-hub .campus-hub-show-preview>.campus-fields,.campus-hub .campus-hub-show-preview>.campus-structure{display:none}}\n\n.campus-hub-nav-item{display:inline-flex;align-items:center;gap:1px;max-width:100%}.campus-hub .campus-hub-ask{box-sizing:border-box;display:inline-grid;place-items:center;min-width:44px;min-height:44px;border:1px solid transparent;border-radius:10px;background:transparent;color:#f1c2df;padding:0;font:750 .9rem/1 system-ui,sans-serif}.campus-hub .campus-hub-ask:hover,.campus-hub .campus-hub-ask[aria-expanded=true]{background:#4d2d45;border-color:#a97d9f}.campus-hub-ask:focus-visible{outline-offset:-3px!important}\n.campus-hub-help-card{width:min(calc(100% - 28px),1120px);margin:13px auto 0;padding:clamp(14px,3vw,24px);border:1px solid #a17a91;border-radius:15px;background:#2b1b32;color:#f2e4ef;overflow-wrap:anywhere}.campus-hub-help-card:focus-visible{outline:2px solid #d7a7ca;outline-offset:2px}.campus-hub-help-head{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px}.campus-hub-help-head h2{font:650 1.58rem/1.1 Georgia,serif;margin:0 0 .4em;color:#f1d8e8}.campus-hub-help-head .campus-hub-kicker{margin-bottom:.4em}.campus-hub-help-head button{min-height:44px}.campus-hub-help-card>p{max-width:89ch;line-height:1.5;margin:.4em 0 .65em}.campus-hub-help-card .campus-hub-exit{margin:0;color:#f0c5df}\n.campus-hub .campus-admin-toolbar button.primary,.campus-hub .campus-create-experience button.primary{background:linear-gradient(112deg,#3f2338,#67445a,#492e47);border-color:#ad8875;color:#f8e7f0}.campus-hub .campus-admin-toolbar .campus-preview-link,.campus-hub .campus-static-experience{color:#dfbbd2}.campus-hub-roster .campus-roster-requests p{line-height:1.48;margin:.15rem 0 .7rem;max-width:72ch;color:var(--hub-muted)}\n";
