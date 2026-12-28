import type { MetadataRoute } from "next";
import { SITE, isPreview } from "./lib/public-seo";

export default function robots(): MetadataRoute.Robots {
  if (isPreview) return { rules: { userAgent: "*", disallow: "/" } };
  const excluded = ["/api/", "/private/", "/admin/", "/admin-campus", "/tarjeta/contacto.vcf", "/mpa/enciende-tu-voz/app", "/mpa/enciende-tu-voz/acceso", "/mpa/enciende-tu-voz/salir", "/mpa/transmuta/pulsus-fractum/agora/", "/mpa/transmuta/pulsus-fractum/experiencias/", "/mpa/transmuta/pulsus-fractum/mi-recorrido"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: excluded },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: excluded },
      { userAgent: "GPTBot", disallow: "/" },
    ],
    sitemap: SITE + "/sitemap.xml",
  };
}
