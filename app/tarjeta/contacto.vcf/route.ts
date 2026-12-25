// Ficha pública para compartir; no modifica los canales de contacto del sitio.
export const dynamic = "force-static";

export function GET() {
  const card = "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Dopazo;Rocío;;;\r\nFN:Rocío Dopazo\r\nTITLE:Speaker · Mentora en Metalkimia · Arquitecta de sistemas\r\nTEL;TYPE=CELL:+5491178898259\r\nEMAIL;TYPE=INTERNET:rc@rociodopazo.com\r\nURL:https://www.rociodopazo.com/\r\nURL:https://www.instagram.com/egosumrocio/\r\nURL:https://www.instagram.com/magiaparaatrevidos/\r\nNOTE:Web: https://www.rociodopazo.com/\\nEgoSUM: https://www.instagram.com\r\n /egosumrocio/\\nMagia para Atrevidos: https://www.instagram.com/magiapara\r\n atrevidos/\r\nEND:VCARD\r\n";
  return new Response(card, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'inline; filename="Rocio-Dopazo.vcf"',
    },
  });
}
