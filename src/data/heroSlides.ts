import { catalogProducts } from "@/data/catalog";
import type { Lang } from "@/data/translations";
import { getProductNameFromImage } from "@/data/productName";
import { localizeProduct } from "@/data/productTranslations";

export type HeroSlide = {
  id: string;
  productName: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageLink: string;
  ctaText: string;
  ctaLink: string;
  glow: string;
  accent: string;
  index: string;
};

type HeroCopy = Record<
  Lang,
  Pick<HeroSlide, "title" | "subtitle" | "description">
>;

type FeaturedProduct = {
  id: string;
  glow: string;
  accent: string;
  copy: HeroCopy;
};

const featuredProducts: FeaturedProduct[] = [
  {
    id: "four-piece-dental-examination-set",
    glow: "rgba(147, 164, 186, 0.31)",
    accent: "#c5d0df",
    copy: {
      es: {
        title: "Hechos para\nmejores revisiones.",
        subtitle: "ESENCIAL DIARIO",
        description:
          "Set de cuatro piezas en acero inoxidable para revisiones diarias seguras.",
      },
      en: {
        title: "Built for\nBetter Exams.",
        subtitle: "EVERYDAY ESSENTIAL",
        description:
          "A four-piece stainless-steel set for confident daily examinations.",
      },
    },
  },
  {
    id: "dental-restorative-instruments-set",
    glow: "rgba(201, 126, 62, 0.34)",
    accent: "#d99b60",
    copy: {
      es: {
        title: "Precisión en\ncada detalle.",
        subtitle: "COLECCIÓN RESTAURADORA",
        description:
          "Cinco instrumentos pensados para restauraciones cuidadosas.",
      },
      en: {
        title: "Precision in\nEvery Detail.",
        subtitle: "RESTORATIVE COLLECTION",
        description: "Five considered instruments for careful restorative work.",
      },
    },
  },
  {
    id: "dental-implant-depth-gauge",
    glow: "rgba(58, 139, 223, 0.34)",
    accent: "#78b9fa",
    copy: {
      es: {
        title: "Mida con\nconfianza.",
        subtitle: "ESENCIAL DE IMPLANTES",
        description:
          "Referencia clara de profundidad para procedimientos de implantes precisos.",
      },
      en: {
        title: "Measure with\nConfidence.",
        subtitle: "IMPLANT ESSENTIAL",
        description: "A clear depth reference for precise implant procedures.",
      },
    },
  },
  {
    id: "rubber-dam-frame-curved",
    glow: "rgba(39, 177, 142, 0.31)",
    accent: "#75d7b6",
    copy: {
      es: {
        title: "Mejor ajuste\npara aislamiento.",
        subtitle: "CONTROL CLÍNICO",
        description:
          "Arco anatómico curvo para un aislamiento firme y cómodo.",
      },
      en: {
        title: "A better fit\nfor isolation.",
        subtitle: "CLINICAL CONTROL",
        description: "A curved anatomical frame for a considered isolation setup.",
      },
    },
  },
  {
    id: "minnesota-cheek-retractor",
    glow: "rgba(202, 166, 78, 0.31)",
    accent: "#e5c677",
    copy: {
      es: {
        title: "Vea el detalle.\nTrabaje fácil.",
        subtitle: "ESENCIAL DE CLÍNICA",
        description:
          "Perfil amplio para un acceso confiable a tejidos blandos.",
      },
      en: {
        title: "See the detail.\nWork with ease.",
        subtitle: "PRACTICE ESSENTIAL",
        description:
          "A broad working profile for dependable soft-tissue access.",
      },
    },
  },
];

export function getHeroSlides(lang: Lang = "es"): HeroSlide[] {
  return featuredProducts.map((featured, index) => {
    const product = catalogProducts.find((item) => item.id === featured.id);

    if (!product) {
      throw new Error(
        `Featured product "${featured.id}" is missing from the catalog.`,
      );
    }

    const localized = featured.copy[lang];
    const localizedProduct = localizeProduct(product, lang);
    const resolvedName =
      localizedProduct.name?.trim() ||
      getProductNameFromImage(product.image, lang);

    return {
      id: featured.id,
      productName: resolvedName,
      title: localized.title,
      subtitle: localized.subtitle,
      description: localized.description,
      image: product.image,
      imageWidth: product.imageWidth,
      imageHeight: product.imageHeight,
      imageLink: `/products#product-${featured.id}`,
      ctaText: lang === "es" ? "Explorar productos" : "Explore products",
      ctaLink: "/products",
      glow: featured.glow,
      accent: featured.accent,
      index: String(index + 1).padStart(2, "0"),
    };
  });
}

export const heroSlides: HeroSlide[] = getHeroSlides("es");