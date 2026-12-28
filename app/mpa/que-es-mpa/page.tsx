import PageContent from "./PageContent";
import { publicMetadata } from "./../../lib/public-seo";

export const metadata = publicMetadata("/mpa/que-es-mpa");

export default function PublicPage() {
  return (
    <PageContent />
  );
}
