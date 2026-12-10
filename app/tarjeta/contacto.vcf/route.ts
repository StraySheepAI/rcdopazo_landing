import { PERSONAL_EMAIL } from "../../lib/contact";

export const dynamic = "force-static";

export function GET() {
  const card = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:Dopazo;Rocío;;;",
    "FN:Rocío Dopazo",
    `EMAIL;TYPE=INTERNET:${PERSONAL_EMAIL}`,
    "URL:https://www.rociodopazo.com/",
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
