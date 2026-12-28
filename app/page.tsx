import PageContent from "./PageContent";
import { publicMetadata, personalIdentity } from "./lib/public-seo";

export const metadata = publicMetadata("/");

export default function PublicPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personalIdentity).replace(/</g, "\\u003c") }} />
      <link rel="preload" as="image" href="/rc-hero-mobile-alpha-only-v1.webp" media="(max-width: 760px)" crossOrigin="anonymous" />
      <PageContent />
    </>
  );
}
