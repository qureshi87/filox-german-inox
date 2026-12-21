import { brand } from "@/config/brand";
import { getProductNameFromImage } from "@/data/productName";

export type CatalogProduct = {
  id: string;
  name: string;
  description: string;
  image: string;
  priceMxn: number;
};

export const catalogDeclaredCount = brand.catalogCount;

const catalogItems: Omit<CatalogProduct, "name">[] = [
  {
    id: "four-piece-dental-examination-set",
    description: "A stainless-steel instrument set for everyday examinations.",
    image: "/images/products/4-piece-dental-examination-set.png",
    priceMxn: 450,
  },
  {
    id: "universal-extraction-forceps",
    description: "Balanced beaks for dependable everyday extractions.",
    image: "/images/products/universal-extraction-forceps.jpg",
    priceMxn: 1250,
  },
  {
    id: "upper-molar-forceps",
    description: "An anatomical beak profile for upper molar access.",
    image: "/images/products/upper-molar-forceps.jpg",
    priceMxn: 1500,
  },
  {
    id: "lower-molar-forceps",
    description: "A practical pattern for lower molar procedures.",
    image: "/images/products/lower-molar-forceps.jpg",
    priceMxn: 1500,
  },
  {
    id: "root-fragment-forceps",
    description: "Fine working tips for controlled fragment handling.",
    image: "/images/products/root-fragment-forceps.jpg",
    priceMxn: 1100,
  },
  {
    id: "straight-surgical-scissors",
    description: "Straight blades for clean, precise clinical cuts.",
    image: "/images/products/straight-surgical-scissors.jpg",
    priceMxn: 650,
  },
  {
    id: "curved-surgical-scissors",
    description: "Curved blades for improved soft-tissue access.",
    image: "/images/products/curved-surgical-scissors.jpg",
    priceMxn: 700,
  },
  {
    id: "gingival-scissors",
    description: "Fine scissors designed for gingival procedures.",
    image: "/images/products/gingival-scissors.jpg",
    priceMxn: 760,
  },
  {
    id: "micro-surgical-scissors",
    description: "A compact instrument for delicate, detailed work.",
    image: "/images/products/micro-surgical-scissors.jpg",
    priceMxn: 950,
  },
  {
    id: "periosteal-elevator",
    description: "A double-ended design for versatile tissue elevation.",
    image: "/images/products/periosteal-elevator.jpg",
    priceMxn: 650,
  },
  {
    id: "luxating-elevator",
    description: "A slim working end for controlled ligament release.",
    image: "/images/products/luxating-elevator.jpg",
    priceMxn: 750,
  },
  {
    id: "root-elevator",
    description: "A compact elevator for root and fragment procedures.",
    image: "/images/products/root-elevator.jpg",
    priceMxn: 620,
  },
  {
    id: "elevator-instrument-set",
    description: "A versatile selection of common elevator patterns.",
    image: "/images/products/elevator-instrument-set.jpg",
    priceMxn: 1850,
  },
  {
    id: "dental-explorer-probe-set",
    description: "Essential explorer and periodontal probe instruments.",
    image: "/images/products/dental-explorer-probe-set.jpg",
    priceMxn: 500,
  },
  {
    id: "implant-kit-essential",
    description: "A curated kit of essential implant instruments.",
    image: "/images/products/implant-kit-essential.jpg",
    priceMxn: 4500,
  },
  {
    id: "implant-kit-surgical",
    description: "An instrument selection for implant surgery workflows.",
    image: "/images/products/implant-kit-surgical.jpg",
    priceMxn: 6500,
  },
  {
    id: "clinic-starter-pack",
    description: "Foundational instruments for a new dental practice.",
    image: "/images/products/clinic-starter-pack.jpg",
    priceMxn: 3200,
  },
  {
    id: "examination-room-pack",
    description: "Everyday examination essentials for a treatment room.",
    image: "/images/products/examination-room-pack.jpg",
    priceMxn: 2400,
  },
  {
    id: "surgical-room-pack",
    description: "Coordinated instruments for surgical room setup.",
    image: "/images/products/surgical-room-pack.jpg",
    priceMxn: 5800,
  },
  {
    id: "bulk-instrument-pack",
    description: "Bulk order options for clinics and dental teams.",
    image: "/images/products/bulk-instrument-pack.jpg",
    priceMxn: 8500,
  },
];

export const catalogProducts: CatalogProduct[] = catalogItems.map((product) => ({
  ...product,
  name: getProductNameFromImage(product.image),
}));
