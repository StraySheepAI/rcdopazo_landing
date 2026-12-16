import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/jugar/**": ["./private/mpa-reto/*-v1.enc"],
    "/mpa/transmuta/pulsus-fractum/agora/desafios-atrevidos/material/*": ["./private/mpa-reto/*.bin"],
    "/mpa/transmuta/pulsus-fractum/agora/redireccion-metacognitiva": ["./private/mpa-radar/aula.bin"],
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
