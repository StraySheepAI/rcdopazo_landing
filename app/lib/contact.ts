// Fuente única de datos de contacto de la página PERSONAL de R.C. Dopazo.
// No se comparte con MPA Flow (canal profesional propio) ni con el
// portfolio laboral (puede tener otro correo/LinkedIn): cada contexto
// tiene su propio contacto, este archivo es solo el de esta página.
//
// Pensado para que un futuro administrador pueda activar/desactivar
// canales, editar su texto, su destino y su orden sin tocar componentes.

export type ContactChannelType =
  | "email"
  | "whatsapp"
  | "form"
  | "linkedin"
  | "instagram"
  | "other"
  | "coming-soon";

export interface ContactChannel {
  id: string;
  type: ContactChannelType;
  /** true = visible en la página; false = canal oculto (configurado pero no publicado) */
  enabled: boolean;
  /** posición de aparición */
  order: number;
  /** texto visible (label corto, ej. "Email") */
  label: string;
  /** valor visible principal (ej. la dirección, o "Próximamente") */
  value: string;
  /** destino del enlace, si el canal es clickeable */
  href?: string;
}

// Único correo público de la página personal. Centralizado acá para no
// repetirlo hardcodeado en ningún componente.
export const PERSONAL_EMAIL = "rc@rociodopazo.com";

// WhatsApp público autorizado por Rocío para consultas personales de Metalkimia 1:1.
export const PERSONAL_WHATSAPP_URL = "https://wa.me/5491178898259";
export function metalkimiaWhatsAppUrl(locale: string = "es"): string {
  const text = locale === "es" ? "Hola, Rocío. Quiero consultar por redirección metacognitiva y reconfiguración sistémica 1:1." : "Hi, Rocío. I'd like to ask about 1:1 metacognitive redirection and systemic reconfiguration.";
  return `${PERSONAL_WHATSAPP_URL}?text=${encodeURIComponent(text)}`;
}

export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: "email",
    type: "email",
    enabled: true,
    order: 1,
    label: "Email",
    value: PERSONAL_EMAIL,
    href: `mailto:${PERSONAL_EMAIL}`,
  },
  {
    id: "egosum-instagram",
    type: "instagram",
    enabled: true,
    order: 2,
    label: "Instagram · EgoSUM",
    value: "@egosumrocio",
    href: "https://www.instagram.com/egosumrocio/",
  },
  {
    id: "mpa-instagram",
    type: "instagram",
    enabled: true,
    order: 3,
    label: "Instagram · Magia para Atrevidos",
    value: "@magiaparaatrevidos",
    href: "https://www.instagram.com/magiaparaatrevidos/",
  },
];

export function getVisibleContactChannels(): ContactChannel[] {
  return CONTACT_CHANNELS.filter((c) => c.enabled).sort((a, b) => a.order - b.order);
}
