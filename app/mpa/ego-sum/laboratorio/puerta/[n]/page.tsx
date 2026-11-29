import { redirect } from "next/navigation";

// Ruta anterior de las puertas del Experimento 01
export default async function PuertaRutaAnterior({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  redirect(`/mpa/ego-sum/experimentos/siendo-mi-propio-motor/puerta/${encodeURIComponent(n)}`);
}
