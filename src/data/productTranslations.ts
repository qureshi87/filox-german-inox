import type { CatalogProduct } from "@/data/catalog";
import type { Lang } from "@/data/translations";

type ProductCopy = Pick<CatalogProduct, "name" | "description">;

const spanishProductCopy: Record<string, ProductCopy> = {
  "four-piece-dental-examination-set": {
    name: "Kit de exploración dental · 4 pzas.",
    description:
      "Cuatro instrumentos cotidianos de acero inoxidable para exploraciones dentales.",
  },
  "rainbow-dental-examination-kit": {
    name: "Kit de exploración arcoíris · 4 pzas.",
    description:
      "Un set colorido de cuatro piezas para dar un toque distintivo a su consultorio.",
  },
  "dental-explorer-probe": {
    name: "Sonda exploradora dental",
    description: "Una sonda fina para exploraciones clínicas precisas.",
  },
  "dental-periodontal-probe": {
    name: "Sonda periodontal dental",
    description:
      "Una sonda graduada para la evaluación periodontal.",
  },
  "dental-mouth-mirror": {
    name: "Espejo dental",
    description:
      "Visibilidad clara y acceso confiable durante las exploraciones.",
  },
  "dental-cement-spatula": {
    name: "Espátula dental para cemento",
    description:
      "Una espátula lisa para mezclar y manipular cementos dentales.",
  },
  "dental-wax-composite-carver": {
    name: "Tallador dental para cera y resina compuesta",
    description:
      "Un extremo de trabajo detallado para dar forma a la cera y a materiales restauradores.",
  },
  "dental-restorative-instruments-set": {
    name: "Set de instrumentos restauradores · 5 pzas.",
    description:
      "Un conjunto coordinado de cinco piezas para procedimientos restauradores.",
  },
  "dental-endodontic-measuring-ruler": {
    name: "Regla de medición endodóntica",
    description:
      "Una guía de medición específica para instrumentos endodónticos.",
  },
  "dental-implant-depth-gauge": {
    name: "Medidor de profundidad para implantes dentales",
    description:
      "Una referencia clara de profundidad para procedimientos de implantes.",
  },
  "rubber-dam-frame-flat": {
    name: "Arco plano para dique dental · 7 clavijas",
    description:
      "Un arco plano de siete clavijas para aislamiento con dique dental.",
  },
  "rubber-dam-frame-curved": {
    name: "Arco curvo para dique dental · 7 clavijas",
    description:
      "Un arco anatómico curvo para un aislamiento cómodo.",
  },
  "rubber-dam-frame-angled": {
    name: "Arco angulado para dique dental · 7 clavijas",
    description:
      "Un arco angulado y contorneado para un aislamiento preciso.",
  },
  "minnesota-cheek-retractor": {
    name: "Separador de mejilla Minnesota",
    description:
      "Un separador ancho para facilitar el acceso a la mejilla y los tejidos blandos.",
  },
};

export function localizeProduct(
  product: CatalogProduct,
  lang: Lang,
): CatalogProduct {
  if (lang !== "es") return product;

  const copy = spanishProductCopy[product.id];
  return copy ? { ...product, ...copy } : product;
}
