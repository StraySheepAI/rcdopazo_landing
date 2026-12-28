import PageContent from "./PageContent";
import { publicMetadata } from "./../../lib/public-seo";

export const metadata = publicMetadata("/mpa/ego-sum");

export default function PublicPage() {
  return (
    <PageContent />
  );
}
