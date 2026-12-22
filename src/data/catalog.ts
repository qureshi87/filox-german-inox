import { brand } from "@/config/brand";

export type CatalogProduct = {
  id: string;
  name: string;
  description: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageRotation?: "counterclockwise";
  priceMxn: number;
};

export const catalogDeclaredCount = brand.catalogCount;

export const catalogProducts: CatalogProduct[] = [
  {
    id: "four-piece-dental-examination-set",
    name: "Dental Examination Kit · 4 Pcs",
    description: "Four everyday stainless-steel instruments for dental examinations.",
    image: "/images/products/DENTAL-EXAMINATION-KIT-4PCS.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 450,
  },
  {
    id: "rainbow-dental-examination-kit",
    name: "Rainbow Examination Kit · 4 Pcs",
    description: "A colorful four-piece examination set for a distinctive practice.",
    image: "/images/products/RAINBOW-DENTAL-EXAMINATION-KIT-4PCS.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 650,
  },
  {
    id: "dental-explorer-probe",
    name: "Dental Explorer Probe",
    description: "A fine explorer for precise clinical examination.",
    image: "/images/products/DENTAL-EXPLORER-PROBE.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 500,
  },
  {
    id: "dental-periodontal-probe",
    name: "Dental Periodontal Probe",
    description: "A graduated probe for periodontal assessment.",
    image: "/images/products/DENTAL-PERIODONTAL-PROBE.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 500,
  },
  {
    id: "dental-mouth-mirror",
    name: "Dental Mouth Mirror",
    description: "A clear view and reliable access during examinations.",
    image: "/images/products/DENTAL-MOUTH-MIRROR.png",
    imageWidth: 1512,
    imageHeight: 2688,
    imageRotation: "counterclockwise",
    priceMxn: 350,
  },
  {
    id: "dental-cement-spatula",
    name: "Dental Cement Spatula",
    description: "A smooth spatula for mixing and handling dental cements.",
    image: "/images/products/DENTAL-CEMENT-SPATULA.png",
    imageWidth: 1512,
    imageHeight: 2688,
    imageRotation: "counterclockwise",
    priceMxn: 420,
  },
  {
    id: "dental-wax-composite-carver",
    name: "Dental Wax & Composite Carver",
    description: "A detailed working end for shaping wax and restorative materials.",
    image: "/images/products/DENTAL-WAX-&-COMPSITE-CARVER.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 450,
  },
  {
    id: "dental-restorative-instruments-set",
    name: "Restorative Instruments Set · 5 Pcs",
    description: "A coordinated five-piece set for restorative procedures.",
    image: "/images/products/DENTAL-RESTORATIVE-INSTRUMENTS-SET-5PCS.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 1850,
  },
  {
    id: "dental-endodontic-measuring-ruler",
    name: "Endodontic Measuring Ruler",
    description: "A dedicated measuring guide for endodontic instruments.",
    image: "/images/products/DENTAL-ENDODONTIC-MEASURING-RULER.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 500,
  },
  {
    id: "dental-implant-depth-gauge",
    name: "Dental Implant Depth Gauge",
    description: "A clear depth reference for implant procedures.",
    image: "/images/products/DENTAL-IMPLANT-DEPTH-GAUGE.png",
    imageWidth: 1512,
    imageHeight: 2688,
    priceMxn: 850,
  },
  {
    id: "rubber-dam-frame-flat",
    name: "Flat Rubber Dam Frame · 7 Peg",
    description: "A flat seven-peg frame for rubber dam isolation.",
    image: "/images/products/DENTAL-RUBBER-DAM-FRAME-FLAT-7PEG.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 650,
  },
  {
    id: "rubber-dam-frame-curved",
    name: "Curved Rubber Dam Frame · 7 Peg",
    description: "A curved anatomical frame for rubber dam isolation.",
    image: "/images/products/DENTAL-RUBBER-DAM-FRAME-CURVED-ANATOMICAL-7PEG.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 700,
  },
  {
    id: "rubber-dam-frame-angled",
    name: "Angled Rubber Dam Frame · 7 Peg",
    description: "An angled contoured frame for rubber dam isolation.",
    image: "/images/products/DENTAL-RUBBER-DAM-FRAME-ANGLED-CONTOURED-7PEG.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 700,
  },
  {
    id: "minnesota-cheek-retractor",
    name: "Minnesota Cheek Retractor",
    description: "A broad retractor for dependable cheek and soft-tissue access.",
    image: "/images/products/MINNESOTA-CHECK-RETRACTOR.png",
    imageWidth: 2688,
    imageHeight: 1512,
    priceMxn: 650,
  },
];
