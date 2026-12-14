import { cookies } from "next/headers";
import Link from "next/link";
import Experiencia from "./Experiencia";
import { copy } from "./contenido";
import { getRetoSecret, hasRetoAccess, retoCookie, retoPath } from "./acceso";
import styles from "../desafios-atrevidos/reto.module.css";

export const metadata = {
  title: "Introducción a los principios universales · Ágora Pulsus",
  description: "Taller gratuito con clave. Una primera práctica sobre Correspondencia y Generación en la Escuela de Metalkimia.",
};
const cartelera = "/mpa/transmuta/pulsus-fractum?entry=mpa#cartelera";

export default async function IntroduccionPrincipios({ searchParams }: { searchParams: Promise<{ clave?: string }> }) {
  const allowed = hasRetoAccess((await cookies()).get(retoCookie)?.value);
  if (allowed) return <Experiencia copy={copy} />;
  const available = !!getRetoSecret();
  const failed = (await searchParams).clave === "incorrecta";
  return (
    <main className={styles.shell}>
      <nav className={styles.nav} aria-label="Navegación del taller">
        <Link href={cartelera}>← Cartelera viva</Link><span>Escuela de Metalkimia</span>
      </nav>
      <section className={styles.hero}>
        <p className={styles.kicker}>Ágora Pulsus · Taller gratuito con clave</p>
        <h1>Introducción a los principios universales</h1>
        <p>Elegí una situación y explorá qué aparece entre sus dos partes. En esta práctica breve vamos a mirar con dos lentes: Correspondencia y Generación.</p>
        <ul className={styles.meta}><li>7 minutos</li><li>Sin experiencia previa</li></ul>
      </section>
      <section className={styles.panel} aria-labelledby="principios-acceso">
        <h2 id="principios-acceso">Entrá con la clave del taller</h2>
        <p id="principios-acceso-nota">{available ? "Usá la clave específica de este taller. No es la del reto." : "El taller es gratuito y requiere su propia clave. El acceso todavía no está habilitado."}</p>
        <form action={retoPath + "/entrar"} method="post">
          <fieldset className={styles.form} disabled={!available} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }} aria-describedby="principios-acceso-nota">
            <label htmlFor="principios-clave">Clave del taller</label>
            <input id="principios-clave" name="clave" type="password" required maxLength={100} autoComplete="current-password" aria-invalid={failed || undefined} aria-describedby={failed ? "principios-error" : undefined} />
            {failed && <p id="principios-error" role="alert">La clave no coincide. Revisala y volvé a intentar.</p>}
            <button className={styles.action} type="submit">{available ? "Entrar al taller →" : "Acceso todavía cerrado"}</button>
          </fieldset>
        </form>
      </section>
    </main>
  );
}
