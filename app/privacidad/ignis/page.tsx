import type { Metadata } from "next";

// Política de privacidad de Ignis, la asistente de WhatsApp de Rocío.
// Origen: pedido de Rocío del 20/12/2026 para sacar la app de Google "Ignis" del modo Prueba
// (Google pide una URL de política de privacidad). Parte del borrador para Meta del documento del camino.
export const metadata: Metadata = {
  title: "Privacidad · Ignis",
  description: "Qué datos usa Ignis, la asistente de WhatsApp de Rocío Dopazo, y para qué.",
};

const section = { margin: "2rem 0 0" } as const;
const h2 = { fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "1.25rem", color: "#e9c98f", margin: "0 0 .5rem" } as const;

export default function PrivacidadIgnisPage() {
  return (
    <main style={{ minHeight: "100dvh", background: "#0d0618", color: "#f1e9f7", padding: "3rem 1.25rem" }}>
      <article style={{ maxWidth: 680, margin: "0 auto", lineHeight: 1.65, fontSize: "1.05rem" }}>
        <p style={{ letterSpacing: ".12em", textTransform: "uppercase", fontSize: ".8rem", color: "#c9a7e0", margin: 0 }}>
          Rocío Dopazo
        </p>
        <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: "2.2rem", color: "#e9c98f", margin: ".4rem 0 0" }}>
          Política de privacidad de Ignis
        </h1>
        <p style={{ color: "#c9a7e0", fontSize: ".9rem" }}>Última actualización: 20 de diciembre de 2026</p>

        <p>
          Ignis es la asistente de WhatsApp de Rocío Dopazo (rociodopazo.com). Recibe los mensajes que llegan al
          WhatsApp de Rocío, entiende de qué se tratan y se los pasa a ella. Esta página explica qué datos usa y para qué.
        </p>

        <section style={section}>
          <h2 style={h2}>Qué datos usa</h2>
          <p>
            Tu número de WhatsApp, tu nombre de perfil, los mensajes y audios que mandás, y la fecha y hora en que llegan.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Para qué</h2>
          <p>
            Para responder tu consulta, entender de qué se trata y pasársela a Rocío. No se usan para publicidad, no se
            venden y no se comparten con nadie para otros fines.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Dónde se guardan</h2>
          <p>
            En una planilla privada de Google Drive de Rocío, que solo ve ella. Los mensajes viajan por WhatsApp (Meta) y
            pasan por Zernio, el servicio que conecta el WhatsApp de Rocío con Ignis. Los audios se pasan a texto con un
            servicio de inteligencia artificial (Groq).
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Con quién se comparten</h2>
          <p>Solo con esos servicios, y solo lo necesario para que Ignis funcione.</p>
        </section>

        <section style={section}>
          <h2 style={h2}>Cómo usa Ignis la cuenta de Google</h2>
          <p>
            Ignis se conecta únicamente a la cuenta de Google de Rocío, para anotar las consultas en su planilla y usar
            archivos de audio de su Drive. No pide acceso a la cuenta de Google de quienes escriben. Los datos que obtiene
            de Google se usan solo para lo que cuenta esta página, y su uso cumple la{" "}
            <a href="https://developers.google.com/terms/api-services-user-data-policy" style={{ color: "#e9c98f" }}>
              Política de Datos del Usuario de los Servicios de API de Google
            </a>
            , incluidos los requisitos de Uso Limitado.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Cuánto tiempo</h2>
          <p>Mientras dure tu consulta y la relación con Rocío, o hasta que pidas borrarlos.</p>
        </section>

        <section style={section}>
          <h2 style={h2}>Tus derechos</h2>
          <p>
            Podés pedir ver, corregir o borrar tus datos escribiendo a{" "}
            <a href="mailto:rc@rociodopazo.com" style={{ color: "#e9c98f" }}>rc@rociodopazo.com</a>. En Argentina, esto se
            rige por la Ley 25.326 de Protección de los Datos Personales.
          </p>
        </section>

        <section style={section}>
          <h2 style={h2}>Cambios</h2>
          <p>Si esta política cambia, la nueva versión se publica en esta misma página, con la fecha.</p>
        </section>

        <p style={{ marginTop: "3rem" }}>
          <a href="/" style={{ color: "#e9c98f" }}>‹ Volver a rociodopazo.com</a>
        </p>
      </article>
    </main>
  );
}
