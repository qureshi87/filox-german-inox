import { brand } from "@/config/brand";

export type CatalogProduct = {
  id: string;
  sku?: string;
  name: string;
  description: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  priceMxn: number;
};

export function getCatalogSku(product: CatalogProduct): string {
  return product.sku?.trim() || `FLX-${product.id.slice(0, 8).toUpperCase()}`;
}

export const catalogDeclaredCount = brand.catalogCount;

export const catalogProducts: CatalogProduct[] = [
  {
    id: "four-piece-dental-examination-set",
    sku: "FLX-CAT-001",
    name: "Dental Examination Kit · 4 Pcs",
    description: "Four everyday stainless-steel instruments for dental examinations.",
    image: "/images/products/DENTAL-EXAMINATION-KIT-4PCS.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 110,
  },
  {
    id: "rainbow-dental-examination-kit",
    sku: "FLX-CAT-002",
    name: "Rainbow Examination Kit · 4 Pcs",
    description: "A colorful four-piece examination set for a distinctive practice.",
    image: "/images/products/RAINBOW-DENTAL-EXAMINATION-KIT-4PCS.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 140,
  },
  {
    id: "dental-explorer-probe",
    sku: "FLX-CAT-003",
    name: "Dental Explorer Probe",
    description: "A fine explorer for precise clinical examination.",
    image: "/images/products/DENTAL-EXPLORER-PROBE.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 180,
  },
  {
    id: "dental-periodontal-probe",
    sku: "FLX-CAT-004",
    name: "Dental Periodontal Probe",
    description: "A graduated probe for periodontal assessment.",
    image: "/images/products/DENTAL-PERIODONTAL-PROBE.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 140,
  },
  {
    id: "dental-mouth-mirror",
    sku: "FLX-CAT-005",
    name: "Dental Mouth Mirror",
    description: "A clear view and reliable access during examinations.",
    image: "/images/products/DENTAL-MOUTH-MIRROR.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 48,
  },
  {
    id: "dental-cement-spatula",
    sku: "FLX-CAT-006",
    name: "Dental Cement Spatula",
    description: "A smooth spatula for mixing and handling dental cements.",
    image: "/images/products/DENTAL-CEMENT-SPATULA.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 45,
  },
  {
    id: "dental-wax-composite-carver",
    sku: "FLX-CAT-007",
    name: "Dental Wax & Composite Carver",
    description: "A detailed working end for shaping wax and restorative materials.",
    image: "/images/products/DENTAL-WAX-&-COMPSITE-CARVER.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 29,
  },
  {
    id: "dental-restorative-instruments-set",
    sku: "FLX-CAT-008",
    name: "Restorative Instruments Set · 5 Pcs",
    description: "A coordinated five-piece set for restorative procedures.",
    image: "/images/products/DENTAL-RESTORATIVE-INSTRUMENTS-SET-5PCS.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 470,
  },
  {
    id: "dental-endodontic-measuring-ruler",
    sku: "FLX-CAT-009",
    name: "Endodontic Measuring Ruler",
    description: "A dedicated measuring guide for endodontic instruments.",
    image: "/images/products/DENTAL-ENDODONTIC-MEASURING-RULER.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 39,
  },
  {
    id: "dental-implant-depth-gauge",
    sku: "FLX-CAT-010",
    name: "Dental Implant Depth Gauge",
    description: "A clear depth reference for implant procedures.",
    image: "/images/products/DENTAL-IMPLANT-DEPTH-GAUGE.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 180,
  },
  {
    id: "rubber-dam-frame-flat",
    sku: "FLX-CAT-011",
    name: "Flat Rubber Dam Frame · 7 Peg",
    description: "A flat seven-peg frame for rubber dam isolation.",
    image: "/images/products/DENTAL-RUBBER-DAM-FRAME-FLAT-7PEG.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 45,
  },
  {
    id: "rubber-dam-frame-curved",
    sku: "FLX-CAT-012",
    name: "Curved Rubber Dam Frame · 7 Peg",
    description: "A curved anatomical frame for rubber dam isolation.",
    image: "/images/products/DENTAL-RUBBER-DAM-FRAME-CURVED-ANATOMICAL-7PEG.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 45,
  },
  {
    id: "rubber-dam-frame-angled",
    sku: "FLX-CAT-013",
    name: "Angled Rubber Dam Frame · 7 Peg",
    description: "An angled contoured frame for rubber dam isolation.",
    image: "/images/products/DENTAL-RUBBER-DAM-FRAME-ANGLED-CONTOURED-7PEG.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 45,
  },
  {
    id: "minnesota-cheek-retractor",
    sku: "FLX-CAT-014",
    name: "Minnesota Cheek Retractor",
    description: "A broad retractor for dependable cheek and soft-tissue access.",
    image: "/images/products/MINNESOTA-CHECK-RETRACTOR.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 46,
  },
];
