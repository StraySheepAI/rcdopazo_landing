import PageContent from "./PageContent";
import { publicMetadata } from "./../lib/public-seo";

export const metadata = publicMetadata("/obras");

export default function PublicPage() {
  return (
    <PageContent />
  );
}
