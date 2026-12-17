import type { Metadata } from "next";

// Política de privacidad del juego "Un día del otro lado" (reto de Magia para Atrevidos).
// Origen: pedido de Rocío del 17/12/2026 para publicar el ingreso con Google (Trinitas).
export const metadata: Metadata = {
  title: "Privacidad · Un día del otro lado",
  description: "Qué datos usa el juego Un día del otro lado, de Magia para Atrevidos, y para qué.",
};

const section = { margin: "2rem 0 0" } as const;
const h2 = { fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "1.25rem", color: "#e9c98f", margin: "0 0 .5rem" } as const;

export default function PrivacidadPage() {
  return (
    <main style={{ minHeight: "100dvh", background: "#0d0618", color: "#f1e9f7", padding: "3rem 1.25rem" }}>
      <article style={{ maxWidth: 680, margin: "0 auto", lineHeight: 1.65, fontSize: "1.05rem" }}>
        <p style={{ letterSpacing: ".12em", textTransform: "uppercase", fontSize: ".8rem", color: "#c9a7e0", margin: 0 }}>
          Magia para Atrevidos · Rocío Dopazo
        </p>
        <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "2.2rem", color: "#e9c98f", margin: ".4rem 0 0" }}>
          Privacidad · Un día del otro lado
        </h1>
        <p style={{ color: "#c9a7e0", fontSize: ".9rem" }}>Última actualización: 17 de diciembre de 2026</p>

        <p>
          Este juego es parte del reto de Magia para Atrevidos, de Rocío Dopazo (rociodopazo.com). Acá te contamos qué
          datos usa el juego y para qué.
        </p>

        <section style={section}>
          <h2 style={h2}>Qué guardamos</h2>
          <p>
            Cuando entrás al juego guardamos tu apodo, el personaje que elegiste, tu casilla y tu avance, y tu mail (el de
            tu cuenta de Google o el que escribiste). Lo que escribís en tu cuaderno no pasa por el juego.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Para qué</h2>
          <p>
            Para que tu ficha funcione y para sumarte al grupo del juego y escribirte sobre el reto. No vendemos ni
            compartimos tus datos con nadie, y no los usamos para publicidad.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Quién lo ve</h2>
          <p>El grupo ve tu apodo, tu personaje y tu casilla. Tu mail lo ve solo Rocío.</p>
        </section>

        <section style={section}>
          <h2 style={h2}>Si entrás con Google</h2>
          <p>
            Solo recibimos tu mail verificado y un identificador de tu cuenta, para reconocerte cuando volvés.
            No accedemos a tus contactos, tus correos, tus archivos ni a nada más de tu cuenta de Google. Usamos esos datos
            solo para lo que contamos en esta página.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Dónde se guarda</h2>
          <p>
            Tu ficha se guarda en el servicio de almacenamiento del sitio, y tu mail además en una planilla privada de
            Rocío en Google Drive. Para que no tengas que registrarte cada vez, tu navegador guarda una cookie que recuerda
            tu ficha.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Tus datos son tuyos</h2>
          <p>
            Podés pedir ver tus datos, corregirlos o que los borremos cuando quieras, escribiendo a{" "}
            <a href="mailto:rc@rociodopazo.com" style={{ color: "#e9c98f" }}>rc@rociodopazo.com</a>. Te respondemos dentro
            de los plazos de la Ley 25.326 de Protección de los Datos Personales.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Si algo cambia</h2>
          <p>Si cambiamos cómo usamos tus datos, lo vas a ver acá y en el juego antes de que pase.</p>
        </section>

        <p style={{ marginTop: "3rem" }}>
          <a href="/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos" style={{ color: "#e9c98f" }}>
            ‹ Volver al reto
          </a>
        </p>
      </article>
    </main>
  );
}
