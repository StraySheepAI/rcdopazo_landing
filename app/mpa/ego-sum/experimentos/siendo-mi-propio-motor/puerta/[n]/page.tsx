import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "../../laboratorio.module.css";
import { desafio, diaPorNumero, diasDePuerta, puertaAbierta, rutaExperimento, rutaPuerta, totalPuertas } from "../../data";
import { SiteHeader } from "../../../../../../components/SiteHeader";
import { DiaCard, DiaVacio } from "../../DiaCard";
import { SoundToggle } from "../../SoundToggle";

export function generateStaticParams() {
  return Array.from({ length: totalPuertas }, (_, i) => ({ n: String(i + 1).padStart(2, "0") }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }): Promise<Metadata> {
  const { n } = await params;
  return { title: `Puerta ${n} · Siendo mi propio motor — Ego SUM` };
}

export default async function PuertaPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const p = Number(n);
  if (!Number.isInteger(p) || p < 1 || p > totalPuertas) notFound();

  const dias = diasDePuerta(p);
  const contenido = dias.map((d) => diaPorNumero(d));
  const invs = [...new Map(contenido.filter(Boolean).map((d) => [d!.inv.numero, d!.inv])).values()];
  const abierta = puertaAbierta(p);
  const num = String(p).padStart(2, "0");

  return (
    <main className={`destello-page ${styles.scope}`}>
      <div className="destello-stars" aria-hidden="true" />
      <SiteHeader />
      <header className={`destello-header ${styles.subbar}`}>
        <Link href={rutaExperimento}>← Experimento 01</Link>
        <span>Ego SUM · Puerta {num}</span>
        <SoundToggle />
      </header>

      <div className="ego-sum-world">
        <section className={`ego-sum-sequence ${styles.doorHero}`}>
          <span className={`${styles.heroDoor} ${abierta ? styles.doorOpening : ""}`} aria-hidden="true">
            <span className={styles.frame}>
              <span className={styles.light} />
              <span className={styles.leaf}>
                <span className={styles.leafNum}>{num}</span>
                <span className={styles.panel} />
                <span className={styles.panel} />
                <Image src="/ego-sum-seal.png" alt="" width={44} height={44} className={styles.lock} />
              </span>
            </span>
          </span>
          <p className="ego-sum-overline">
            Puerta {num} · Días {dias[0]}–{dias[dias.length - 1]} de {desafio.totalDias}
          </p>
          {invs.length ? (
            invs.map((inv) => (
              <div key={inv.numero}>
                <h1 className={styles.doorTitle}>{inv.pregunta}</h1>
                <p className={styles.meta}>Investigación {inv.numero} · {inv.estado}</p>
              </div>
            ))
          ) : (
            <h1 className={styles.doorTitle}>Esta puerta todavía está cerrada.</h1>
          )}
        </section>

        <section className={styles.investigation}>
          {dias.map((d, i) => {
            const dia = contenido[i];
            return dia ? <DiaCard key={d} d={dia} /> : <DiaVacio key={d} n={d} />;
          })}

          {invs.map((inv) =>
            inv.metabole ? (
              <div key={inv.numero} className={styles.metabole}>
                <p className="ego-sum-overline">Metabole · integrada</p>
                <p>{inv.metabole}</p>
              </div>
            ) : null,
          )}

          {!abierta ? null : (
            <p className={styles.doorsLead}>
              La puerta se va llenando: Evigila, después Lude, después Transmuta. Transmuta puede seguir en
              experimentación hasta integrarse.
            </p>
          )}
        </section>

        <nav className={styles.doorNav} aria-label="Otras puertas">
          {p > 1 ? <Link href={rutaPuerta(p - 1)}>← Puerta {String(p - 1).padStart(2, "0")}</Link> : <span />}
          <Link href={rutaExperimento}>Todas las puertas</Link>
          {p < totalPuertas ? <Link href={rutaPuerta(p + 1)}>Puerta {String(p + 1).padStart(2, "0")} →</Link> : <span />}
        </nav>
      </div>
    </main>
  );
}
