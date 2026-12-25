import { NextResponse, type NextRequest } from "next/server";
import readXlsxFile from "read-excel-file/node";
import { PDFParse } from "pdf-parse";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_ADMIN_EMAIL = "filoxgermaninox@gmail.com";
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_ROWS = 500;

type CellRow = unknown[];

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object" && "text" in value) {
    return String((value as { text: unknown }).text ?? "").trim();
  }
  if (typeof value === "object" && "result" in value) {
    return String((value as { result: unknown }).result ?? "").trim();
  }
  return String(value).trim();
}

function findColumn(headers: string[], aliases: string[]): number {
  return headers.findIndex((header) => aliases.includes(header));
}

function csvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"';
        index++;
      } else {
        quoted = !quoted;
      }
    } else if (character === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

async function readRows(file: File, bytes: Buffer): Promise<CellRow[]> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "pdf" || file.type === "application/pdf") {
    const parser = new PDFParse({ data: new Uint8Array(bytes) });
    try {
      const tables = await parser.getTable();
      const candidates = tables.mergedTables;
      if (candidates.length) {
        return candidates.flatMap((table) => table);
      }
      const text = await parser.getText();
      return text.text
        .split(/\r?\n/)
        .map((line) => line.split(/\s*\|\s*|\t/).map((cell) => cell.trim()))
        .filter((row) => row.some(Boolean));
    } finally {
      await parser.destroy();
    }
  }

  if (extension === "csv" || file.type === "text/csv") {
    return csvRows(bytes.toString("utf8"));
  }

  if (extension === "xlsx") {
    const sheets = await readXlsxFile(bytes);
    return (sheets[0]?.data ?? []) as CellRow[];
  }

  throw new Error("Choose a .xlsx, .csv, or text-based .pdf product list.");
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || user?.email?.trim().toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Select a product list file." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "File must be between 1 byte and 10 MB." },
      { status: 400 },
    );
  }

  try {
    const rows = await readRows(file, Buffer.from(await file.arrayBuffer()));
    if (rows.length < 2) {
      return NextResponse.json(
        { error: "No product rows found. PDF must contain a selectable-text table." },
        { status: 400 },
      );
    }
    if (rows.length > MAX_ROWS + 1) {
      return NextResponse.json(
        { error: `Upload is limited to ${MAX_ROWS} products at a time.` },
        { status: 400 },
      );
    }

    const headerRowIndex = rows.findIndex((row) => {
      const headers = row.map(normalizeHeader);
      return (
        findColumn(headers, ["sku", "product_sku", "item_code", "product_code"]) >= 0 &&
        findColumn(headers, ["name_en", "name", "product_name", "product"]) >= 0 &&
        findColumn(headers, ["price", "unit_price"]) >= 0
      );
    });
    if (headerRowIndex < 0) {
      return NextResponse.json(
        {
          error:
            "Required columns not found. Include SKU, name_en, and price headers (category and currency are also recommended).",
        },
        { status: 400 },
      );
    }

    const headers = rows[headerRowIndex].map(normalizeHeader);
    const columns = {
      sku: findColumn(headers, ["sku", "product_sku", "item_code", "product_code"]),
      nameEn: findColumn(headers, ["name_en", "name", "product_name", "product"]),
      nameEs: findColumn(headers, ["name_es", "nombre_es", "spanish_name"]),
      category: findColumn(headers, ["category", "categoria", "product_category"]),
      descriptionEn: findColumn(headers, ["description_en", "description", "details"]),
      descriptionEs: findColumn(headers, ["description_es", "descripcion"]),
      price: findColumn(headers, ["price", "unit_price"]),
      currency: findColumn(headers, ["currency", "moneda"]),
      imageUrl: findColumn(headers, ["image_url", "image", "photo_url"]),
      sortOrder: findColumn(headers, ["sort_order", "position"]),
      isActive: findColumn(headers, ["is_active", "active", "visible"]),
    };
    const get = (row: CellRow, column: number) =>
      column < 0 ? "" : cellText(row[column]);

    let inserted = 0;
    let updated = 0;
    const rowErrors: string[] = [];
    const productRows = rows.slice(headerRowIndex + 1);

    for (const [index, row] of productRows.entries()) {
      const lineNumber = headerRowIndex + index + 2;
      const sku = get(row, columns.sku);
      const nameEn = get(row, columns.nameEn);
      const priceRaw = get(row, columns.price).replace(/[$,\s]/g, "");
      const price = Number(priceRaw);
      if (!sku || !nameEn || !Number.isFinite(price) || price < 0) {
        if (row.some((cell) => cellText(cell))) {
          rowErrors.push(`Row ${lineNumber}: SKU, name, and a valid non-negative price are required.`);
        }
        continue;
      }

      const payload = {
        sku,
        name_en: nameEn,
        name_es: get(row, columns.nameEs) || nameEn,
        category: get(row, columns.category) || "Dental Instruments",
        description_en: get(row, columns.descriptionEn),
        description_es: get(row, columns.descriptionEs) || get(row, columns.descriptionEn),
        price,
        currency: (get(row, columns.currency) || "USD").toUpperCase(),
        image_url: get(row, columns.imageUrl) || null,
        sort_order: Number(get(row, columns.sortOrder)) || index,
        is_active: !["false", "no", "0", "hidden"].includes(
          get(row, columns.isActive).toLowerCase(),
        ),
      };

      const existing = await supabase
        .from("products")
        .select("id")
        .eq("sku", sku)
        .maybeSingle();
      if (existing.error) {
        rowErrors.push(`Row ${lineNumber} (${sku}): ${existing.error.message}`);
        continue;
      }

      const result = existing.data?.id
        ? await supabase.from("products").update(payload).eq("id", existing.data.id)
        : await supabase.from("products").insert(payload);
      if (result.error) {
        rowErrors.push(`Row ${lineNumber} (${sku}): ${result.error.message}`);
      } else if (existing.data?.id) {
        updated++;
      } else {
        inserted++;
      }
    }

    return NextResponse.json({ inserted, updated, errors: rowErrors });
  } catch (error) {
    console.error("Product import failed:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Could not read product file.",
      },
      { status: 400 },
    );
  }
}
