export function getProductNameFromImage(imagePath: string): string {
  const fileName = imagePath
    .split(/[\\/]/)
    .pop()
    ?.replace(/\.[^.]+$/, "")
    .replace(/(?:[-_](?:transparent|cutout))?(?:[-_]\d{8})?$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();

  if (!fileName) return "";

  return fileName
    .toLocaleLowerCase("en-US")
    .split(/\s+/)
    .map((word) => word.charAt(0).toLocaleUpperCase("en-US") + word.slice(1))
    .join(" ")
    .replace(/(\b\d+) ([A-Z])/g, "$1-$2");
}
