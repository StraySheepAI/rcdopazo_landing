"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../lib/i18n/LanguageContext";
import { LanguageToggle } from "./LanguageToggle";

type NavLink = { href: string; label: string; logo?: string };
type NavGroup = { label: string; heading?: NavLink; links: NavLink[] };
type NavEntry = { id: string; label: string; href?: string; groups?: NavGroup[]; shop?: boolean };
function StoreGlyph() { return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h14l1.2 12H3.8L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>; }

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [desktopSection, setDesktopSection] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const { t, locale } = useLanguage();
  const es = locale === "es";
  const entries: NavEntry[] = [
    {id:"universe",label:es?"Mi universo":"My universe",groups:[
      {label:"EgoSUM",heading:{href:"/mpa/ego-sum",label:"EgoSUM",logo:"/egosum-simbolo-oro.webp"},links:[
        {href:"/mpa/ego-sum#intervencion-1a1",label:es?"Redirección y reconfiguración 1:1":"1:1 redirection and reconfiguration"},
        {href:"/mpa/transmuta/pulsus-fractum?entry=mpa",label:es?"Escuela de Metalkimia · Pulsus Fractum":"School of Metalkimia · Pulsus Fractum"},
      ]},
      {label:"Magia para Atrevidos",heading:{href:"/mpa",label:"Magia para Atrevidos",logo:"/mpa-simbolo-dorado.webp"},links:[
        {href:"/mpa#experiencias",label:es?"Juegos y experiencias":"Games & experiences"},
        {href:"/mpa/que-es-mpa",label:t.nav.queEsMpa},
        {href:"https://queembolebook.magiaparaatrevidos.com",label:"¡Qué Embole!"},
        {href:"/mpa/enciende-tu-voz",label:"Enciende tu Voz · ETV FLOW"},
        {href:"https://evigilatarot.rociodopazo.com/tarot",label:"Tarot Evigila"},
        {href:"/stray-sheep",label:"Stray Sheep",logo:"/stray-sheep-glasses.png"},
        {href:"/mpa/publishing-house",label:t.nav.mpaPublishingHouse},
      ]},
    ]},
    {id:"consulting",href:"https://consulting.rociodopazo.com/",label:"Consulting"},
    {id:"works",href:"/obras",label:es?"Obras":"Works"},
    {id:"about",label:t.nav.sobreRC,groups:[{label:es?"Sobre R.C.":"About R.C.",links:[
      {href:"/#sobre",label:es?"Sobre mí":"About me"},
      {href:`https://portfolio.rociodopazo.com/?lang=${locale}`,label:es?"Portfolio profesional":"Professional portfolio"},
      {href:"/#contacto",label:t.nav.contacto},
    ]}]},
    {id:"shop",href:"/tienda",label:es?"Tienda":"Shop",shop:true}
  ];
  const closeAll = () => { setMenuOpen(false); setMobileSection(null); setDesktopSection(null); };
  useEffect(() => { document.body.style.overflow=menuOpen?"hidden":""; return ()=>{document.body.style.overflow="";}; },[menuOpen]);
  useEffect(() => {
    const key = (event:KeyboardEvent) => { if(event.key!=="Escape"||(!menuOpen&&!desktopSection)) return; event.preventDefault(); const trigger=header.current?.querySelector<HTMLElement>(menuOpen?".menu-toggle":`#desktop-trigger-${desktopSection}`); closeAll(); trigger?.focus(); };
    const outside = (event:PointerEvent) => { if(!header.current?.contains(event.target as Node))closeAll(); };
    const resize = () => { if(window.innerWidth>860){setMenuOpen(false);setMobileSection(null);}else setDesktopSection(null); };
    document.addEventListener("keydown",key); document.addEventListener("pointerdown",outside); window.addEventListener("resize",resize);
    return ()=>{document.removeEventListener("keydown",key);document.removeEventListener("pointerdown",outside);window.removeEventListener("resize",resize);};
  },[menuOpen,desktopSection]);
  const groupContent = (groups:NavGroup[]) => groups.map(group=><section className="rd-nav-group" key={group.label} aria-label={group.label}>
    {group.heading&&<a className="rd-nav-brand" href={group.heading.href} onClick={closeAll}><Image src={group.heading.logo!} alt="" width={48} height={48}/><span>{group.heading.label}</span><span aria-hidden="true">→</span></a>}
    {group.links.map(item=><a className="rd-nav-child" key={item.href} href={item.href} onClick={closeAll}>{item.logo&&<Image src={item.logo} width={28} height={24} alt=""/>}<span>{item.label}</span>{item.href.startsWith("http")&&<span className="rd-nav-arrow" aria-hidden="true">↗</span>}</a>)}
  </section>);
  return <header ref={header} className="nav-shell">
    <div className="nav-inner">
      <Link className="brand" href="/" aria-label={`${t.nav.inicio} — R.C. Dopazo`} onClick={closeAll}>
        <span style={{display:"block",flexShrink:0,overflow:"hidden",width:"clamp(42px, calc(20vw - 22px), 72px)",aspectRatio:"1600 / 1080"}}><Image className="brand-mark" src="/rd-brand-web-640-v1.webp" alt="" width={1600} height={1293} unoptimized priority/></span><span className="brand-name">R.C. Dopazo</span>
      </Link>
      <nav className="nav-links" aria-label={es?"Navegación principal":"Main navigation"}>
        {entries.map(entry=>entry.groups?<div className="nav-item rd-nav-parent" data-open={desktopSection===entry.id} key={entry.id} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setDesktopSection(null)}}>
          <button type="button" id={`desktop-trigger-${entry.id}`} className="rd-nav-trigger" aria-expanded={desktopSection===entry.id} aria-controls={`desktop-nav-${entry.id}`} onClick={()=>setDesktopSection(value=>value===entry.id?null:entry.id)}>{entry.label}<span aria-hidden="true">⌄</span></button>
          <div id={`desktop-nav-${entry.id}`} className={`nav-dropdown rd-nav-panel${entry.id==="universe"?" rd-nav-panel-universe":""}`} inert={desktopSection!==entry.id}>{groupContent(entry.groups)}</div>
        </div>:<Link key={entry.id} href={entry.href!} className={entry.shop?"nav-store-entry":undefined} onClick={closeAll}>{entry.shop&&<StoreGlyph/>}<span>{entry.label}</span></Link>)}
        <LanguageToggle variant="desktop"/>
      </nav>
      <div className="nav-mobile-tools"><Link href="/tienda" className="rd-mobile-shop" aria-label={es?"Tienda":"Shop"} onClick={closeAll}><StoreGlyph/></Link><LanguageToggle variant="mobile"/>
        <button className={`menu-toggle${menuOpen?" active":""}`} aria-label={menuOpen?t.nav.cerrarMenu:t.nav.abrirMenu} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={()=>{if(menuOpen)setMobileSection(null);setMenuOpen(v=>!v)}}><span/><span/><span/></button>
      </div>
    </div>
    <nav className={`mobile-menu rd-mobile-menu${menuOpen?" open":""}`} id="mobile-menu" inert={!menuOpen} aria-hidden={!menuOpen} aria-label={es?"Navegación móvil":"Mobile navigation"}>
      {entries.map(entry=>entry.groups?<div className={`mobile-nav-group${mobileSection===entry.id?" expanded":""}`} key={entry.id}>
        <button className="mobile-parent rd-mobile-trigger" type="button" aria-expanded={mobileSection===entry.id} aria-controls={`mobile-nav-${entry.id}`} onClick={()=>setMobileSection(value=>value===entry.id?null:entry.id)}><span>{entry.label}</span><span aria-hidden="true" className="mobile-parent-chevron">⌄</span></button>
        <div id={`mobile-nav-${entry.id}`} hidden={mobileSection!==entry.id} className="rd-mobile-children">{groupContent(entry.groups)}</div>
      </div>:<Link key={entry.id} className={entry.shop?"nav-store-entry":"rd-mobile-direct"} href={entry.href!} onClick={closeAll}>{entry.shop&&<StoreGlyph/>}<span>{entry.label}</span><span aria-hidden="true">→</span></Link>)}
    </nav>
  </header>;
}
