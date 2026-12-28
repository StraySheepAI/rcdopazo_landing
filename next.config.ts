import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/jugar/**": ["./private/mpa-reto/*-v1.enc"],
    "/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/material/*": ["./private/mpa-reto/*.bin"],
    "/mpa/transmuta/pulsus-fractum/agora/redireccion-metacognitiva": ["./private/mpa-radar/aula.bin"],
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    if (process.env.VERCEL_ENV !== "production") return [{ source: "/:path*", headers: noindex }];
    // These routes already require a code, hold private material, or are admin tools.
    // The header is a search exclusion, not a substitute for access controls.
    return [
      { source: "/", has: [{ type: "host", value: "admin.rociodopazo.com" }], headers: noindex },
      ...[
        "/api/:path*", "/admin-campus/:path*", "/admin/:path*", "/private/:path*",
        "/tarjeta/contacto.vcf", "/tienda", "/mpa/enciende-tu-voz/:path*",
        "/mpa/transmuta/pulsus-fractum/agora/:path*", "/mpa/transmuta/pulsus-fractum/experiencias/:path*",
        "/mpa/transmuta/pulsus-fractum/mi-recorrido", "/mpa/transmuta/pulsus-fractum/fundamentos/:path*",
        "/mpa/transmuta/pulsus-fractum/logica/:path*", "/portfolio-creativo", "/mpa/universe",
        "/mpa-reto/:path*",
      ].map(source => ({ source, headers: noindex })),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "mpa.rociodopazo.com" }],
          destination: "/mpa",
        },
        {
          source: "/",
          has: [
            {
              type: "host",
              value: "publishinghouse.magiaparaatrevidos.com",
            },
          ],
          destination: "/mpa/publishing-house",
        },
        {
          source: "/",
          has: [
            {
              type: "host",
              value: "straysheep.magiaparaatrevidos.com",
            },
          ],
          destination: "/stray-sheep",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
