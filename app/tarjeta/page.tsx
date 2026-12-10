import type { Metadata } from "next";
import Image from "next/image";
import { PERSONAL_EMAIL } from "../lib/contact";
import styles from "./tarjeta.module.css";

export const metadata: Metadata = {
  title: "Tarjeta personal · Rocío Dopazo",
  description: "Guardá el contacto de Rocío Dopazo y explorá sus obras, MPA y EgoSUM.",
  alternates: { canonical: "https://www.rociodopazo.com/tarjeta" },
};

const destinos = [
  { href: "/obras", title: "Obras", sub: "Libros, arte y proyectos" },
  { href: "/mpa", title: "Magia para Atrevidos", sub: "Experiencias y creaciones MPA" },
  { href: "/mpa/ego-sum", title: "EgoSUM", sub: "Escuela de Metalkimia" },
];

export default function TarjetaPersonal() {
  return (
    <main className={styles.screen}>
      <article className={styles.card} aria-labelledby="rocio-personal-name">
        <Image className={styles.symbol} src="/RD_Brillante_Web.webp" width={1600} height={1293} alt="" unoptimized priority />
        <p className={styles.eyebrow}>Tarjeta personal</p>
        <h1 id="rocio-personal-name">Rocío Dopazo</h1>
        <p className={styles.bio}>Autora, artista y creadora de Magia para Atrevidos.</p>
        <div className={styles.actions}>
          <a href="/tarjeta/contacto.vcf">Guardar contacto</a>
          <a href="/">Visitar mi sitio</a>
        </div>
        <nav aria-label="Obras y proyectos de Rocío Dopazo" className={styles.projects}>
          {destinos.map(({ href, title, sub }) => (
            <a key={href} href={href}><span><strong>{title}</strong><small>{sub}</small></span><span aria-hidden="true">↗</span></a>
          ))}
        </nav>
        <a className={styles.mail} href={`mailto:${PERSONAL_EMAIL}`}>Escribime por correo</a>
      </article>
    </main>
  );
}
