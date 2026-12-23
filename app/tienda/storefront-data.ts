export type StorefrontLinks = {
  ebook: string | null;
  physicalStore: string | null;
};

function httpsLink(value?: string, expectedDomain?: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (expectedDomain && url.hostname !== expectedDomain && !url.hostname.endsWith("." + expectedDomain)) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function readStorefrontLinks(): StorefrontLinks {
  return {
    ebook: httpsLink(process.env.RD_STORE_HOTMART_EBOOK_URL, "hotmart.com"),
    // Tiendanube may use a custom storefront domain.
    physicalStore: httpsLink(process.env.RD_STORE_TIENDANUBE_URL),
  };
}

/** Draft taxonomy; no course enrollment is enabled by adding a product here. */
export const digitalFormats = {
  ebook: { delivery: "hotmart" },
  course: { delivery: "campus" },
} as const;

type Localized = { es: string; en: string };

type EditorialPick = {
  id: string;
  title: string;
  creator: string;
  reason: Localized;
  sellerUrl: string;
  affiliate: boolean;
  videoUrl?: string;
};

export type StorefrontPick = EditorialPick;

type CampusCourse = {
  id: string;
  title: Localized;
  summary: Localized;
  // Listing a course does not grant Campus access or create a webhook.
  informationUrl?: string;
};

export type StorefrontCatalog = {
  curated: StorefrontPick[];
  campus: CampusCourse[];
};

const editorialPicks: EditorialPick[] = [];
const campusCourses: CampusCourse[] = [];

export function readStorefrontCatalog(): StorefrontCatalog {
  return {
    curated: editorialPicks.flatMap((pick) => {
      const sellerUrl = httpsLink(pick.sellerUrl);
      if (!sellerUrl) return [];
      return [{ ...pick, sellerUrl, videoUrl: httpsLink(pick.videoUrl) ?? undefined }];
    }),
    campus: campusCourses.map((course) => ({
      ...course,
      informationUrl: httpsLink(course.informationUrl) ?? undefined,
    })),
  };
}
