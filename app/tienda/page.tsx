import type { Metadata } from "next";
import Storefront from "./Storefront";
import { readStorefrontCatalog, readStorefrontLinks } from "./storefront-data";

export const metadata: Metadata = {
  title: "Tienda · Rocío Dopazo",
  description: "Obras propias y recomendaciones elegidas por Rocío Dopazo.",
  robots: { index: false, follow: false },
};

export default function TiendaPage() {
  return <Storefront links={readStorefrontLinks()} catalog={readStorefrontCatalog()} />;
}
