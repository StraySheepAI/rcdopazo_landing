import type { Metadata } from "next";
import Image from "next/image";
import { PERSONAL_EMAIL, PERSONAL_WHATSAPP_URL } from "../lib/contact";
import styles from "./tarjeta.module.css";

export const metadata: Metadata = {
  title: "Tarjeta personal · Rocío Dopazo",
  description: "Guardá el contacto de Rocío Dopazo y explorá sus obras, MPA y EgoSUM.",
  alternates: { canonical: "https://www.rociodopazo.com/tarjeta" },
};

const destinos = [
  { href: "/", title: "Mi web", sub: "Rocío Dopazo · Transformación personal" },
  { href: "https://www.instagram.com/egosumrocio/", title: "EgoSUM", sub: "@egosumrocio" },
  { href: "https://www.instagram.com/magiaparaatrevidos/", title: "Magia para Atrevidos", sub: "@magiaparaatrevidos" },
];

export default function TarjetaPersonal() {
  return (
    <main className={styles.screen}>
      <article className={styles.card} aria-labelledby="rocio-personal-name">
        <Image className={styles.symbol} src="/RD_Brillante_Web.webp" width={1600} height={1293} alt="" unoptimized priority />
        <p className={styles.eyebrow}>Transformación personal</p>
        <h1 id="rocio-personal-name">Rocío Dopazo</h1>
        <p className={styles.bio}>Speaker · Mentora · Autora</p>
        <div className={styles.actions}>
          <a href="/tarjeta/contacto.vcf">Guardar contacto</a>
          <a href={PERSONAL_WHATSAPP_URL}>Escribirme por WhatsApp</a>
        </div>
        <nav aria-label="Obras y proyectos de Rocío Dopazo" className={styles.projects}>
          {destinos.map(({ href, title, sub }) => (
            <a key={href} href={href}><span><strong>{title}</strong><small>{sub}</small></span><span aria-hidden="true">↗</span></a>
          ))}
        </nav>
        <a className={styles.mail} href={`mailto:${PERSONAL_EMAIL}`}>Escribime por correo</a>
        <p className={styles.note}>Al guardar mi contacto, también te llevás mi web y mis redes.</p>
      </article>
    </main>
  );
}
