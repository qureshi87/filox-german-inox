import { getProductNameFromImage } from "@/data/productName";

export type HeroSlide = {
  id: string;
  productName: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  glow: string;
  accent: string;
  index: string;
};

export const heroSlides: HeroSlide[] = [
  {
    id: "four-piece-dental-examination-set",
    productName: getProductNameFromImage(
      "/images/products/4-piece-dental-examination-set.png",
    ),
    title: "Built for\nBetter Exams.",
    subtitle: "FEATURED PRODUCT",
    description:
      "A practical stainless-steel set for everyday dental examinations.",
    image: "/images/products/4-piece-dental-examination-set.png",
    glow: "rgba(147, 164, 186, 0.31)",
    accent: "#c5d0df",
    index: "01",
  },
  {
    id: "universal-extraction-forceps",
    productName: getProductNameFromImage(
      "/images/products/universal-extraction-forceps.jpg",
    ),
    title: "Precision in\nEvery Extraction.",
    subtitle: "FEATURED PRODUCT",
    description:
      "Purpose-built forceps with a confident grip and considered balance.",
    image: "/images/products/universal-extraction-forceps.jpg",
    glow: "rgba(201, 126, 62, 0.34)",
    accent: "#d99b60",
    index: "02",
  },
  {
    id: "straight-surgical-scissors",
    productName: getProductNameFromImage(
      "/images/products/straight-surgical-scissors.jpg",
    ),
    title: "A finer line\nof control.",
    subtitle: "FEATURED PRODUCT",
    description:
      "Refined cutting instruments designed for delicate movements and a steady hand.",
    image: "/images/products/straight-surgical-scissors.jpg",
    glow: "rgba(58, 139, 223, 0.34)",
    accent: "#78b9fa",
    index: "03",
  },
  {
    id: "luxating-elevator",
    productName: getProductNameFromImage(
      "/images/products/luxating-elevator.jpg",
    ),
    title: "Gentle force.\nExact placement.",
    subtitle: "FEATURED PRODUCT",
    description:
      "A slim working end for controlled technique and reliable access.",
    image: "/images/products/luxating-elevator.jpg",
    glow: "rgba(39, 177, 142, 0.31)",
    accent: "#75d7b6",
    index: "04",
  },
  {
    id: "clinic-starter-pack",
    productName: getProductNameFromImage(
      "/images/products/clinic-starter-pack.jpg",
    ),
    title: "Ready for\nyour next patient.",
    subtitle: "FEATURED PRODUCT",
    description:
      "A curated selection of foundational instruments for your practice.",
    image: "/images/products/clinic-starter-pack.jpg",
    glow: "rgba(202, 166, 78, 0.31)",
    accent: "#e5c677",
    index: "05",
  },
];
