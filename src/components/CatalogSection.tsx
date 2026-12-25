"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { useLanguage } from "@/context/LanguageContext";
import { createClient } from "@/lib/supabase/client";
import {
  catalogDeclaredCount,
  catalogProducts,
  getCatalogSku,
  type CatalogProduct,
} from "@/data/catalog";
import { localizeProduct } from "@/data/productTranslations";

interface DbProductRow {
  id: string;
  sku?: string | null;
  name?: string | null;
  title?: string | null;
  name_en?: string | null;
  name_es?: string | null;
  category?: string | null;
  description?: string | null;
  description_en?: string | null;
  description_es?: string | null;
  price_mxn?: number | string | null;
  price?: number | string | null;
  image_url?: string | null;
  image?: string | null;
  is_active?: boolean | null;
  sort_order?: number | null;
  created_at?: string | null;
}

const mxnFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: brand.currency,
  maximumFractionDigits: 0,
});

function parsePriceMxn(row: DbProductRow): number {
  const raw = row.price_mxn ?? row.price ?? 0;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const cleaned = String(raw).replace(/[^0-9.]/g, "");
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function mapDbRowToCatalogProduct(
  row: DbProductRow,
  lang: "en" | "es",
): CatalogProduct | null {
  const name = (
    (lang === "es" ? row.name_es || row.name_en : row.name_en || row.name_es) ||
    row.name ||
    row.title ||
    ""
  ).trim();
  if (!name) return null;

  const imageUrl = (row.image_url || row.image || "").trim();
  const description = (
    (lang === "es"
      ? row.description_es || row.description_en
      : row.description_en || row.description_es) ||
    row.description ||
    ""
  ).trim();

  return {
    id: String(row.id),
    sku:
      row.sku?.trim() ||
      `FLX-${String(row.id).replace(/[^a-z0-9]/gi, "").slice(0, 8).toUpperCase()}`,
    name,
    description:
      description ||
      (row.category ? `${row.category} · Filox German Inox` : "Filox German Inox"),
    priceMxn: parsePriceMxn(row),
    image: imageUrl || "/images/placeholder-instrument.png",
    imageWidth: 800,
    imageHeight: 600,
  };
}

export default function CatalogSection() {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [dbProducts, setDbProducts] = useState<CatalogProduct[]>([]);
  const [catalogLoadError, setCatalogLoadError] = useState(false);

  // Inline Order Form States
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;

    async function loadLiveProducts() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        if (error) {
          throw error;
        }

        if (!active) return;

        const mapped = (data as DbProductRow[])
          .map((row) => mapDbRowToCatalogProduct(row, lang))
          .filter((item): item is CatalogProduct => item !== null);

        setDbProducts(mapped);
      } catch (error) {
        console.error("Failed to load live products from Supabase.", error);
        if (active) setCatalogLoadError(true);
      }
    }

    loadLiveProducts();
    return () => {
      active = false;
    };
  }, [lang]);

  const mergedProducts = useMemo(() => {
    const dbIds = new Set(dbProducts.map((p) => p.id.toLowerCase()));
    const dbNames = new Set(dbProducts.map((p) => p.name.trim().toLowerCase()));

    const remainingStatic = catalogProducts.filter(
      (p) =>
        !dbIds.has(p.id.toLowerCase()) &&
        !dbNames.has(p.name.trim().toLowerCase()),
    );

    return [
      ...dbProducts,
      ...remainingStatic.map((product) => ({
        ...product,
        sku: getCatalogSku(product),
      })),
    ];
  }, [dbProducts]);

  const localizedProducts = useMemo(
    () => mergedProducts.map((product) => localizeProduct(product, lang)),
    [lang, mergedProducts],
  );

  const selectedProduct =
    localizedProducts.find((product) => product.id === selectedProductId) ??
    null;

  const filteredProducts = useMemo(() => {
    const locale = lang === "es" ? "es-MX" : "en-US";
    const normalizedQuery = query.trim().toLocaleLowerCase(locale);
    return localizedProducts.filter((product) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${product.name} ${product.description} ${getCatalogSku(product)}`
          .toLocaleLowerCase(locale)
          .includes(normalizedQuery);
      return matchesQuery;
    });
  }, [lang, localizedProducts, query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedProduct && !dialog.open) {
      dialog.showModal();
    } else if (!selectedProduct && dialog.open) {
      dialog.close();
    }
  }, [selectedProduct]);

  function markImageFailed(productId: string) {
    setFailedImages((current) =>
      current.includes(productId) ? current : [...current, productId],
    );
  }

  function resetOrderForm() {
    setShowOrderForm(false);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerCity("");
    setCustomerNote("");
    setSendingEmail(false);
    setEmailStatus(null);
  }

  function buildOrderMessage(product: CatalogProduct, quantity: number) {
    const estimatedTotal = product.priceMxn * quantity;
    return [
      lang === "es"
        ? "Hola, quisiera realizar este pedido con FILOX German Inox:"
        : "Hello, I would like to place this order with FILOX German Inox:",
      `• ${lang === "es" ? "Producto" : "Product"}: ${product.name}`,
      `• SKU: ${getCatalogSku(product)}`,
      `• ${lang === "es" ? "Cantidad" : "Quantity"}: ${quantity}`,
      `• ${lang === "es" ? "Precio unitario estimado" : "Estimated unit price"}: ${mxnFormatter.format(product.priceMxn)}`,
      `• ${lang === "es" ? "Total estimado" : "Estimated total"}: ${mxnFormatter.format(estimatedTotal)}`,
      "",
      lang === "es" ? "--- Datos del cliente ---" : "--- Customer details ---",
      `• ${lang === "es" ? "Nombre" : "Name"}: ${customerName.trim() || "-"}`,
      `• ${lang === "es" ? "Teléfono / WhatsApp" : "Phone / WhatsApp"}: ${customerPhone.trim() || "-"}`,
      `• ${lang === "es" ? "Ciudad" : "City"}: ${customerCity.trim() || "-"}`,
      customerNote.trim()
        ? `• ${lang === "es" ? "Nota" : "Note"}: ${customerNote.trim()}`
        : null,
      "",
      lang === "es"
        ? "Por favor confirme precio final, disponibilidad y envío."
        : "Please confirm final price, availability, and shipping.",
    ]
      .filter((line) => line !== null)
      .join("\n");
  }

  const orderMessage = selectedProduct
    ? buildOrderMessage(selectedProduct, selectedQuantity)
    : "";

  const whatsappSeparator = brand.whatsappHref.includes("?") ? "&" : "?";
  const whatsappUrl = selectedProduct
    ? `${brand.whatsappHref}${whatsappSeparator}text=${encodeURIComponent(orderMessage)}`
    : brand.whatsappHref;

  async function handleSendWhatsApp(event: React.MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    if (!selectedProduct) return;

    if (!customerName.trim() || !customerPhone.trim()) {
      setEmailStatus(t.catalog.emailRequired);
      return;
    }

    const estimatedTotal = selectedProduct.priceMxn * selectedQuantity;
    const whatsappWindow = window.open(
      whatsappUrl,
      "_blank",
      "noopener,noreferrer",
    );
    setSendingEmail(true);
    setEmailStatus(null);

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customerName.trim(),
          phone: customerPhone.trim(),
          city: customerCity.trim(),
          note: customerNote.trim(),
          productName: selectedProduct.name,
          productSku: getCatalogSku(selectedProduct),
          productId: selectedProduct.id,
          quantity: selectedQuantity,
          unitPrice: mxnFormatter.format(selectedProduct.priceMxn),
          total: mxnFormatter.format(estimatedTotal),
          currency: brand.currency,
          sendEmail: false,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || "Failed to save order.");
      }
    } catch (error) {
      setEmailStatus(
        lang === "es"
          ? `${whatsappWindow ? "WhatsApp se abrió" : "El navegador bloqueó WhatsApp"}, pero el pedido no quedó registrado en administración. ${error instanceof Error ? error.message : "No se pudo guardar."}`
          : `${whatsappWindow ? "WhatsApp opened" : "The browser blocked WhatsApp"}, but this order was not recorded in admin. ${error instanceof Error ? error.message : "Could not save the order."}`,
      );
    } finally {
      setSendingEmail(false);
    }
  }

  async function handleSendEmail() {
    if (!selectedProduct) return;

    if (!customerName.trim() || !customerPhone.trim()) {
      setEmailStatus(t.catalog.emailRequired);
      return;
    }

    const estimatedTotal = selectedProduct.priceMxn * selectedQuantity;
    setSendingEmail(true);
    setEmailStatus(null);

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customerName.trim(),
          phone: customerPhone.trim(),
          city: customerCity.trim(),
          note: customerNote.trim(),
          productName: selectedProduct.name,
          productSku: getCatalogSku(selectedProduct),
          productId: selectedProduct.id,
          quantity: selectedQuantity,
          unitPrice: mxnFormatter.format(selectedProduct.priceMxn),
          total: mxnFormatter.format(estimatedTotal),
          currency: brand.currency,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || "Failed to send email.");
      }

      setEmailStatus(t.catalog.emailSuccess);
    } catch (error) {
      setEmailStatus(
        error instanceof Error
          ? error.message
          : lang === "es"
            ? "No se pudo enviar el correo. Intente por WhatsApp."
            : "Could not send email. Please try WhatsApp instead.",
      );
    } finally {
      setSendingEmail(false);
    }
  }

  const totalCatalogCount = Math.max(catalogDeclaredCount, mergedProducts.length);

  return (
    <section className="catalog-section" id="catalog">
      <div className="section-topline">
        <span>
          {mergedProducts.length}{" "}
          {lang === "es" ? "FOTOS DE PRODUCTOS" : "PRODUCT PHOTOS"}
        </span>
        <span>
          {totalCatalogCount}{" "}
          {lang === "es" ? "REFERENCIAS DE CATÁLOGO" : "CATALOG REFERENCES"}
        </span>
      </div>
      <div className="catalog-heading-row">
        <div>
          <p className="section-kicker">{t.catalog.kicker}</p>
          <h2>
            {t.catalog.title}<span>.</span>
          </h2>
        </div>
        <p className="catalog-intro">{t.catalog.intro}</p>
      </div>
      <div className="catalog-controls">
        <label className="search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            type="search"
            placeholder={t.catalog.searchPlaceholder}
            aria-label={t.catalog.searchPlaceholder}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </label>
      </div>

      <div className="catalog-results">
        <span>
          {t.catalog.allProducts}
          <span className="results-count">
            {" "}
            · {filteredProducts.length} {t.catalog.shown}
          </span>
        </span>
        <span className="price-note">
          {t.catalog.priceNote}
        </span>
      </div>
      {catalogLoadError && (
        <p role="status">
          {lang === "es"
            ? "No se pudieron cargar los productos recientes; se muestra el catálogo."
            : "Live products could not be loaded; showing the catalog."}
        </p>
      )}

      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product, index) => {
            const isExternalUrl = /^https?:\/\//i.test(product.image);
            return (
              <article
                className="product-card"
                id={`product-${product.id}`}
                key={product.id}
              >
                <button
                  className="product-card-trigger"
                  type="button"
                  onClick={() => {
                    resetOrderForm();
                    setSelectedQuantity(1);
                    setSelectedProductId(product.id);
                  }}
                  aria-label={
                    lang === "es"
                      ? `Ver detalles de ${product.name}`
                      : `View details for ${product.name}`
                  }
                >
                  <div className="product-image-wrap">
                    <span className="product-number">
                      F / {String(index + 1).padStart(2, "0")}
                    </span>
                    {!failedImages.includes(product.id) && (
                      <Image
                        className="product-image"
                        src={product.image}
                        alt=""
                        loading="lazy"
                        unoptimized={isExternalUrl}
                        width={product.imageWidth}
                        height={product.imageHeight}
                        sizes="(max-width: 640px) 45vw, (max-width: 900px) 30vw, 22vw"
                        onError={() => markImageFailed(product.id)}
                      />
                    )}
                    {failedImages.includes(product.id) && (
                      <span className="product-image-fallback" aria-hidden="true">
                        FILOX
                      </span>
                    )}
                  </div>
                  <h3>{product.name}</h3>
                  <span className="product-card-sku">
                    SKU · {getCatalogSku(product)}
                  </span>
                  <p>{product.description}</p>
                </button>
                <div className="product-card-bottom">
                  <span className="product-price">
                    Est. {mxnFormatter.format(product.priceMxn)}
                  </span>
                  <a
                    href={`${brand.whatsappHref}${whatsappSeparator}text=${encodeURIComponent(
                      lang === "es"
                        ? `Hola, quisiera cotizar ${product.name} (SKU: ${getCatalogSku(product)}).`
                        : `Hello, I would like a quote for ${product.name} (SKU: ${getCatalogSku(product)}).`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={
                      lang === "es"
                        ? `Solicitar cotización para ${product.name}`
                        : `Request a quote for ${product.name}`
                    }
                  >
                    ↗
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <span>{t.catalog.noMatches}</span>
          <p>{t.catalog.tryAnother}</p>
        </div>
      )}

      <p className="catalog-disclaimer">{t.catalog.disclaimer}</p>

      <dialog
        ref={dialogRef}
        className="product-dialog"
        aria-labelledby="product-dialog-title"
        onClose={() => {
          resetOrderForm();
          setSelectedProductId(null);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            dialogRef.current?.close();
          }
        }}
      >
        {selectedProduct && (
          <>
            <div className="product-dialog-header">
              <span>{t.catalog.dialogHeader}</span>
              <span className="product-dialog-counter">
                {String(
                  mergedProducts.findIndex(
                    (product) => product.id === selectedProduct.id,
                  ) + 1,
                ).padStart(2, "0")}{" "}
                / {String(mergedProducts.length).padStart(2, "0")}
              </span>
              <button
                autoFocus
                className="product-dialog-close"
                type="button"
                aria-label={
                  lang === "es"
                    ? "Cerrar detalles del producto"
                    : "Close product details"
                }
                onClick={() => dialogRef.current?.close()}
              >
                ×
              </button>
            </div>
            <div className="product-dialog-content">
              <div className="product-dialog-image-wrap">
                <span className="product-dialog-index">
                  F /{" "}
                  {String(
                    mergedProducts.findIndex(
                      (product) => product.id === selectedProduct.id,
                    ) + 1,
                  ).padStart(2, "0")}
                </span>
                {!failedImages.includes(selectedProduct.id) ? (
                  <Image
                    className="product-dialog-image"
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    unoptimized={/^https?:\/\//i.test(selectedProduct.image)}
                    width={selectedProduct.imageWidth}
                    height={selectedProduct.imageHeight}
                    sizes="(max-width: 640px) 80vw, 330px"
                    onError={() => markImageFailed(selectedProduct.id)}
                  />
                ) : (
                  <span className="product-image-fallback" aria-hidden="true">
                    FILOX
                  </span>
                )}
                <span className="product-dialog-image-caption">
                  {lang === "es"
                    ? "INSTRUMENTOS DENTALES DE PRECISIÓN"
                    : "PRECISION DENTAL INSTRUMENTS"}
                </span>
              </div>
              <div className="product-dialog-details">
                <span className="product-dialog-kicker">FILOX GERMAN INOX</span>
                <h2 id="product-dialog-title">{selectedProduct.name}</h2>
                <p>{selectedProduct.description}</p>
                <span className="product-dialog-sku">
                  SKU · {getCatalogSku(selectedProduct)}
                </span>
                <div className="product-dialog-price">
                  <span>{t.catalog.estimatedPriceEach}</span>
                  <strong>{mxnFormatter.format(selectedProduct.priceMxn)}</strong>
                </div>
                <p className="product-dialog-estimate-note">
                  {t.catalog.estimateNote}
                </p>

                <div className="product-quantity-row">
                  <span className="product-quantity-label">
                    {t.catalog.selectQuantity}
                  </span>
                  <div className="product-quantity-control">
                    <button
                      type="button"
                      aria-label={
                        lang === "es" ? "Disminuir cantidad" : "Decrease quantity"
                      }
                      disabled={selectedQuantity <= 1}
                      onClick={() =>
                        setSelectedQuantity((quantity) =>
                          Math.max(1, quantity - 1),
                        )
                      }
                    >
                      −
                    </button>
                    <output aria-live="polite">{selectedQuantity}</output>
                    <button
                      type="button"
                      aria-label={
                        lang === "es" ? "Aumentar cantidad" : "Increase quantity"
                      }
                      onClick={() =>
                        setSelectedQuantity((quantity) => quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <p className="product-quantity-total">
                  {t.catalog.estimatedTotal}:{" "}
                  {mxnFormatter.format(
                    selectedProduct.priceMxn * selectedQuantity,
                  )}
                </p>

                {!showOrderForm ? (
                  <>
                    <button
                      className="product-order-button"
                      type="button"
                      onClick={() => {
                        setEmailStatus(null);
                        setShowOrderForm(true);
                      }}
                    >
                      {t.catalog.placeOrder}
                      <span aria-hidden="true">↗</span>
                    </button>
                    <p className="order-notice">{t.catalog.orderNotice}</p>
                  </>
                ) : (
                  <div className="inline-order-form">
                    <div className="inline-order-grid">
                      <input
                        type="text"
                        placeholder={t.catalog.namePlaceholder}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                      />
                      <input
                        type="tel"
                        placeholder={t.catalog.phonePlaceholder}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                      />
                    </div>
                    <input
                      type="text"
                      placeholder={t.catalog.cityPlaceholder}
                      value={customerCity}
                      onChange={(e) => setCustomerCity(e.target.value)}
                    />
                    <textarea
                      rows={2}
                      placeholder={t.catalog.notePlaceholder}
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                    />
                    <div className="inline-order-actions">
                      <a
                        className="product-order-button"
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={handleSendWhatsApp}
                      >
                        {t.catalog.sendWhatsApp} <span aria-hidden="true">↗</span>
                      </a>
                      <button
                        type="button"
                        className="inline-order-secondary"
                        disabled={sendingEmail}
                        onClick={handleSendEmail}
                      >
                        {sendingEmail ? t.catalog.sending : t.catalog.sendEmail}
                        <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                    {emailStatus && (
                      <p className="order-notice" role="status">
                        {emailStatus}
                      </p>
                    )}
                    <button
                      type="button"
                      className="inline-order-cancel"
                      onClick={() => {
                        setEmailStatus(null);
                        setShowOrderForm(false);
                      }}
                    >
                      {t.catalog.back}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}