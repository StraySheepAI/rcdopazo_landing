"use client";

import { useEffect, useState } from "react";

export default function CampusArchitectTools({ where, english = false }: { where: "board" | "challenge"; english?: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin-campus/session", { cache: "no-store", signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (!controller.signal.aborted) setVisible(data?.role === "architect"); })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  if (!visible) return null;
  const actionStyle = { display: "inline-flex", alignItems: "center", minHeight: 44, color: "#f0d3ad", textUnderlineOffset: 4 };
  return (
    <aside aria-label={english ? "Architect tools" : "Herramientas de Arquitecta"} style={{ width: "100%", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "3px 16px", margin: "8px 0 14px", padding: "8px 14px", border: "1px solid #967b45", borderRadius: 12, background: "#24142e", color: "#ebc7e3", font: "600 .87rem/1.45 system-ui,sans-serif" }}>
      <strong>{english ? "Architect tools" : "Herramientas de Arquitecta"}</strong>
      <a style={actionStyle} href="/admin-campus#registro-reto">{english ? "Manage players and places →" : "Administrar fichas y cupos →"}</a>
      {where === "board" && <a style={actionStyle} href="/admin-campus#experiencias">Editar experiencias →</a>}
      <a style={actionStyle} href="/admin-campus#inicio">{english ? "Back to administration" : "Volver al panel"}</a>
    </aside>
  );
}
