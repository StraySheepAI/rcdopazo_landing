import PageContent from "./PageContent";
import { publicMetadata } from "./../lib/public-seo";

export const metadata = publicMetadata("/bitacora");

export default function PublicPage() {
  return (
    <PageContent />
  );
}
