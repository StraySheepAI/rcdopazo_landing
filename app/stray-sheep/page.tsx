import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stray Sheep · Custos · Magia para Atrevidos",
  description: "Stray Sheep, un universo de Magia para Atrevidos.",
  alternates: { canonical: "https://www.rociodopazo.com/stray-sheep" },
};

export default function StraySheepPage() {
  return (
    <main className="pf-original-shell">
      <iframe className="pf-original-frame" src="/stray-sheep/index.html" title="Stray Sheep" />
    </main>
  );
}
