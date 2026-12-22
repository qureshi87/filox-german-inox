import { catalogProducts } from "@/data/catalog";

export type HeroSlide = {
  id: string;
  productName: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  glow: string;
  accent: string;
  index: string;
};

const featuredProducts = [
  {
    id: "four-piece-dental-examination-set",
    title: "Built for\nBetter Exams.",
    subtitle: "EVERYDAY ESSENTIAL",
    description: "A four-piece stainless-steel set for confident daily examinations.",
    glow: "rgba(147, 164, 186, 0.31)",
    accent: "#c5d0df",
  },
  {
    id: "dental-restorative-instruments-set",
    title: "Precision in\nEvery Detail.",
    subtitle: "RESTORATIVE COLLECTION",
    description: "Five considered instruments for careful restorative work.",
    glow: "rgba(201, 126, 62, 0.34)",
    accent: "#d99b60",
  },
  {
    id: "dental-implant-depth-gauge",
    title: "Measure with\nConfidence.",
    subtitle: "IMPLANT ESSENTIAL",
    description: "A clear depth reference for precise implant procedures.",
    glow: "rgba(58, 139, 223, 0.34)",
    accent: "#78b9fa",
  },
  {
    id: "rubber-dam-frame-curved",
    title: "A better fit\nfor isolation.",
    subtitle: "CLINICAL CONTROL",
    description: "A curved anatomical frame for a considered isolation setup.",
    glow: "rgba(39, 177, 142, 0.31)",
    accent: "#75d7b6",
  },
  {
    id: "minnesota-cheek-retractor",
    title: "See the detail.\nWork with ease.",
    subtitle: "PRACTICE ESSENTIAL",
    description: "A broad working profile for dependable soft-tissue access.",
    glow: "rgba(202, 166, 78, 0.31)",
    accent: "#e5c677",
  },
] as const;

export const heroSlides: HeroSlide[] = featuredProducts.map((featured, index) => {
  const product = catalogProducts.find((item) => item.id === featured.id);

  if (!product) {
    throw new Error(`Featured product "${featured.id}" is missing from the catalog.`);
  }

  return {
    ...featured,
    productName: product.name,
    image: product.image,
    imageWidth: product.imageWidth,
    imageHeight: product.imageHeight,
    index: String(index + 1).padStart(2, "0"),
  };
});
