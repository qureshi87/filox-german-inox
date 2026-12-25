"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { catalogProducts, getCatalogSku } from "@/data/catalog";
import {
  isCustomSiteTheme,
  isHexColor,
  isSiteColorScheme,
  publishCustomSiteTheme,
  publishSiteColorScheme,
  siteColorSchemes,
  type CustomSiteTheme,
  type CustomSiteThemeDraft,
  type SiteColorScheme,
} from "@/lib/site-theme";

type Tab = "overview" | "orders" | "products" | "payments" | "appearance" | "hero";
type OrderStatus = "received" | "pending" | "shipped" | "cancelled";
type PaymentStatus = "unpaid" | "partial" | "paid" | "refunded";
type PaymentMethod =
  | "bank_transfer"
  | "wire_tt"
  | "online_card"
  | "paypal"
  | "other";

interface PaymentRow {
  id: string;
  order_id: string;
  payment_method: PaymentMethod;
  amount_paid: number;
  currency: string;
  payment_status: PaymentStatus;
  transaction_ref: string | null;
  receipt_url: string | null;
  payment_link_url?: string | null;
  paid_at?: string | null;
}

interface OrderRow {
  id: string;
  order_no: string;
  buyer_name: string;
  company_name: string;
  country: string;
  email: string;
  phone?: string | null;
  city?: string | null;
  note?: string | null;
  product_name?: string | null;
  product_sku?: string | null;
  product_id?: string | null;
  quantity?: number | null;
  unit_price?: number | null;
  total_amount: number;
  currency: string;
  status: OrderStatus;
  tracking_number: string | null;
  created_at: string;
  updated_at?: string | null;
  payments?: PaymentRow[];
}

interface BusinessSettings {
  id: string;
  business_name: string;
  bank_name: string;
  account_name: string;
  account_number: string;
  clabe: string;
  iban: string;
  swift_bic: string;
  bank_address: string;
  payment_instructions: string;
}

interface SiteAppearance {
  id: string;
  color_scheme: SiteColorScheme;
  active_custom_theme_id: string | null;
}

const emptyBusinessSettings: BusinessSettings = {
  id: "default",
  business_name: "FILOX German Inox",
  bank_name: "",
  account_name: "",
  account_number: "",
  clabe: "",
  iban: "",
  swift_bic: "",
  bank_address: "",
  payment_instructions: "",
};

const defaultSiteAppearance: SiteAppearance = {
  id: "default",
  color_scheme: "default",
  active_custom_theme_id: null,
};

const emptyCustomThemeDraft: CustomSiteThemeDraft = {
  name: "",
  page_color: "#f3f7fc",
  surface_color: "#ffffff",
  accent_color: "#2764b3",
  highlight_color: "#25a4a0",
};

interface OrderEditDraft {
  buyer_name: string;
  company_name: string;
  country: string;
  email: string;
  phone: string;
  city: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  note: string;
}

interface ProductRow {
  id: string;
  sku: string;
  name_en: string;
  name_es: string;
  category: string;
  description_en: string;
  description_es: string;
  price: number;
  currency: string;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
}

interface HeroSlideRow {
  id: string;
  title_en: string;
  title_es: string;
  subtitle_en: string;
  subtitle_es: string;
  cta_text_en: string;
  cta_text_es: string;
  cta_link: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [userEmail, setUserEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingFolder, setUploadingFolder] = useState<
    "products" | "hero" | null
  >(null);

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [businessSettings, setBusinessSettings] =
    useState<BusinessSettings>(emptyBusinessSettings);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [siteAppearance, setSiteAppearance] =
    useState<SiteAppearance>(defaultSiteAppearance);
  const [siteAppearanceError, setSiteAppearanceError] = useState<string | null>(
    null,
  );
  const [savingAppearance, setSavingAppearance] = useState(false);
  const [customSiteThemes, setCustomSiteThemes] = useState<CustomSiteTheme[]>(
    [],
  );
  const [customThemeDraft, setCustomThemeDraft] =
    useState<CustomSiteThemeDraft>(emptyCustomThemeDraft);
  const [editingCustomThemeId, setEditingCustomThemeId] = useState<
    string | null
  >(null);
  const [savingCustomTheme, setSavingCustomTheme] = useState(false);
  const [importingProducts, setImportingProducts] = useState(false);

  const [products, setProducts] = useState<ProductRow[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState({
    sku: "",
    name_en: "",
    name_es: "",
    category: "Dental Instruments",
    description_en: "",
    description_es: "",
    price: "0",
    currency: "USD",
    image_url: "",
    is_active: true,
    sort_order: "0",
  });

  const [heroSlides, setHeroSlides] = useState<HeroSlideRow[]>([]);
  const [editingHeroId, setEditingHeroId] = useState<string | null>(null);
  const [heroForm, setHeroForm] = useState({
    title_en: "",
    title_es: "",
    subtitle_en: "",
    subtitle_es: "",
    cta_text_en: "Explore Catalog",
    cta_text_es: "Ver Catálogo",
    cta_link: "/products",
    image_url: "",
    sort_order: "0",
    is_active: true,
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user?.email) setUserEmail(user.email);

    const [ordersRes, paymentsRes, productsRes, heroRes] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("payments").select("*"),
      supabase
        .from("products")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("hero_slides")
        .select("*")
        .order("sort_order", { ascending: true }),
    ]);

    if (
      ordersRes.error ||
      paymentsRes.error ||
      productsRes.error ||
      heroRes.error
    ) {
      setError(
        ordersRes.error?.message ||
          paymentsRes.error?.message ||
          productsRes.error?.message ||
          heroRes.error?.message ||
          "Database load failed"
      );
      setLoading(false);
      return;
    }

    const paymentMap = new Map<string, PaymentRow[]>();
    for (const p of (paymentsRes.data ?? []) as PaymentRow[]) {
      const list = paymentMap.get(p.order_id) ?? [];
      list.push(p);
      paymentMap.set(p.order_id, list);
    }

    const productRows = (productsRes.data ?? []) as ProductRow[];
    const productsById = new Map(productRows.map((product) => [product.id, product]));
    setOrders(
      ((ordersRes.data ?? []) as OrderRow[]).map((o) => {
        const linkedProduct =
          (o.product_id ? productsById.get(o.product_id) : undefined) ||
          productRows.find(
            (product) =>
              (o.product_sku && product.sku === o.product_sku) ||
              (o.product_name && product.name_en === o.product_name),
          );
        return {
          ...o,
          product_id: o.product_id || linkedProduct?.id || null,
          product_name:
            o.product_name ||
            linkedProduct?.name_en ||
            "Product details not recorded",
          product_sku: o.product_sku || linkedProduct?.sku || null,
          payments: paymentMap.get(o.id) ?? [],
        };
      })
    );
    setProducts(productRows);
    setHeroSlides((heroRes.data ?? []) as HeroSlideRow[]);

    const settingsRes = await supabase
      .from("business_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();
    if (settingsRes.error) {
      const isMissingSettingsTable =
        settingsRes.error.code === "PGRST205" ||
        settingsRes.error.code === "42P01";
      setSettingsError(
        isMissingSettingsTable
          ? "Bank settings are not set up yet. Run the admin business settings migration in Supabase SQL Editor."
          : `Could not load bank settings: ${settingsRes.error.message}`,
      );
    } else {
      setSettingsError(null);
      setBusinessSettings({
        ...emptyBusinessSettings,
        ...(settingsRes.data as Partial<BusinessSettings> | null),
      });
    }

    const [appearanceRes, customThemesRes] = await Promise.all([
      supabase
        .from("site_settings")
        .select("id, color_scheme, active_custom_theme_id")
        .eq("id", "default")
        .maybeSingle(),
      supabase
        .from("site_themes")
        .select("id, name, page_color, surface_color, accent_color, highlight_color")
        .order("created_at", { ascending: false }),
    ]);
    const customThemes = customThemesRes.error
      ? []
      : ((customThemesRes.data ?? []) as CustomSiteTheme[]).filter(
          isCustomSiteTheme,
        );
    setCustomSiteThemes(customThemes);

    const isMissingThemeSchema = (code?: string) =>
      code === "PGRST205" ||
      code === "42P01" ||
      code === "PGRST204" ||
      code === "42703";
    if (appearanceRes.error) {
      setSiteAppearanceError(isMissingThemeSchema(appearanceRes.error.code)
        ? "Website themes are not set up yet. Run the site color scheme migration, then the custom site themes migration in Supabase SQL Editor."
        : `Could not load website theme settings: ${appearanceRes.error.message}`);
    } else {
      const colorScheme = isSiteColorScheme(appearanceRes.data?.color_scheme)
        ? appearanceRes.data.color_scheme
        : "default";
      const activeCustomTheme = customThemes.find(
        (theme) => theme.id === appearanceRes.data?.active_custom_theme_id,
      );
      const nextAppearance = {
        id: "default",
        color_scheme: colorScheme,
        active_custom_theme_id: activeCustomTheme?.id ?? null,
      };
      setSiteAppearance(nextAppearance);
      if (activeCustomTheme) {
        publishCustomSiteTheme(activeCustomTheme);
      } else {
        publishSiteColorScheme(colorScheme);
      }
    }
    if (customThemesRes.error) {
      setSiteAppearanceError(isMissingThemeSchema(customThemesRes.error.code)
        ? "Custom themes are not set up yet. Run the custom site themes migration in Supabase SQL Editor."
        : `Could not load custom website themes: ${customThemesRes.error.message}`);
    } else if (!appearanceRes.error) {
      setSiteAppearanceError(null);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadAll]);

  useEffect(() => {
    const channel = supabase
      .channel("filox-admin-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => void loadAll(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "payments" },
        () => void loadAll(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadAll, supabase]);

  function notify(msg: string) {
    setError(null);
    setMessage(msg);
    setTimeout(() => setMessage(null), 3500);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  async function uploadImageToStorage(
    file: File,
    folder: "products" | "hero"
  ): Promise<string | null> {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP).");
      return null;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return null;
    }

    setUploadingFolder(folder);
    setError(null);

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(`Upload failed: ${data.error || "Unknown error"}`);
        return null;
      }

      notify("Image uploaded to Supabase Storage.");
      return data.publicUrl as string;
    } catch {
      setError("Upload failed: Network error.");
      return null;
    } finally {
      setUploadingFolder(null);
    }
  }

  async function updateOrder(
    orderId: string,
    status: OrderStatus,
    trackingNumber: string | null
  ) {
    if (status === "shipped" && !trackingNumber?.trim()) {
      setError("Tracking / AWB number is required before marking an order as shipped.");
      return;
    }
    const { error: err } = await supabase
      .from("orders")
      .update({ status, tracking_number: trackingNumber?.trim() || null })
      .eq("id", orderId);
    if (err) return setError(err.message);
    notify("Order updated.");
    await loadAll();
  }

  async function updateOrderDetails(orderId: string, draft: OrderEditDraft) {
    if (
      !draft.buyer_name.trim() ||
      !draft.product_name.trim() ||
      !Number.isInteger(draft.quantity) ||
      draft.quantity < 1 ||
      !Number.isFinite(draft.unit_price) ||
      draft.unit_price < 0
    ) {
      setError("Customer, product, quantity, and unit price must be valid.");
      return;
    }

    const { error: updateError } = await supabase
      .from("orders")
      .update({
        buyer_name: draft.buyer_name.trim(),
        company_name: draft.company_name.trim(),
        country: draft.country.trim(),
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        city: draft.city.trim(),
        product_id: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          draft.product_id,
        )
          ? draft.product_id
          : null,
        product_name: draft.product_name.trim(),
        product_sku: draft.product_sku.trim() || null,
        quantity: draft.quantity,
        unit_price: draft.unit_price,
        total_amount: draft.total_amount,
        note: draft.note.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);

    if (updateError) {
      setError(`Order could not be updated: ${updateError.message}`);
      return;
    }
    notify("Order details updated.");
    await loadAll();
  }

  async function deleteOrder(order: OrderRow) {
    if (order.payments?.length) {
      setError("This order has payment history. Cancel it instead of deleting it to preserve accounts.");
      return;
    }
    if (!window.confirm(`Permanently delete ${order.order_no}? This cannot be undone.`)) {
      return;
    }

    const { error: deleteError } = await supabase
      .from("orders")
      .delete()
      .eq("id", order.id);
    if (deleteError) {
      setError(`Order could not be deleted: ${deleteError.message}`);
      return;
    }
    notify(`Order ${order.order_no} deleted.`);
    await loadAll();
  }

  async function saveBusinessSettings(event: React.FormEvent) {
    event.preventDefault();
    setSavingSettings(true);
    setError(null);
    const { error: saveError } = await supabase
      .from("business_settings")
      .upsert(
        { ...businessSettings, updated_at: new Date().toISOString() },
        { onConflict: "id" },
      );
    setSavingSettings(false);
    if (saveError) {
      setError(`Payment settings could not be saved: ${saveError.message}`);
      return;
    }
    setSettingsError(null);
    notify("Bank and payment instructions saved.");
    await loadAll();
  }

  async function saveSiteAppearance(event: React.FormEvent) {
    event.preventDefault();
    setSavingAppearance(true);
    setError(null);
    const { error: saveError } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: "default",
          color_scheme: siteAppearance.color_scheme,
          active_custom_theme_id: siteAppearance.active_custom_theme_id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );
    setSavingAppearance(false);
    if (saveError) {
      setSiteAppearanceError(
        `Website theme could not be saved: ${saveError.message}`,
      );
      return;
    }
    setSiteAppearanceError(null);
    const activeCustomTheme = customSiteThemes.find(
      (theme) => theme.id === siteAppearance.active_custom_theme_id,
    );
    if (siteAppearance.active_custom_theme_id && !activeCustomTheme) {
      setSiteAppearanceError("The selected custom theme could not be found.");
      return;
    }
    if (activeCustomTheme) {
      publishCustomSiteTheme(activeCustomTheme);
    } else {
      publishSiteColorScheme(siteAppearance.color_scheme);
    }
    notify("Website color scheme published.");
  }

  async function saveCustomSiteTheme(event: React.FormEvent) {
    event.preventDefault();
    const name = customThemeDraft.name.trim();
    if (
      !name ||
      name.length > 40 ||
      ![
        customThemeDraft.page_color,
        customThemeDraft.surface_color,
        customThemeDraft.accent_color,
        customThemeDraft.highlight_color,
      ].every(isHexColor)
    ) {
      setSiteAppearanceError(
        "Enter a theme name (up to 40 characters) and valid colors.",
      );
      return;
    }

    setSavingCustomTheme(true);
    setSiteAppearanceError(null);
    const themePayload = { ...customThemeDraft, name };
    const themeResult = editingCustomThemeId
      ? await supabase
          .from("site_themes")
          .update({ ...themePayload, updated_at: new Date().toISOString() })
          .eq("id", editingCustomThemeId)
          .select(
            "id, name, page_color, surface_color, accent_color, highlight_color",
          )
          .single()
      : await supabase
          .from("site_themes")
          .insert(themePayload)
          .select(
            "id, name, page_color, surface_color, accent_color, highlight_color",
          )
          .single();
    setSavingCustomTheme(false);
    if (themeResult.error) {
      setSiteAppearanceError(
        `Custom theme could not be saved: ${themeResult.error.message}`,
      );
      return;
    }
    if (!isCustomSiteTheme(themeResult.data)) {
      setSiteAppearanceError("Supabase returned invalid custom theme data.");
      return;
    }

    const savedTheme = themeResult.data;
    setCustomSiteThemes((current) => [
      savedTheme,
      ...current.filter((theme) => theme.id !== savedTheme.id),
    ]);
    const { error: appearanceError } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: "default",
          color_scheme: "default",
          active_custom_theme_id: savedTheme.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );
    if (appearanceError) {
      setSiteAppearanceError(
        `Theme was saved, but could not be published: ${appearanceError.message}`,
      );
      return;
    }

    setSiteAppearance({
      id: "default",
      color_scheme: "default",
      active_custom_theme_id: savedTheme.id,
    });
    publishCustomSiteTheme(savedTheme);
    setCustomThemeDraft(emptyCustomThemeDraft);
    setEditingCustomThemeId(null);
    setSiteAppearanceError(null);
    notify("Custom theme saved and published.");
  }

  function editCustomSiteTheme(theme: CustomSiteTheme) {
    setEditingCustomThemeId(theme.id);
    setCustomThemeDraft({
      name: theme.name,
      page_color: theme.page_color,
      surface_color: theme.surface_color,
      accent_color: theme.accent_color,
      highlight_color: theme.highlight_color,
    });
  }

  async function deleteCustomSiteTheme(theme: CustomSiteTheme) {
    if (!window.confirm(`Delete the custom theme "${theme.name}"?`)) return;
    const isActive = siteAppearance.active_custom_theme_id === theme.id;
    if (isActive) {
      const { error: appearanceError } = await supabase
        .from("site_settings")
        .upsert(
          {
            id: "default",
            color_scheme: "default",
            active_custom_theme_id: null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" },
        );
      if (appearanceError) {
        setSiteAppearanceError(
          `Could not switch away from this theme: ${appearanceError.message}`,
        );
        return;
      }
    }

    const { error: deleteError } = await supabase
      .from("site_themes")
      .delete()
      .eq("id", theme.id);
    if (deleteError) {
      setSiteAppearanceError(
        `Custom theme could not be deleted: ${deleteError.message}`,
      );
      return;
    }
    setCustomSiteThemes((current) =>
      current.filter((item) => item.id !== theme.id),
    );
    if (editingCustomThemeId === theme.id) {
      setEditingCustomThemeId(null);
      setCustomThemeDraft(emptyCustomThemeDraft);
    }
    if (isActive) {
      setSiteAppearance(defaultSiteAppearance);
      publishSiteColorScheme("default");
    }
    notify(`Custom theme "${theme.name}" deleted.`);
  }

  async function importProductFile(file: File) {
    setImportingProducts(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/import-products", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Product import failed.");

      const imported = Number(result.inserted || 0) + Number(result.updated || 0);
      notify(`Imported ${result.inserted} new products and updated ${result.updated}.`);
      if (result.errors?.length) {
        setError(result.errors.slice(0, 5).join(" "));
      }
      if (imported) await loadAll();
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : "Product import failed.");
    } finally {
      setImportingProducts(false);
    }
  }

  function csvEscape(value: unknown): string {
    const raw = String(value ?? "");
    const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replaceAll('"', '""')}"`;
  }

  function downloadProductCsv(template = false) {
    const headers = [
      "sku",
      "name_en",
      "name_es",
      "category",
      "description_en",
      "description_es",
      "price",
      "currency",
      "image_url",
      "is_active",
      "sort_order",
    ];
    const rows = template
      ? [[
          "FLX-001",
          "Dental Explorer",
          "Explorador dental",
          "Dental Instruments",
          "Stainless steel instrument",
          "Instrumento de acero inoxidable",
          "12.50",
          "USD",
          "",
          "true",
          "1",
        ]]
      : products.map((product) => [
          product.sku,
          product.name_en,
          product.name_es,
          product.category,
          product.description_en,
          product.description_es,
          product.price,
          product.currency,
          product.image_url || "",
          product.is_active,
          product.sort_order,
        ]);
    const contents = [headers, ...rows]
      .map((row) => row.map(csvEscape).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", contents], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = template ? "filox-products-template.csv" : "filox-products.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function printProductList() {
    const printWindow = window.open("", "_blank", "width=1000,height=750");
    if (!printWindow) {
      setError("Allow pop-ups to print the product list.");
      return;
    }
    const escapeHtml = (value: unknown) =>
      String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
    printWindow.document.write(`
      <!doctype html><html><head><title>FILOX Product List</title>
      <style>
        body{font:14px Arial,sans-serif;color:#111;margin:24px}
        h1{margin-bottom:4px}p{color:#555}
        table{width:100%;border-collapse:collapse;margin-top:20px}
        th,td{border:1px solid #bbb;padding:8px;text-align:left}
        th{background:#eee}
        @media print{body{margin:12mm}}
      </style></head><body>
      <h1>${escapeHtml(businessSettings.business_name)}</h1>
      <p>Product list · ${products.length} products · ${escapeHtml(new Date().toLocaleDateString())}</p>
      <table><thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Price</th><th>Status</th></tr></thead>
      <tbody>${products.map((product) => `<tr><td>${escapeHtml(product.sku)}</td><td>${escapeHtml(product.name_en)}</td><td>${escapeHtml(product.category)}</td><td>${escapeHtml(product.currency)} ${Number(product.price).toFixed(2)}</td><td>${product.is_active ? "Active" : "Hidden"}</td></tr>`).join("")}</tbody></table>
      <script>window.onload=()=>window.print()</script></body></html>
    `);
    printWindow.document.close();
  }

  async function upsertOrderPayment(
    order: OrderRow,
    paymentStatus: PaymentStatus,
    paymentMethod: PaymentMethod,
    amountPaid: number,
    transactionRef: string,
    receiptUrl: string
  ) {
    if (!Number.isFinite(amountPaid) || amountPaid < 0) {
      setError("Payment amount cannot be negative.");
      return;
    }

    const orderTotal = Number(order.total_amount || 0);
    if (paymentStatus !== "refunded" && amountPaid > orderTotal) {
      setError(`Payment cannot exceed order total (${order.currency} ${orderTotal.toFixed(2)}).`);
      return;
    }

    if (paymentStatus === "paid" && amountPaid < orderTotal && orderTotal > 0) {
      setError("Paid status requires the full order amount.");
      return;
    }

    const existing = order.payments?.[0];
    const payload = {
      order_id: order.id,
      payment_method: paymentMethod,
      amount_paid: amountPaid,
      currency: order.currency || "USD",
      payment_status: paymentStatus,
      transaction_ref: transactionRef.trim() || null,
      receipt_url: receiptUrl.trim() || null,
      paid_at:
        paymentStatus === "paid" || paymentStatus === "partial"
          ? existing?.paid_at || new Date().toISOString()
          : null,
    };
    const res = existing
      ? await supabase.from("payments").update(payload).eq("id", existing.id)
      : await supabase.from("payments").insert(payload);
    if (res.error) return setError(res.error.message);
    notify("Payment status saved.");
    await loadAll();
  }

  function resetProductForm() {
    setEditingProductId(null);
    setProductForm({
      sku: "",
      name_en: "",
      name_es: "",
      category: "Dental Instruments",
      description_en: "",
      description_es: "",
      price: "0",
      currency: "USD",
      image_url: "",
      is_active: true,
      sort_order: "0",
    });
  }

  function startEditProduct(p: ProductRow) {
    setEditingProductId(p.id);
    setProductForm({
      sku: p.sku,
      name_en: p.name_en,
      name_es: p.name_es,
      category: p.category,
      description_en: p.description_en,
      description_es: p.description_es,
      price: String(p.price),
      currency: p.currency,
      image_url: p.image_url ?? "",
      is_active: p.is_active,
      sort_order: String(p.sort_order),
    });
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      sku: productForm.sku.trim(),
      name_en: productForm.name_en.trim(),
      name_es: productForm.name_es.trim() || productForm.name_en.trim(),
      category: productForm.category.trim(),
      description_en: productForm.description_en.trim(),
      description_es:
        productForm.description_es.trim() || productForm.description_en.trim(),
      price: Number(productForm.price) || 0,
      currency: productForm.currency || "USD",
      image_url: productForm.image_url.trim() || null,
      is_active: productForm.is_active,
      sort_order: Number(productForm.sort_order) || 0,
    };
    const res = editingProductId
      ? await supabase.from("products").update(payload).eq("id", editingProductId)
      : await supabase.from("products").insert(payload);
    if (res.error) return setError(res.error.message);
    notify(editingProductId ? "Product updated." : "Product added.");
    resetProductForm();
    await loadAll();
  }

  async function deleteProduct(id: string) {
    const { error: err } = await supabase.from("products").delete().eq("id", id);
    if (err) return setError(err.message);
    notify("Product deleted.");
    await loadAll();
  }

  function resetHeroForm() {
    setEditingHeroId(null);
    setHeroForm({
      title_en: "",
      title_es: "",
      subtitle_en: "",
      subtitle_es: "",
      cta_text_en: "Explore Catalog",
      cta_text_es: "Ver Catálogo",
      cta_link: "/products",
      image_url: "",
      sort_order: "0",
      is_active: true,
    });
  }

  function startEditHero(s: HeroSlideRow) {
    setEditingHeroId(s.id);
    setHeroForm({
      title_en: s.title_en,
      title_es: s.title_es,
      subtitle_en: s.subtitle_en,
      subtitle_es: s.subtitle_es,
      cta_text_en: s.cta_text_en,
      cta_text_es: s.cta_text_es,
      cta_link: s.cta_link,
      image_url: s.image_url,
      sort_order: String(s.sort_order),
      is_active: s.is_active,
    });
  }

  async function saveHeroSlide(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title_en: heroForm.title_en.trim(),
      title_es: heroForm.title_es.trim() || heroForm.title_en.trim(),
      subtitle_en: heroForm.subtitle_en.trim(),
      subtitle_es: heroForm.subtitle_es.trim() || heroForm.subtitle_en.trim(),
      cta_text_en: heroForm.cta_text_en.trim() || "Explore Catalog",
      cta_text_es: heroForm.cta_text_es.trim() || "Ver Catálogo",
      cta_link: heroForm.cta_link.trim() || "/products",
      image_url: heroForm.image_url.trim(),
      sort_order: Number(heroForm.sort_order) || 0,
      is_active: heroForm.is_active,
    };
    const res = editingHeroId
      ? await supabase
          .from("hero_slides")
          .update(payload)
          .eq("id", editingHeroId)
      : await supabase.from("hero_slides").insert(payload);
    if (res.error) return setError(res.error.message);
    notify(editingHeroId ? "Hero slide updated." : "Hero slide added.");
    resetHeroForm();
    await loadAll();
  }

  async function deleteHeroSlide(id: string) {
    const { error: err } = await supabase
      .from("hero_slides")
      .delete()
      .eq("id", id);
    if (err) return setError(err.message);
    notify("Hero slide deleted.");
    await loadAll();
  }

  const normalizedOrderSearch = orderSearch.trim().toLowerCase();
  const statusOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);
  const filteredOrders = normalizedOrderSearch
    ? statusOrders.filter((order) =>
        [
          order.order_no,
          order.buyer_name,
          order.company_name,
          order.country,
          order.email,
          order.phone,
          order.city,
          order.product_name,
          order.tracking_number,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(normalizedOrderSearch),
      )
    : statusOrders;

  const collectedRevenue = orders.reduce((sum, order) => {
    if (order.status === "cancelled") return sum;
    const collected = (order.payments ?? [])
      .filter((payment) => payment.payment_status !== "refunded")
      .reduce(
        (paymentSum, payment) =>
          paymentSum +
          (payment.payment_status === "paid" ||
          payment.payment_status === "partial"
            ? Number(payment.amount_paid || 0)
            : 0),
        0,
      );
    return sum + collected;
  }, 0);
  const outstandingBalance = orders.reduce((sum, order) => {
    if (order.status === "cancelled") return sum;
    const collected = (order.payments ?? [])
      .filter((payment) => payment.payment_status !== "refunded")
      .reduce(
        (paymentSum, payment) =>
          paymentSum +
          (payment.payment_status === "paid" ||
          payment.payment_status === "partial"
            ? Number(payment.amount_paid || 0)
            : 0),
        0,
      );
    return sum + Math.max(Number(order.total_amount || 0) - collected, 0);
  }, 0);
  const activeOrderValue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
  const stats = {
    totalOrders: orders.length,
    receivedOrders: orders.filter((order) => order.status === "received").length,
    pendingOrders: orders.filter((order) => order.status === "pending").length,
    shippedOrders: orders.filter((order) => order.status === "shipped").length,
    cancelledOrders: orders.filter((order) => order.status === "cancelled").length,
    activeOrderValue,
    collectedRevenue,
    outstandingBalance,
    products: products.length,
  };
  const databaseProductNames = new Set(
    products.map((product) => product.name_en.trim().toLowerCase()),
  );
  const orderProductOptions: ProductRow[] = [
    ...products,
    ...catalogProducts
      .filter(
        (product) =>
          !databaseProductNames.has(product.name.trim().toLowerCase()) &&
          !products.some((databaseProduct) => databaseProduct.sku === getCatalogSku(product)),
      )
      .map((product, index) => ({
        id: product.id,
        sku: getCatalogSku(product),
        name_en: product.name,
        name_es: product.name,
        category: "Dental Instruments",
        description_en: product.description,
        description_es: product.description,
        price: product.priceMxn,
        currency: "MXN",
        image_url: product.image,
        is_active: true,
        sort_order: products.length + index,
      })),
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-white">Filox Admin Dashboard</h1>
          <p className="text-xs text-slate-400">{userEmail}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadAll}
            className="rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
          >
            Refresh
          </button>
          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600/90 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
          >
            Logout
          </button>
        </div>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-slate-800 bg-slate-900/60 px-6 py-3">
        {(
          [
            ["overview", "Overview"],
            ["orders", "Orders & Payments"],
            ["products", "Products"],
            ["payments", "Payment Settings"],
            ["appearance", "Website Theme"],
            ["hero", "Hero Section"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === id
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-6xl space-y-6 p-6">
        {message && (
          <div className="rounded-lg border border-emerald-700 bg-emerald-950/60 px-4 py-2.5 text-sm text-emerald-300">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-700 bg-red-950/60 px-4 py-2.5 text-sm text-red-300">
            {error}
          </div>
        )}
        {loading && <p className="text-sm text-slate-400">Loading...</p>}

        {activeTab === "overview" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Orders" value={String(stats.totalOrders)} />
            <StatCard title="New / Received" value={String(stats.receivedOrders)} />
            <StatCard title="Pending" value={String(stats.pendingOrders)} />
            <StatCard title="Shipped" value={String(stats.shippedOrders)} />
            <StatCard title="Cancelled" value={String(stats.cancelledOrders)} />
            <StatCard
              title="Active Order Value"
              value={`MXN ${stats.activeOrderValue.toFixed(2)}`}
            />
            <StatCard
              title="Collected"
              value={`MXN ${stats.collectedRevenue.toFixed(2)}`}
            />
            <StatCard
              title="Outstanding Balance"
              value={`MXN ${stats.outstandingBalance.toFixed(2)}`}
            />
            <StatCard title="Products" value={String(stats.products)} />
          </div>
        )}

        {activeTab === "orders" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(
                  ["all", "received", "pending", "shipped", "cancelled"] as const
                ).map((st) => {
                  const count =
                    st === "all"
                      ? orders.length
                      : orders.filter((order) => order.status === st).length;
                  return (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase ${
                        statusFilter === st
                          ? "bg-blue-600 text-white"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {st} ({count})
                    </button>
                  );
                })}
              </div>
              <input
                type="search"
                value={orderSearch}
                onChange={(event) => setOrderSearch(event.target.value)}
                placeholder="Search order, customer, phone, product..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm sm:w-80"
              />
            </div>
            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
                No orders match this filter or search.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onSaveOrder={updateOrder}
                  onSaveDetails={updateOrderDetails}
                  onSavePayment={upsertOrderPayment}
                  onDeleteOrder={deleteOrder}
                  products={orderProductOptions}
                  businessSettings={businessSettings}
                />
              ))
            )}
          </section>
        )}

        {activeTab === "payments" && (
          <section className="grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={saveBusinessSettings}
              className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <div>
                <h2 className="text-lg font-semibold text-white">Bank transfer details</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Saved details appear on printed order invoices and can be copied from each order.
                </p>
              </div>
              {settingsError && (
                <p className="rounded-lg border border-amber-700 bg-amber-950/50 p-3 text-sm text-amber-200">
                  {settingsError}
                </p>
              )}
              <input
                required
                placeholder="Business name"
                value={businessSettings.business_name}
                onChange={(event) =>
                  setBusinessSettings({ ...businessSettings, business_name: event.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  placeholder="Bank name"
                  value={businessSettings.bank_name}
                  onChange={(event) =>
                    setBusinessSettings({ ...businessSettings, bank_name: event.target.value })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Account holder name"
                  value={businessSettings.account_name}
                  onChange={(event) =>
                    setBusinessSettings({ ...businessSettings, account_name: event.target.value })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  placeholder="Account number"
                  value={businessSettings.account_number}
                  onChange={(event) =>
                    setBusinessSettings({ ...businessSettings, account_number: event.target.value })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  placeholder="CLABE (if applicable)"
                  value={businessSettings.clabe}
                  onChange={(event) =>
                    setBusinessSettings({ ...businessSettings, clabe: event.target.value })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  placeholder="IBAN (if applicable)"
                  value={businessSettings.iban}
                  onChange={(event) =>
                    setBusinessSettings({ ...businessSettings, iban: event.target.value })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  placeholder="SWIFT / BIC (international)"
                  value={businessSettings.swift_bic}
                  onChange={(event) =>
                    setBusinessSettings({ ...businessSettings, swift_bic: event.target.value })
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <input
                placeholder="Bank address (optional)"
                value={businessSettings.bank_address}
                onChange={(event) =>
                  setBusinessSettings({ ...businessSettings, bank_address: event.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Payment instructions / payment reference instructions"
                value={businessSettings.payment_instructions}
                onChange={(event) =>
                  setBusinessSettings({
                    ...businessSettings,
                    payment_instructions: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingSettings ? "Saving..." : "Save bank details"}
              </button>
            </form>

            <div className="space-y-4">
              <div className="rounded-xl border border-violet-800 bg-violet-950/30 p-5">
                <h2 className="text-lg font-semibold text-white">Online card payments</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Stripe Checkout is available from each order using “Create Online Payment Link”.
                  Send the link to the customer. Stripe confirms successful payments via the webhook.
                </p>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-300">
                  <li>Add <code>STRIPE_SECRET_KEY</code> and <code>STRIPE_WEBHOOK_SECRET</code> as server environment variables.</li>
                  <li>In Stripe, add webhook endpoint <code>/api/payments/webhook</code>.</li>
                  <li>Subscribe it to <code>checkout.session.completed</code>.</li>
                  <li>Use Stripe test keys and test a payment before switching to live keys.</li>
                </ol>
                <p className="mt-3 text-xs text-amber-200">
                  Never enter Stripe secret keys or bank credentials in this form; this form stores only the customer-facing bank instructions.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                <h3 className="font-semibold text-white">How to record bank transfers</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Open an order, verify the transfer in your bank account, then record the amount,
                  payment method, transaction reference, and receipt URL. Only mark it paid after
                  the money is confirmed.
                </p>
              </div>
            </div>
          </section>
        )}

        {activeTab === "appearance" && (
          <section className="mx-auto max-w-4xl">
            <form
              onSubmit={saveSiteAppearance}
              className="space-y-5 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
            >
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Website color scheme
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Choose a palette and open the website preview before
                  publishing it for every visitor.
                </p>
              </div>
              {siteAppearanceError && (
                <p className="rounded-lg border border-amber-700 bg-amber-950/50 p-3 text-sm text-amber-200">
                  {siteAppearanceError}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {siteColorSchemes.map((scheme) => (
                  <label
                    key={scheme.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      siteAppearance.color_scheme === scheme.id
                        ? "border-blue-500 bg-blue-950/30"
                        : "border-slate-700 bg-slate-950/60 hover:border-slate-500"
                    }`}
                  >
                    <input
                      type="radio"
                      name="site-color-scheme"
                      value={scheme.id}
                      checked={
                        !siteAppearance.active_custom_theme_id &&
                        siteAppearance.color_scheme === scheme.id
                      }
                      onChange={() => {
                        setSiteAppearance({
                          id: "default",
                          color_scheme: scheme.id,
                          active_custom_theme_id: null,
                        });
                        publishSiteColorScheme(scheme.id);
                      }}
                      className="mt-1 accent-blue-500"
                    />
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid h-10 w-10 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded-lg border border-white/20"
                    >
                      {scheme.colors.map((color) => (
                        <span
                          key={color}
                          className="block"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-white">
                        {scheme.name}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-slate-400">
                        {scheme.description}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-white">
                  Your custom themes
                </h3>
                {customSiteThemes.length ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {customSiteThemes.map((theme) => (
                      <div
                        key={theme.id}
                        className={`rounded-xl border p-3 ${
                          siteAppearance.active_custom_theme_id === theme.id
                            ? "border-blue-500 bg-blue-950/30"
                            : "border-slate-700 bg-slate-950/60"
                        }`}
                      >
                        <label className="flex cursor-pointer items-start gap-3">
                          <input
                            type="radio"
                            name="site-color-scheme"
                            value={`custom-${theme.id}`}
                            checked={
                              siteAppearance.active_custom_theme_id ===
                              theme.id
                            }
                            onChange={() => {
                              setSiteAppearance({
                                id: "default",
                                color_scheme: "default",
                                active_custom_theme_id: theme.id,
                              });
                              publishCustomSiteTheme(theme);
                            }}
                            className="mt-1 accent-blue-500"
                          />
                          <span
                            aria-hidden="true"
                            className="mt-0.5 grid h-10 w-10 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded-lg border border-white/20"
                          >
                            {[
                              theme.page_color,
                              theme.surface_color,
                              theme.accent_color,
                              theme.highlight_color,
                            ].map((color) => (
                              <span
                                key={color}
                                className="block"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-white">
                              {theme.name}
                            </span>
                            <span className="mt-1 block text-xs text-slate-400">
                              Custom four-color palette
                            </span>
                          </span>
                        </label>
                        <div className="mt-3 flex gap-2 pl-7">
                          <button
                            type="button"
                            onClick={() => editCustomSiteTheme(theme)}
                            className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteCustomSiteTheme(theme)}
                            className="rounded-md border border-red-900 px-3 py-1.5 text-xs text-red-300 hover:bg-red-950"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Create a custom palette below to keep it here for reuse.
                  </p>
                )}
              </div>
              <p className="text-xs text-slate-500">
                The preview link only applies the selected palette in that tab.
                Save to publish the change across the website.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={savingAppearance}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {savingAppearance ? "Publishing..." : "Save and publish theme"}
                </button>
                <a
                  href={
                    siteAppearance.active_custom_theme_id
                      ? `/?themePreviewCustom=${siteAppearance.active_custom_theme_id}`
                      : `/?themePreview=${siteAppearance.color_scheme}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800"
                >
                  Preview website
                </a>
              </div>
            </form>
            <form
              onSubmit={saveCustomSiteTheme}
              className="mt-5 space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
            >
              <div>
                <h2 className="text-base font-semibold text-white">
                  {editingCustomThemeId ? "Edit custom theme" : "Create a custom theme"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Choose four colors. Text color is automatically selected for
                  contrast, and the hero carousel follows your accent colors.
                </p>
              </div>
              <label className="block space-y-1.5 text-sm text-slate-300">
                <span>Theme name</span>
                <input
                  required
                  maxLength={40}
                  value={customThemeDraft.name}
                  onChange={(event) =>
                    setCustomThemeDraft({
                      ...customThemeDraft,
                      name: event.target.value,
                    })
                  }
                  placeholder="e.g. Ocean Teal"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["page_color", "Page background"],
                    ["surface_color", "Cards and panels"],
                    ["accent_color", "Primary accent"],
                    ["highlight_color", "Secondary highlight"],
                  ] as [
                    keyof Omit<CustomSiteThemeDraft, "name">,
                    string,
                  ][]
                ).map(([field, label]) => (
                  <label
                    key={field}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-300"
                  >
                    <span>{label}</span>
                    <span className="flex items-center gap-2">
                      <code className="text-xs text-slate-500">
                        {customThemeDraft[field]}
                      </code>
                      <input
                        type="color"
                        aria-label={label}
                        value={customThemeDraft[field]}
                        onChange={(event) =>
                          setCustomThemeDraft({
                            ...customThemeDraft,
                            [field]: event.target.value,
                          })
                        }
                        className="h-9 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                    </span>
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={savingCustomTheme}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {savingCustomTheme
                    ? "Saving..."
                    : editingCustomThemeId
                      ? "Save and publish changes"
                      : "Create and publish theme"}
                </button>
                {editingCustomThemeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCustomThemeId(null);
                      setCustomThemeDraft(emptyCustomThemeDraft);
                    }}
                    className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        {activeTab === "products" && (
          <section className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-4 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-white">Product list tools</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Import .xlsx, .csv, or selectable-text .pdf (up to 500 products / 10 MB).
                    Required columns: SKU, name_en, price. Existing SKU rows are updated.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadProductCsv(true)}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    Download import template
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadProductCsv()}
                    className="rounded-lg border border-blue-700 px-3 py-2 text-xs text-blue-200 hover:bg-blue-950"
                  >
                    Download product list (CSV)
                  </button>
                  <button
                    type="button"
                    onClick={printProductList}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    Print product list
                  </button>
                </div>
              </div>
              <label className="block text-xs font-medium text-slate-300">
                Upload product sheet
                <input
                  type="file"
                  accept=".xlsx,.csv,.pdf,application/pdf,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  disabled={importingProducts}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void importProductFile(file);
                    event.target.value = "";
                  }}
                  className="mt-2 block w-full text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-medium file:text-white"
                />
              </label>
              {importingProducts && (
                <p className="text-sm text-blue-300">Importing products...</p>
              )}
            </div>
            <form
              onSubmit={saveProduct}
              className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="text-base font-semibold">
                {editingProductId ? "Edit Product" : "Add New Product"}
              </h2>
              <input
                required
                placeholder="SKU (e.g. FLX-001)"
                value={productForm.sku}
                onChange={(e) =>
                  setProductForm({ ...productForm, sku: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Name (EN)"
                value={productForm.name_en}
                onChange={(e) =>
                  setProductForm({ ...productForm, name_en: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                placeholder="Name (ES)"
                value={productForm.name_es}
                onChange={(e) =>
                  setProductForm({ ...productForm, name_es: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Category"
                value={productForm.category}
                onChange={(e) =>
                  setProductForm({ ...productForm, category: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="Price"
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm({ ...productForm, price: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Sort Order"
                  value={productForm.sort_order}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      sort_order: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <select
                value={productForm.currency}
                onChange={(e) =>
                  setProductForm({ ...productForm, currency: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              >
                <option value="USD">USD - US Dollar</option>
                <option value="MXN">MXN - Mexican Peso</option>
                <option value="EUR">EUR - Euro</option>
              </select>
              <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
                <label className="block text-xs font-medium text-slate-300">
                  Product Image (Upload to filox-media)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingFolder === "products"}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadImageToStorage(file, "products");
                    if (url)
                      setProductForm((prev) => ({ ...prev, image_url: url }));
                    e.target.value = "";
                  }}
                  className="w-full text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
                />
                {uploadingFolder === "products" && (
                  <p className="text-xs text-blue-400">Uploading image...</p>
                )}
                <input
                  placeholder="Or paste Image URL"
                  value={productForm.image_url}
                  onChange={(e) =>
                    setProductForm({ ...productForm, image_url: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs"
                />
                {productForm.image_url && (
                  <img
                    src={productForm.image_url}
                    alt="Product preview"
                    className="h-24 w-full rounded-md border border-slate-800 object-cover"
                  />
                )}
              </div>
              <textarea
                rows={3}
                placeholder="Description (EN)"
                value={productForm.description_en}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    description_en: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Description (ES)"
                value={productForm.description_es}
                onChange={(e) =>
                  setProductForm({
                    ...productForm,
                    description_es: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={productForm.is_active}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      is_active: e.target.checked,
                    })
                  }
                />
                Active on storefront
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={uploadingFolder === "products"}
                  className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {editingProductId ? "Update Product" : "Save Product"}
                </button>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3 lg:col-span-2">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3">
                <input
                  type="search"
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                  placeholder="Search SKU, product, or category..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
                <span className="whitespace-nowrap text-xs text-slate-400">
                  {products.filter((product) =>
                    `${product.sku} ${product.name_en} ${product.category}`
                      .toLowerCase()
                      .includes(productSearch.trim().toLowerCase()),
                  ).length} shown
                </span>
              </div>
              {products
                .filter((p) =>
                  `${p.sku} ${p.name_en} ${p.name_es} ${p.category}`
                    .toLowerCase()
                    .includes(productSearch.trim().toLowerCase()),
                )
                .map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div className="flex items-center gap-3">
                    {p.image_url && (
                      <img
                        src={p.image_url}
                        alt={p.name_en}
                        className="h-14 w-14 rounded-lg border border-slate-800 object-cover"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-white">
                        {p.name_en}{" "}
                        <span className="text-xs text-slate-400">({p.sku})</span>
                      </p>
                      <p className="text-xs text-slate-400">
                        {p.category} • ${Number(p.price).toFixed(2)} •{" "}
                        {p.is_active ? "Active" : "Hidden"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditProduct(p)}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs hover:bg-slate-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteProduct(p.id)}
                      className="rounded-lg bg-red-600/80 px-3 py-1.5 text-xs text-white hover:bg-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "hero" && (
          <section className="grid gap-6 lg:grid-cols-3">
            <form
              onSubmit={saveHeroSlide}
              className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="text-base font-semibold">
                {editingHeroId ? "Edit Hero Slide" : "Add Hero Slide"}
              </h2>
              <input
                required
                placeholder="Title (EN)"
                value={heroForm.title_en}
                onChange={(e) =>
                  setHeroForm({ ...heroForm, title_en: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                placeholder="Title (ES)"
                value={heroForm.title_es}
                onChange={(e) =>
                  setHeroForm({ ...heroForm, title_es: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                placeholder="Subtitle (EN)"
                value={heroForm.subtitle_en}
                onChange={(e) =>
                  setHeroForm({ ...heroForm, subtitle_en: e.target.value })
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
              />
              <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
                <label className="block text-xs font-medium text-slate-300">
                  Hero Banner (Upload to filox-media)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingFolder === "hero"}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadImageToStorage(file, "hero");
                    if (url) setHeroForm((prev) => ({ ...prev, image_url: url }));
                    e.target.value = "";
                  }}
                  className="w-full text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
                />
                {uploadingFolder === "hero" && (
                  <p className="text-xs text-blue-400">Uploading banner...</p>
                )}
                <input
                  required
                  placeholder="Or paste Image URL"
                  value={heroForm.image_url}
                  onChange={(e) =>
                    setHeroForm({ ...heroForm, image_url: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs"
                />
                {heroForm.image_url && (
                  <img
                    src={heroForm.image_url}
                    alt="Hero preview"
                    className="h-24 w-full rounded-md border border-slate-800 object-cover"
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="CTA Link"
                  value={heroForm.cta_link}
                  onChange={(e) =>
                    setHeroForm({ ...heroForm, cta_link: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Sort Order"
                  value={heroForm.sort_order}
                  onChange={(e) =>
                    setHeroForm({ ...heroForm, sort_order: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={heroForm.is_active}
                  onChange={(e) =>
                    setHeroForm({ ...heroForm, is_active: e.target.checked })
                  }
                />
                Active slide
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={uploadingFolder === "hero"}
                  className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {editingHeroId ? "Update Slide" : "Save Slide"}
                </button>
                {editingHeroId && (
                  <button
                    type="button"
                    onClick={resetHeroForm}
                    className="rounded-lg border border-slate-700 px-3 py-2 text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3 lg:col-span-2">
              {heroSlides.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div className="flex items-center gap-3">
                    {s.image_url && (
                      <img
                        src={s.image_url}
                        alt={s.title_en}
                        className="h-14 w-24 rounded-lg border border-slate-800 object-cover"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-white">{s.title_en}</p>
                      <p className="text-xs text-slate-400">
                        Order #{s.sort_order} •{" "}
                        {s.is_active ? "Active" : "Hidden"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEditHero(s)}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs hover:bg-slate-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteHeroSlide(s.id)}
                      className="rounded-lg bg-red-600/80 px-3 py-1.5 text-xs text-white hover:bg-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

function OrderCard({
  order,
  onSaveOrder,
  onSaveDetails,
  onSavePayment,
  onDeleteOrder,
  products,
  businessSettings,
}: {
  order: OrderRow;
  onSaveOrder: (
    orderId: string,
    status: OrderStatus,
    trackingNumber: string | null
  ) => Promise<void>;
  onSaveDetails: (orderId: string, draft: OrderEditDraft) => Promise<void>;
  onSavePayment: (
    order: OrderRow,
    paymentStatus: PaymentStatus,
    paymentMethod: PaymentMethod,
    amountPaid: number,
    transactionRef: string,
    receiptUrl: string
  ) => Promise<void>;
  onDeleteOrder: (order: OrderRow) => Promise<void>;
  products: ProductRow[];
  businessSettings: BusinessSettings;
}) {
  const latestPayment = order.payments?.[0];
  const linkedProduct = products.find(
    (product) =>
      product.id === order.product_id ||
      (order.product_sku && product.sku === order.product_sku) ||
      (order.product_name &&
        order.product_name !== "Product details not recorded" &&
        product.name_en === order.product_name),
  );
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [tracking, setTracking] = useState(order.tracking_number ?? "");
  const [payStatus, setPayStatus] = useState<PaymentStatus>(
    latestPayment?.payment_status ?? "unpaid"
  );
  const [payMethod, setPayMethod] = useState<PaymentMethod>(
    latestPayment?.payment_method ?? "wire_tt"
  );
  const [amountPaid, setAmountPaid] = useState(
    String(latestPayment?.amount_paid ?? 0)
  );
  const [txRef, setTxRef] = useState(latestPayment?.transaction_ref ?? "");
  const [receiptUrl, setReceiptUrl] = useState(latestPayment?.receipt_url ?? "");
  const [paymentLinkUrl, setPaymentLinkUrl] = useState(
    latestPayment?.payment_link_url ?? "",
  );
  const [creatingPaymentLink, setCreatingPaymentLink] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [editingDetails, setEditingDetails] = useState(false);
  const [draft, setDraft] = useState<OrderEditDraft>({
    buyer_name: order.buyer_name || "",
    company_name: order.company_name || "",
    country: order.country || "",
    email: order.email || "",
    phone: order.phone || "",
    city: order.city || "",
    product_id: order.product_id || linkedProduct?.id || "",
    product_name:
      order.product_name === "Product details not recorded"
        ? linkedProduct?.name_en || ""
        : order.product_name || linkedProduct?.name_en || "",
    product_sku: order.product_sku || linkedProduct?.sku || "",
    quantity: Number(order.quantity || 1),
    unit_price: Number(
      order.unit_price ??
        linkedProduct?.price ??
        Number(order.total_amount || 0) / Number(order.quantity || 1),
    ),
    total_amount: Number(order.total_amount || 0),
    note: order.note || "",
  });
  const collected = (order.payments ?? [])
    .filter((payment) => payment.payment_status !== "refunded")
    .reduce(
      (sum, payment) =>
        sum +
        (payment.payment_status === "paid" || payment.payment_status === "partial"
          ? Number(payment.amount_paid || 0)
          : 0),
      0,
    );
  const balance = Math.max(Number(order.total_amount || 0) - collected, 0);
  const itemName =
    order.product_name && order.product_name !== "Product details not recorded"
      ? order.product_name
      : linkedProduct?.name_en || "Product details not recorded";
  const itemSku = order.product_sku || linkedProduct?.sku || "Not recorded";
  const itemQuantity = Number(order.quantity || 1);
  const hasRecordedUnitPrice = order.unit_price !== null && order.unit_price !== undefined;
  const itemUnitPrice = Number(
    order.unit_price ??
      linkedProduct?.price ??
      Number(order.total_amount || 0) / itemQuantity,
  );
  const bankDetailsText = [
    businessSettings.business_name,
    businessSettings.bank_name && `Bank: ${businessSettings.bank_name}`,
    businessSettings.account_name && `Account name: ${businessSettings.account_name}`,
    businessSettings.account_number && `Account number: ${businessSettings.account_number}`,
    businessSettings.clabe && `CLABE: ${businessSettings.clabe}`,
    businessSettings.iban && `IBAN: ${businessSettings.iban}`,
    businessSettings.swift_bic && `SWIFT/BIC: ${businessSettings.swift_bic}`,
    businessSettings.bank_address && `Bank address: ${businessSettings.bank_address}`,
    businessSettings.payment_instructions,
    `Payment reference: ${order.order_no}`,
  ]
    .filter(Boolean)
    .join("\n");

  function printOrder() {
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;
    const safe = (value: unknown) =>
      String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Invoice ${safe(order.order_no)}</title>
          <style>
            body { font-family: Arial, sans-serif; color: #111; margin: 32px; }
            .header { display:flex; justify-content:space-between; border-bottom:2px solid #111; padding-bottom:16px; }
            .grid { display:grid; grid-template-columns:1fr 1fr; gap:24px; margin:24px 0; }
            table { width:100%; border-collapse:collapse; margin-top:16px; }
            th, td { border-bottom:1px solid #ddd; padding:10px; text-align:left; }
            th { background:#f3f4f6; }
            .total { text-align:right; font-size:20px; font-weight:bold; margin-top:20px; }
            .muted { color:#555; }
            @media print { body { margin:12mm; } button { display:none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div><h1>FILOX German Inox</h1><p class="muted">Invoice / Order Summary</p></div>
            <div><strong>${safe(order.order_no)}</strong><br/><span class="muted">${safe(new Date(order.created_at).toLocaleString())}</span></div>
          </div>
          <div class="grid">
            <div><strong>Bill To</strong><p>${safe(order.buyer_name)}<br/>${safe(order.phone || order.email)}<br/>${safe(order.city || "")}</p></div>
            <div><strong>Status</strong><p>${safe(order.status.toUpperCase())}<br/>Tracking: ${safe(order.tracking_number || "-")}</p></div>
          </div>
          <table>
            <thead><tr><th>SKU</th><th>Product</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr></thead>
            <tbody><tr>
              <td>${safe(itemSku)}</td>
              <td>${safe(itemName)}</td>
              <td>${safe(itemQuantity)}</td>
              <td>${safe(order.currency)} ${itemUnitPrice.toFixed(2)}</td>
              <td>${safe(order.currency)} ${Number(order.total_amount).toFixed(2)}</td>
            </tr></tbody>
          </table>
          <p class="total">Total: ${safe(order.currency)} ${Number(order.total_amount).toFixed(2)}</p>
          <p class="muted">Collected: ${safe(order.currency)} ${collected.toFixed(2)} | Balance: ${safe(order.currency)} ${balance.toFixed(2)}</p>
          ${order.note ? `<p><strong>Note:</strong> ${safe(order.note)}</p>` : ""}
          ${businessSettings.bank_name || businessSettings.account_number ? `<hr/><h3>Bank transfer details</h3><p>${safe(bankDetailsText).replaceAll("\n", "<br/>")}</p>` : ""}
          <script>window.onload = () => window.print()</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }

  async function createPaymentLink() {
    setCreatingPaymentLink(true);
    try {
      const response = await fetch("/api/admin/payment-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error || "Could not create payment link.");
      setPaymentLinkUrl(data.url);
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not create payment link.");
    } finally {
      setCreatingPaymentLink(false);
    }
  }

  async function copyBankDetails() {
    if (!businessSettings.bank_name && !businessSettings.account_number) {
      window.alert("Add your bank account details in Payment Settings first.");
      return;
    }
    try {
      await navigator.clipboard.writeText(bankDetailsText);
      window.alert("Bank transfer details copied.");
    } catch {
      window.alert("Could not copy details. Check browser clipboard permissions.");
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex flex-wrap justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <p className="font-semibold text-white">
            {order.order_no} — {order.buyer_name}
          </p>
          <p className="text-xs text-slate-400">
            {order.company_name && order.company_name !== "Website customer"
              ? order.company_name
              : "Customer"}{" "}
            • {order.city || (order.country !== order.phone ? order.country : "Location not provided")}
          </p>
          {(order.product_name || order.quantity) && (
            <div className="mt-2 rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2">
              <p className="text-xs uppercase tracking-wide text-slate-500">Ordered item</p>
              <p className="text-sm font-semibold text-blue-300">
                {itemName}
              </p>
              <p className="text-xs text-slate-400">
                SKU: {itemSku} • Qty: {itemQuantity}
                {" • "}Unit: {order.currency} {itemUnitPrice.toFixed(2)}
                {!hasRecordedUnitPrice && !linkedProduct ? " (estimated)" : ""}
              </p>
            </div>
          )}
          {(order.phone || order.city || order.note) && (
            <p className="mt-1 text-xs text-slate-400">
              {[order.phone, order.city, order.note].filter(Boolean).join(" • ")}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => setShowDetails((current) => !current)}
              className="rounded border border-slate-600 px-2 py-1 text-slate-200 hover:bg-slate-800"
            >
              {showDetails ? "Hide order" : "View order"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingDetails((current) => !current);
                setShowDetails(true);
              }}
              className="rounded border border-blue-700 px-2 py-1 text-blue-300 hover:bg-blue-950"
            >
              {editingDetails ? "Close edit" : "Edit order"}
            </button>
            {order.phone && (
              <a
                href={`https://wa.me/${order.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="rounded border border-emerald-700 px-2 py-1 text-emerald-300 hover:bg-emerald-950"
              >
                WhatsApp
              </a>
            )}
            {order.email && order.email.includes("@") && (
              <a
                href={`mailto:${order.email}`}
                className="rounded border border-sky-700 px-2 py-1 text-sky-300 hover:bg-sky-950"
              >
                Email
              </a>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-white">
            {order.currency} {Number(order.total_amount).toFixed(2)}
          </p>
          <p className="text-xs uppercase text-blue-400">{order.status}</p>
          {order.status !== "cancelled" && (
            <p className={`text-xs ${balance > 0 ? "text-amber-300" : "text-emerald-300"}`}>
              {balance > 0
                ? `Outstanding ${order.currency} ${balance.toFixed(2)}`
                : "Fully paid"}
            </p>
          )}
          <button
            type="button"
            onClick={printOrder}
            className="mt-2 rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Print / Invoice
          </button>
          {balance > 0 && (
            <button
              type="button"
              onClick={createPaymentLink}
              disabled={creatingPaymentLink}
              className="mt-2 block w-full rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-500 disabled:opacity-50"
            >
              {creatingPaymentLink ? "Creating..." : "Create Online Payment Link"}
            </button>
          )}
          {paymentLinkUrl && (
            <div className="mt-2 flex justify-end gap-2">
              <a
                href={paymentLinkUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-violet-300 underline"
              >
                Open payment link
              </a>
              <button
                type="button"
                onClick={() => void navigator.clipboard.writeText(paymentLinkUrl)}
                className="text-xs text-slate-300 underline"
              >
                Copy
              </button>
            </div>
          )}
          {paymentLinkUrl && order.phone && (
            <a
              href={`https://wa.me/${order.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Payment link for order ${order.order_no}: ${paymentLinkUrl}`)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-2 block text-xs text-emerald-300 underline"
            >
              Send payment link on WhatsApp
            </a>
          )}
        </div>
      </div>

      {showDetails && (
        <section className="rounded-xl border border-slate-700 bg-slate-950/70 p-4">
          <h3 className="font-semibold text-white">Order details</h3>
          {editingDetails ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                aria-label="Customer name"
                placeholder="Customer name"
                value={draft.buyer_name}
                onChange={(event) =>
                  setDraft({ ...draft, buyer_name: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="Company"
                placeholder="Company"
                value={draft.company_name}
                onChange={(event) =>
                  setDraft({ ...draft, company_name: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="Phone / WhatsApp"
                placeholder="Phone / WhatsApp"
                value={draft.phone}
                onChange={(event) =>
                  setDraft({ ...draft, phone: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="Email"
                placeholder="Email"
                value={draft.email}
                onChange={(event) =>
                  setDraft({ ...draft, email: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="City"
                placeholder="City"
                value={draft.city}
                onChange={(event) =>
                  setDraft({ ...draft, city: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="Country"
                placeholder="Country"
                value={draft.country}
                onChange={(event) =>
                  setDraft({ ...draft, country: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <select
                aria-label="Link product"
                value={draft.product_id}
                onChange={(event) => {
                  const product = products.find((item) => item.id === event.target.value);
                  setDraft({
                    ...draft,
                    product_id: product?.id || "",
                    product_name: product?.name_en || draft.product_name,
                    product_sku: product?.sku || draft.product_sku,
                    unit_price: product ? Number(product.price) : draft.unit_price,
                    total_amount: product
                      ? Number(product.price) * draft.quantity
                      : draft.total_amount,
                  });
                }}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="">Manual / unlinked product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.sku} — {product.name_en}
                  </option>
                ))}
              </select>
              <input
                aria-label="Product name"
                placeholder="Product name"
                value={draft.product_name}
                onChange={(event) =>
                  setDraft({ ...draft, product_name: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="SKU"
                placeholder="SKU"
                value={draft.product_sku}
                onChange={(event) =>
                  setDraft({ ...draft, product_sku: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="Quantity"
                type="number"
                min={1}
                step={1}
                placeholder="Quantity"
                value={draft.quantity}
                onChange={(event) => {
                  const quantity = Number(event.target.value);
                  setDraft({
                    ...draft,
                    quantity,
                    total_amount: Number((quantity * draft.unit_price).toFixed(2)),
                  });
                }}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="Unit price"
                type="number"
                min={0}
                step="0.01"
                placeholder="Unit price"
                value={draft.unit_price}
                onChange={(event) => {
                  const unit_price = Number(event.target.value);
                  setDraft({
                    ...draft,
                    unit_price,
                    total_amount: Number((draft.quantity * unit_price).toFixed(2)),
                  });
                }}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                aria-label="Order total"
                type="number"
                min={0}
                step="0.01"
                placeholder="Order total"
                value={draft.total_amount}
                onChange={(event) =>
                  setDraft({ ...draft, total_amount: Number(event.target.value) })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
              />
              <textarea
                aria-label="Order note"
                placeholder="Order note"
                rows={2}
                value={draft.note}
                onChange={(event) =>
                  setDraft({ ...draft, note: event.target.value })
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm sm:col-span-2 lg:col-span-3"
              />
              <button
                type="button"
                onClick={() => {
                  void onSaveDetails(order.id, draft);
                  setEditingDetails(false);
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Save order details
              </button>
            </div>
          ) : (
            <div className="mt-3 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
              <div className="rounded-xl border border-blue-900 bg-slate-900 p-4 sm:col-span-2">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                      Product ordered
                    </p>
                    <h4 className="mt-1 text-lg font-semibold text-white">
                      {itemName}
                    </h4>
                    {linkedProduct?.category && (
                      <p className="mt-1 text-xs text-slate-400">
                        {linkedProduct.category}
                      </p>
                    )}
                    {linkedProduct?.description_en && (
                      <p className="mt-2 max-w-2xl text-sm text-slate-300">
                        {linkedProduct.description_en}
                      </p>
                    )}
                  </div>
                  <span className="rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-200">
                    SKU · {itemSku}
                  </span>
                </div>
                {itemName === "Product details not recorded" && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-xs text-amber-200">
                    <span>
                      This older order has no saved product snapshot. Select the product to link it and record its SKU.
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingDetails(true)}
                      className="rounded-md border border-amber-700 px-3 py-1.5 font-semibold hover:bg-amber-900"
                    >
                      Link product
                    </button>
                  </div>
                )}
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-800 pt-3 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-slate-500">Quantity</p>
                    <p className="mt-1 font-semibold text-white">{itemQuantity}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">
                      {hasRecordedUnitPrice || linkedProduct
                        ? "Unit price"
                        : "Unit price (estimated)"}
                    </p>
                    <p className="mt-1 font-semibold text-white">
                      {order.currency} {itemUnitPrice.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Order total</p>
                    <p className="mt-1 font-semibold text-white">
                      {order.currency} {Number(order.total_amount || 0).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Payment balance</p>
                    <p className={`mt-1 font-semibold ${balance > 0 ? "text-amber-300" : "text-emerald-300"}`}>
                      {balance > 0
                        ? `${order.currency} ${balance.toFixed(2)} due`
                        : "Paid"}
                    </p>
                  </div>
                </div>
              </div>
              <p><strong>Customer:</strong> {order.buyer_name} · {order.company_name || "No company"}</p>
              <p><strong>Contact:</strong> {order.phone || order.email || "Not provided"}</p>
              <p><strong>Location:</strong> {[order.city, order.country].filter(Boolean).join(", ") || "Not provided"}</p>
              <p><strong>Placed:</strong> {new Date(order.created_at).toLocaleString()}</p>
              <p><strong>Order #:</strong> {order.order_no}</p>
              <p><strong>Tracking:</strong> {order.tracking_number || "Not assigned"}</p>
              <p className="sm:col-span-2"><strong>Note:</strong> {order.note || "No note"}</p>
              <div className="sm:col-span-2">
                <strong>Payments:</strong>
                {order.payments?.length ? (
                  <ul className="mt-1 space-y-1">
                    {order.payments.map((payment) => (
                      <li key={payment.id}>
                        {payment.payment_status} · {payment.currency} {Number(payment.amount_paid).toFixed(2)}
                        {" · "}{payment.payment_method}
                        {payment.transaction_ref ? ` · Ref ${payment.transaction_ref}` : ""}
                        {payment.receipt_url ? <> · <a href={payment.receipt_url} target="_blank" rel="noreferrer" className="text-blue-300 underline">Receipt</a></> : null}
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-slate-500">No payment recorded</p>}
              </div>
            </div>
          )}
        </section>
      )}

      <div className="grid gap-3 md:grid-cols-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="received">Received</option>
          <option value="pending">Pending</option>
          <option value="shipped">Shipped</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input
          placeholder="Tracking / AWB Number"
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <button
          onClick={() => onSaveOrder(order.id, status, tracking)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          Update Order
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {order.status !== "cancelled" && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Cancel order ${order.order_no}?`)) {
                void onSaveOrder(order.id, "cancelled", tracking);
              }
            }}
            className="rounded-lg border border-amber-700 px-3 py-2 text-xs font-medium text-amber-300 hover:bg-amber-950"
          >
            Cancel order
          </button>
        )}
        <button
          type="button"
          disabled={Boolean(order.payments?.length)}
          title={order.payments?.length ? "Cancel orders with payment history; don't delete financial records." : ""}
          onClick={() => void onDeleteOrder(order)}
          className="rounded-lg border border-red-800 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Delete order
        </button>
        {(businessSettings.bank_name || businessSettings.account_number) && (
          <>
            <button
              type="button"
              onClick={() => void copyBankDetails()}
              className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800"
            >
              Copy bank details
            </button>
            {order.phone && (
              <a
                href={`https://wa.me/${order.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Bank transfer details for order ${order.order_no}:\n${bankDetailsText}`)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-emerald-700 px-3 py-2 text-xs text-emerald-300 hover:bg-emerald-950"
              >
                Send bank details on WhatsApp
              </a>
            )}
          </>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-6">
        <select
          value={payStatus}
          onChange={(e) => {
            const nextStatus = e.target.value as PaymentStatus;
            setPayStatus(nextStatus);
            if (nextStatus === "paid") {
              setAmountPaid(String(Number(order.total_amount || 0)));
            } else if (nextStatus === "unpaid" || nextStatus === "refunded") {
              setAmountPaid("0");
            }
          }}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="unpaid">Unpaid</option>
          <option value="partial">Partial</option>
          <option value="paid">Paid</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={payMethod}
          onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="wire_tt">Wire / TT</option>
          <option value="bank_transfer">Bank Transfer</option>
          <option value="online_card">Online Card</option>
          <option value="paypal">PayPal</option>
          <option value="other">Other</option>
        </select>
        <input
          type="number"
          step="0.01"
          placeholder="Amount Paid"
          value={amountPaid}
          onChange={(e) => setAmountPaid(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <input
          placeholder="Ref / Tx ID"
          value={txRef}
          onChange={(e) => setTxRef(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <input
          placeholder="Receipt URL"
          value={receiptUrl}
          onChange={(e) => setReceiptUrl(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />
        <button
          onClick={() =>
            onSavePayment(
              order,
              payStatus,
              payMethod,
              Number(amountPaid) || 0,
              txRef,
              receiptUrl
            )
          }
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
        >
          Save Payment
        </button>
      </div>
    </div>
  );
}