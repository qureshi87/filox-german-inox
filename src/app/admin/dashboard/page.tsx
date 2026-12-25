"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Tab = "overview" | "orders" | "products" | "hero";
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
  quantity?: number | null;
  unit_price?: number | null;
  total_amount: number;
  currency: string;
  status: OrderStatus;
  tracking_number: string | null;
  created_at: string;
  payments?: PaymentRow[];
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

  const [products, setProducts] = useState<ProductRow[]>([]);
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

    setOrders(
      ((ordersRes.data ?? []) as OrderRow[]).map((o) => ({
        ...o,
        payments: paymentMap.get(o.id) ?? [],
      }))
    );
    setProducts((productsRes.data ?? []) as ProductRow[]);
    setHeroSlides((heroRes.data ?? []) as HeroSlideRow[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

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
    const { error: err } = await supabase
      .from("orders")
      .update({ status, tracking_number: trackingNumber?.trim() || null })
      .eq("id", orderId);
    if (err) return setError(err.message);
    notify("Order updated.");
    await loadAll();
  }

  async function upsertOrderPayment(
    order: OrderRow,
    paymentStatus: PaymentStatus,
    paymentMethod: PaymentMethod,
    amountPaid: number,
    transactionRef: string
  ) {
    const existing = order.payments?.[0];
    const payload = {
      order_id: order.id,
      payment_method: paymentMethod,
      amount_paid: amountPaid,
      currency: order.currency || "USD",
      payment_status: paymentStatus,
      transaction_ref: transactionRef.trim() || null,
      paid_at: paymentStatus === "paid" ? new Date().toISOString() : null,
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

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);
  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    paidRevenue: orders.reduce((sum, o) => {
      const paid = (o.payments ?? [])
        .filter(
          (p) => p.payment_status === "paid" || p.payment_status === "partial"
        )
        .reduce((s, p) => s + Number(p.amount_paid || 0), 0);
      return sum + paid;
    }, 0),
    products: products.length,
  };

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
            <StatCard title="Pending Orders" value={String(stats.pendingOrders)} />
            <StatCard
              title="Payments Recorded"
              value={`$${stats.paidRevenue.toFixed(2)}`}
            />
            <StatCard title="Products" value={String(stats.products)} />
          </div>
        )}

        {activeTab === "orders" && (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                ["all", "received", "pending", "shipped", "cancelled"] as const
              ).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold uppercase ${
                    statusFilter === st
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
                No orders found for this filter.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onSaveOrder={updateOrder}
                  onSavePayment={upsertOrderPayment}
                />
              ))
            )}
          </section>
        )}

        {activeTab === "products" && (
          <section className="grid gap-6 lg:grid-cols-3">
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
              {products.map((p) => (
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
  onSavePayment,
}: {
  order: OrderRow;
  onSaveOrder: (
    orderId: string,
    status: OrderStatus,
    trackingNumber: string | null
  ) => Promise<void>;
  onSavePayment: (
    order: OrderRow,
    paymentStatus: PaymentStatus,
    paymentMethod: PaymentMethod,
    amountPaid: number,
    transactionRef: string
  ) => Promise<void>;
}) {
  const latestPayment = order.payments?.[0];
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

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex flex-wrap justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <p className="font-semibold text-white">
            {order.order_no} — {order.buyer_name}
          </p>
          <p className="text-xs text-slate-400">
            {order.company_name || "Buyer"} • {order.country} • {order.email}
          </p>
          {(order.product_name || order.quantity) && (
            <p className="text-xs text-blue-300">
              {order.product_name || "Product"} × {order.quantity ?? 1}
            </p>
          )}
          {(order.phone || order.city || order.note) && (
            <p className="mt-1 text-xs text-slate-400">
              {[order.phone, order.city, order.note].filter(Boolean).join(" • ")}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="font-bold text-white">
            {order.currency} {Number(order.total_amount).toFixed(2)}
          </p>
          <p className="text-xs uppercase text-blue-400">{order.status}</p>
        </div>
      </div>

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

      <div className="grid gap-3 md:grid-cols-5">
        <select
          value={payStatus}
          onChange={(e) => setPayStatus(e.target.value as PaymentStatus)}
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
        <button
          onClick={() =>
            onSavePayment(
              order,
              payStatus,
              payMethod,
              Number(amountPaid) || 0,
              txRef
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