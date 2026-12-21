"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { brand } from "@/config/brand";
import {
  catalogDeclaredCount,
  catalogProducts,
  type CatalogProduct,
} from "@/data/catalog";

const mxnFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: brand.currency,
  maximumFractionDigits: 0,
});

export default function CatalogSection() {
  const [query, setQuery] = useState("");
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(
    null,
  );
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [orderNotice, setOrderNotice] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es-MX");
    return catalogProducts.filter((product) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${product.name} ${product.description}`
          .toLocaleLowerCase("es-MX")
          .includes(normalizedQuery);
      return matchesQuery;
    });
  }, [query]);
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

  function placeOrder(product: CatalogProduct, quantity: number) {
    const estimatedTotal = product.priceMxn * quantity;
    const orderMessage = [
      "Hola, quisiera realizar este pedido con FILOX German Inox:",
      `Producto: ${product.name}`,
      `Cantidad: ${quantity}`,
      `Precio unitario estimado: ${mxnFormatter.format(product.priceMxn)}`,
      `Total estimado: ${mxnFormatter.format(estimatedTotal)}`,
      "Por favor confirme precio final, disponibilidad y envío.",
      "Nombre:",
      "Dirección de envío:",
    ].join("\n");
    const whatsappUrl = `${brand.whatsappHref}?text=${encodeURIComponent(orderMessage)}`;
    const emailUrl = `mailto:${brand.email}?subject=${encodeURIComponent(`Solicitud de pedido: ${product.name}`)}&body=${encodeURIComponent(orderMessage)}`;

    setOrderNotice(
      "Order drafts are opening. Send both messages to confirm your order.",
    );
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    window.location.href = emailUrl;
  }

  return (
    <section className="catalog-section" id="catalog">
      <div className="section-topline">
        <span>{catalogProducts.length} STARTER PRODUCTS</span>
        <span>{catalogDeclaredCount} CATALOG REFERENCES</span>
      </div>
      <div className="catalog-heading-row">
        <div>
          <p className="section-kicker">THE RIGHT TOOL, EVERY TIME</p>
          <h2>Explore products<span>.</span></h2>
        </div>
        <p className="catalog-intro">
          Dental instruments and practice essentials, ready for your team.
        </p>
      </div>
      <div className="catalog-controls">
        <label className="search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            type="search"
            placeholder="Search products..."
            aria-label="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </label>
      </div>

      <div className="catalog-results">
        <span>
          All products
          <span className="results-count"> · {filteredProducts.length} shown</span>
        </span>
        <span className="price-note">SAMPLE ESTIMATES · {brand.currency}</span>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product, index) => (
            <article
              className="product-card"
              id={`product-${product.id}`}
              key={product.id}
            >
              <button
                className="product-card-trigger"
                type="button"
                onClick={() => {
                  setOrderNotice("");
                  setSelectedQuantity(1);
                  setSelectedProduct(product);
                }}
                aria-label={`View details for ${product.name}`}
              >
                <div className="product-image-wrap">
                  <span className="product-number">F / {String(index + 1).padStart(2, "0")}</span>
                  {!failedImages.includes(product.id) && (
                    <Image
                      className="product-image"
                      src={product.image}
                      alt=""
                      loading="lazy"
                      width={
                        product.id === "four-piece-dental-examination-set"
                          ? 468
                          : 640
                      }
                      height={
                        product.id === "four-piece-dental-examination-set"
                          ? 1185
                          : 560
                      }
                      unoptimized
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
                <p>{product.description}</p>
              </button>
              <div className="product-card-bottom">
                <span className="product-price">
                  Est. {mxnFormatter.format(product.priceMxn)}
                </span>
                <a
                  href={`${brand.whatsappHref}?text=${encodeURIComponent(`Hola, quisiera cotizar ${product.name}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Request a quote for ${product.name}`}
                >
                  ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span>No matches found</span>
          <p>Try another search term.</p>
        </div>
      )}
      <p className="catalog-disclaimer">
        Sample MXN estimates only; request a quote to confirm pricing. Showing{" "}
        {catalogProducts.length} starter products from the {catalogDeclaredCount}-item
        catalog. Replace each named image in public/images/products and refresh to update it.
      </p>
      <dialog
        ref={dialogRef}
        className="product-dialog"
        aria-labelledby="product-dialog-title"
        onClose={() => setSelectedProduct(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            dialogRef.current?.close();
          }
        }}
      >
        {selectedProduct && (
          <>
            <div className="product-dialog-header">
              <span>FILOX INSTRUMENT / PRODUCT DETAILS</span>
              <span className="product-dialog-counter">
                {String(
                  catalogProducts.findIndex(
                    (product) => product.id === selectedProduct.id,
                  ) + 1,
                ).padStart(2, "0")}{" "}
                / {String(catalogProducts.length).padStart(2, "0")}
              </span>
              <button
                autoFocus
                className="product-dialog-close"
                type="button"
                aria-label="Close product details"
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
                    catalogProducts.findIndex(
                      (product) => product.id === selectedProduct.id,
                    ) + 1,
                  ).padStart(2, "0")}
                </span>
                {!failedImages.includes(selectedProduct.id) ? (
                  <Image
                    className="product-dialog-image"
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    width={
                      selectedProduct.id === "four-piece-dental-examination-set"
                        ? 468
                        : 640
                    }
                    height={
                      selectedProduct.id === "four-piece-dental-examination-set"
                        ? 1185
                        : 560
                    }
                    unoptimized
                    onError={() => markImageFailed(selectedProduct.id)}
                  />
                ) : (
                  <span className="product-image-fallback" aria-hidden="true">
                    FILOX
                  </span>
                )}
                <span className="product-dialog-image-caption">
                  PRECISION DENTAL INSTRUMENTS
                </span>
              </div>
              <div className="product-dialog-details">
                <span className="product-dialog-kicker">FILOX GERMAN INOX</span>
                <h2 id="product-dialog-title">{selectedProduct.name}</h2>
                <p>{selectedProduct.description}</p>
                <div className="product-dialog-price">
                  <span>Estimated sample price (each)</span>
                  <strong>{mxnFormatter.format(selectedProduct.priceMxn)}</strong>
                </div>
                <p className="product-dialog-estimate-note">
                  Sample estimate only. Confirm final price with our team.
                </p>
                <div className="product-quantity-row">
                  <span className="product-quantity-label">SELECT QUANTITY</span>
                  <div className="product-quantity-control">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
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
                      aria-label="Increase quantity"
                      onClick={() =>
                        setSelectedQuantity((quantity) => quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
                <p className="product-quantity-total">
                  Estimated total:{" "}
                  {mxnFormatter.format(
                    selectedProduct.priceMxn * selectedQuantity,
                  )}
                </p>
                <button
                  className="product-order-button"
                  type="button"
                  onClick={() =>
                    placeOrder(selectedProduct, selectedQuantity)
                  }
                >
                  Place order · WhatsApp + email
                  <span aria-hidden="true">↗</span>
                </button>
                <p className="order-notice" aria-live="polite">
                  {orderNotice ||
                    "Opens prefilled drafts; send both to confirm your order."}
                </p>
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
