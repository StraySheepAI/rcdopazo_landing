import PortfolioCreativoGallery from "./Galeria";
type PortfolioProps = { searchParams: Promise<{ vista?: string }> };
export default async function PortfolioCreativoPage({ searchParams }: PortfolioProps) {
  const { vista } = await searchParams;
  const view = vista === "diseno" || vista === "indice" ? vista : "all";
  return <PortfolioCreativoGallery view={view}/>;
}
