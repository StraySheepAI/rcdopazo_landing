import { PERSONAL_EMAIL, PERSONAL_WHATSAPP_URL } from "../../lib/contact";

export const dynamic = "force-static";

export function GET() {
  const card = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Dopazo;Rocío;;;",
    "FN:Rocío Dopazo",
    `EMAIL;TYPE=INTERNET:${PERSONAL_EMAIL}`,
    "TITLE:Speaker · Mentora · Autora",
    `TEL;TYPE=CELL:+${PERSONAL_WHATSAPP_URL.split("/").pop()}`,
    "URL:https://www.rociodopazo.com/",
    "URL:https://www.instagram.com/egosumrocio/",
    "URL:https://www.instagram.com/magiaparaatrevidos/",
    "NOTE:Web: https://www.rociodopazo.com/\\nEgoSUM: ",
    " https://www.instagram.com/egosumrocio/\\nMagia para Atrevidos: ",
    " https://www.instagram.com/magiaparaatrevidos/",
    "END:VCARD",
    "",
  ].join("\r\n");
  return new Response(card, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'inline; filename="Rocio-Dopazo.vcf"',
    },
  });
}
