import type { Lang } from "@/data/translations";

const uppercaseWords = new Set(["inox", "oem", "qc", "mx", "pk", "iso"]);
const minorSpanishWords = new Set([
  "de",
  "del",
  "la",
  "las",
  "el",
  "los",
  "y",
  "con",
  "para",
]);

export function getProductNameFromImage(
  imagePath: string,
  lang: Lang = "en",
): string {
  const rawBase = imagePath.split(/[\\/]/).pop()?.replace(/\.[^.]+$/, "") ?? "";
  const cleaned = rawBase
    .replace(/[-_]\d{8}(?:[-_](?:transparent|cutout))?$/i, "")
    .replace(/[-_](?:transparent|cutout)(?:[-_]\d{8})?$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();

  if (!cleaned) return "";

  const locale = lang === "es" ? "es-MX" : "en-US";

  return cleaned
    .toLocaleLowerCase(locale)
    .split(/\s+/)
    .map((word, index) => {
      if (uppercaseWords.has(word)) {
        return word.toLocaleUpperCase(locale);
      }
      if (lang === "es" && index > 0 && minorSpanishWords.has(word)) {
        return word;
      }
      return word.charAt(0).toLocaleUpperCase(locale) + word.slice(1);
    })
    .join(" ")
    .replace(/(\b\d+)\s+([A-Za-z])/g, "$1-$2");
}