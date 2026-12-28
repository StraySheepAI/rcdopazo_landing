import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RD Publishing House · Rocío Dopazo",
  description: "Editorial de las obras y universos de Rocío Dopazo.",
  alternates: { canonical: "https://www.rociodopazo.com/mpa/publishing-house" },
};

export default function MpaPublishingHousePage() {
  return (
    <main className="pf-original-shell">
      <iframe className="pf-original-frame" src="/mpa-editorial/index.html" title="RD Publishing House" />
    </main>
  );
}
