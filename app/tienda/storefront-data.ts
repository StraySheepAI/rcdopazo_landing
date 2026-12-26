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
  coverUrl?: string;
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

const editorialPicks: EditorialPick[] = [
  {
    "id": "poder-del-ahora",
    "title": "El poder del ahora",
    "creator": "Eckhart Tolle",
    "reason": {
      "es": "Una guía para cultivar la atención al momento presente.",
      "en": "A guide to cultivating attention to the present moment."
    },
    "sellerUrl": "https://www.grupogaia.es/libros/el-poder-del-ahora/9788484452065/",
    "coverUrl": "https://www.grupogaia.es/media/img/portadas/2026/11/19/9788484452065.jpg",
    "affiliate": false
  },
  {
    "id": "kybalion",
    "title": "El Kybalión",
    "creator": "Los Tres Iniciados",
    "reason": {
      "es": "Una introducción a los siete principios herméticos.",
      "en": "An introduction to the seven Hermetic principles."
    },
    "sellerUrl": "https://www.planetadelibros.com.ar/libro-el-kybalion/357386",
    "coverUrl": "https://pdlibrosarg.cdnstatics2.com/usuaris/libros/thumbs/3dd4e9d1-89d7-4e1d-bb7b-116e444841c3/d_295_510/357386_portada_el-kybalion__202205061946.webp",
    "affiliate": false
  },
  {
    "id": "corpus-hermeticum",
    "title": "Corpus Hermeticum",
    "creator": "Hermes Trismegisto",
    "reason": {
      "es": "Textos clásicos de la tradición hermética.",
      "en": "Classical texts of the Hermetic tradition."
    },
    "sellerUrl": "https://www.edaf.net/libro/corpus-hermeticum_127873/",
    "coverUrl": "https://www.edaf.net/media/edaf/images/thumbs/edition-121997-236x379.jpg",
    "affiliate": false
  }
];
const campusCourses: CampusCourse[] = [];

export function readStorefrontCatalog(): StorefrontCatalog {
  return {
    curated: editorialPicks.flatMap((pick) => {
      const sellerUrl = httpsLink(pick.sellerUrl);
      if (!sellerUrl) return [];
      return [{ ...pick, sellerUrl, coverUrl: httpsLink(pick.coverUrl) ?? undefined, videoUrl: httpsLink(pick.videoUrl) ?? undefined }];
    }),
    campus: campusCourses.map((course) => ({
      ...course,
      informationUrl: httpsLink(course.informationUrl) ?? undefined,
    })),
  };
}
