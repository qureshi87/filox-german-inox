"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { useLanguage } from "@/context/LanguageContext";
import { createClient } from "@/lib/supabase/client";
import { getHeroSlides, type HeroSlide } from "@/data/heroSlides";

interface DbHeroSlideRow {
  id: string;
  title_en?: string | null;
  title_es?: string | null;
  subtitle_en?: string | null;
  subtitle_es?: string | null;
  cta_text_en?: string | null;
  cta_text_es?: string | null;
  cta_link?: string | null;
  image_url?: string | null;
  sort_order?: number | null;
}

function mapDbRowToHeroSlide(
  row: DbHeroSlideRow,
  lang: "en" | "es",
  index: number,
): HeroSlide | null {
  const title = (
    (lang === "es" ? row.title_es || row.title_en : row.title_en || row.title_es) ||
    ""
  ).trim();
  const image = (row.image_url || "").trim();

  if (!title || !image) return null;

  const ctaLink = row.cta_link?.trim() || "/products";

  return {
    id: String(row.id),
    productName: title.replace(/\n/g, " "),
    title,
    subtitle:
      (lang === "es"
        ? row.subtitle_es || row.subtitle_en
        : row.subtitle_en || row.subtitle_es) || "",
    description:
      lang === "es"
        ? "Instrumentos dentales de precisión, listos para su clínica."
        : "Precision dental instruments, ready for your practice.",
    image,
    imageWidth: 1200,
    imageHeight: 900,
    imageLink: ctaLink,
    ctaText:
      (lang === "es"
        ? row.cta_text_es || row.cta_text_en
        : row.cta_text_en || row.cta_text_es) ||
      (lang === "es" ? "Explorar productos" : "Explore products"),
    ctaLink,
    glow: "rgba(147, 164, 186, 0.31)",
    accent: "#c5d0df",
    index: String(index + 1).padStart(2, "0"),
  };
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getReducedMotionPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

type DentalCarouselHeroProps = {
  activeProductId: string;
  onProductChange: (productId: string) => void;
};

export default function DentalCarouselHero({
  activeProductId,
  onProductChange,
}: DentalCarouselHeroProps) {
  const { lang } = useLanguage();
  const [dbHeroSlides, setDbHeroSlides] = useState<DbHeroSlideRow[]>([]);
  const [heroLoadError, setHeroLoadError] = useState(false);
  const liveHeroSlides = useMemo(
    () =>
      dbHeroSlides
        .map((row, index) => mapDbRowToHeroSlide(row, lang, index))
        .filter((slide): slide is HeroSlide => slide !== null),
    [dbHeroSlides, lang],
  );
  const defaultHeroSlides = useMemo(() => getHeroSlides(lang), [lang]);
  const heroSlides = useMemo(
    () =>
      [
        ...liveHeroSlides,
        ...defaultHeroSlides.filter(
          (slide) =>
            !liveHeroSlides.some((liveSlide) => liveSlide.id === slide.id),
        ),
      ].map((slide, idx) => ({
        ...slide,
        index: String(idx + 1).padStart(2, "0"),
      })),
    [defaultHeroSlides, liveHeroSlides],
  );
  const [failedImageId, setFailedImageId] = useState<string | null>(null);
  const [loadedImageId, setLoadedImageId] = useState<string | null>(null);
  const [isProductHovered, setIsProductHovered] = useState(false);
  const hasSelectedInitialLiveSlide = useRef(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionPreference,
    () => false,
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const activeIndex = Math.max(
    0,
    heroSlides.findIndex((slide) => slide.id === activeProductId),
  );
  const activeSlide = heroSlides[activeIndex];
  const glowStyle = { "--slide-glow": activeSlide.glow } as CSSProperties;
  const totalCountLabel = String(heroSlides.length).padStart(2, "0");

  useEffect(() => {
    let active = true;

    async function loadLiveHeroSlides() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("hero_slides")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        if (error) throw error;
        if (!active) return;

        setDbHeroSlides((data ?? []) as DbHeroSlideRow[]);
        setHeroLoadError(false);
      } catch (error) {
        console.error("Failed to load hero slides from Supabase.", error);
        if (active) setHeroLoadError(true);
      }
    }

    loadLiveHeroSlides();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!heroSlides.some((slide) => slide.id === activeProductId)) {
      onProductChange(heroSlides[0].id);
    }
  }, [activeProductId, heroSlides, onProductChange]);

  useEffect(() => {
    if (hasSelectedInitialLiveSlide.current || liveHeroSlides.length === 0) return;

    hasSelectedInitialLiveSlide.current = true;
    onProductChange(liveHeroSlides[0].id);
  }, [liveHeroSlides, onProductChange]);

  useEffect(() => {
    if (prefersReducedMotion) {
      videoRef.current?.pause();
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || isProductHovered) return;

    const timer = window.setTimeout(() => {
      const nextSlide = heroSlides[(activeIndex + 1) % heroSlides.length];
      onProductChange(nextSlide.id);
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [
    activeIndex,
    heroSlides,
    isProductHovered,
    onProductChange,
    prefersReducedMotion,
  ]);

  function changeProduct(direction: -1 | 1) {
    const nextIndex = (activeIndex + direction + heroSlides.length) % heroSlides.length;
    onProductChange(heroSlides[nextIndex].id);
  }

  return (
    <section
      className="hero-section"
      aria-label={
        lang === "es"
          ? "Instrumentos dentales destacados"
          : "Featured dental instruments"
      }
      style={glowStyle}
    >
      <video
        ref={videoRef}
        className="hero-background-video"
        autoPlay={!prefersReducedMotion}
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src="/hero-video.mp4" type="video/mp4" />
      </video>
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-content">
        <div className="hero-copy" key={`${activeSlide.id}-copy`}>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            {activeSlide.subtitle}
          </div>
          <h1>
            {activeSlide.title.split("\n").map((line, index) => (
              <span key={line}>
                {line}
                {index === 0 && <br />}
              </span>
            ))}
          </h1>
          <p className="hero-description">{activeSlide.description}</p>
          {heroLoadError && (
            <p className="hero-description" role="status">
              {lang === "es"
                ? "No se pudieron cargar los banners; se muestran los destacados predeterminados."
                : "Hero slides could not be loaded; showing the default featured slides."}
            </p>
          )}
          <div className="hero-actions">
            <Link className="button-primary" href={activeSlide.ctaLink}>
              {activeSlide.ctaText}{" "}
              <span aria-hidden="true">↗</span>
            </Link>
            <span className="hero-note">
              <span className="note-dot" />{" "}
              {lang === "es" ? "Calidad German Inox" : "German Inox quality"}
            </span>
          </div>
          <div className="hero-count">
            <span>{activeSlide.index}</span>
            <span className="count-divider" />
            <span>{totalCountLabel}</span>
            <span className="count-label">
              {lang === "es" ? "PRODUCTOS DESTACADOS" : "FEATURED PRODUCTS"}
            </span>
          </div>
        </div>

        <div
          className="hero-art"
          onPointerEnter={() => setIsProductHovered(true)}
          onPointerLeave={() => setIsProductHovered(false)}
        >
          <div className="hero-art-scene" key={`${activeSlide.id}-art`}>
            <div className="art-orbit art-orbit-outer" />
            <div className="art-orbit art-orbit-inner" />
            <div className="art-platform">
              <span className="platform-label">FILOX / {activeSlide.index}</span>
            </div>
            {loadedImageId !== activeSlide.id && (
              <div className="art-placeholder" aria-hidden="true">
                <div className="instrument-glint" />
                <div className="instrument-shape">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <span className="placeholder-caption">
                  {lang === "es"
                    ? "GERMAN INOX · INSTRUMENTOS DE PRECISIÓN"
                    : "GERMAN INOX · PRECISION INSTRUMENTS"}
                </span>
              </div>
            )}
            {failedImageId !== activeSlide.id && (
              <Link
                className="hero-product-link"
                href={activeSlide.imageLink}
                aria-label={
                  lang === "es"
                    ? `Ver ${activeSlide.productName} en el catálogo`
                    : `View ${activeSlide.productName} in the product catalog`
                }
              >
                <Image
                  className="hero-product-image"
                  src={activeSlide.image}
                  alt={activeSlide.productName}
                  width={activeSlide.imageWidth}
                  height={activeSlide.imageHeight}
                  sizes="(max-width: 640px) 78vw, 40vw"
                  unoptimized={/^https?:\/\//i.test(activeSlide.image)}
                  onLoad={() => setLoadedImageId(activeSlide.id)}
                  onError={() => setFailedImageId(activeSlide.id)}
                />
              </Link>
            )}
            <button
              className="hero-slide-arrow hero-slide-arrow-previous"
              type="button"
              aria-label={
                lang === "es"
                  ? "Producto destacado anterior"
                  : "Previous featured product"
              }
              onClick={() => changeProduct(-1)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              className="hero-slide-arrow hero-slide-arrow-next"
              type="button"
              aria-label={
                lang === "es"
                  ? "Siguiente producto destacado"
                  : "Next featured product"
              }
              onClick={() => changeProduct(1)}
            >
              <span aria-hidden="true">›</span>
            </button>
            <div className="art-index">{activeSlide.index}</div>
            <div className="art-side-note">
              {lang === "es"
                ? "DISEÑADO PARA PRECISIÓN CLÍNICA"
                : "DESIGNED FOR CLINICAL PRECISION"}
            </div>
          </div>
        </div>
      </div>

      <div className="hero-bottom">
        <div className="hero-trust">
          <span className="trust-seal" aria-hidden="true">✳</span>
          <span>
            {lang === "es"
              ? "Instrumentos de precisión."
              : "Precision instruments."}
            <br />
            <strong>
              {lang === "es"
                ? "Calidad lista para su clínica."
                : "Practice-ready quality."}
            </strong>
          </span>
        </div>
        <div className="explore-switcher">
          <div className="switcher-heading">
            <span>
              {lang === "es" ? "Productos destacados" : "Featured products"}
            </span>
            <span className="switcher-line" />
            <span className="switcher-position">
              {activeSlide.index} / {totalCountLabel}
            </span>
          </div>
          <div
            className="thumbnail-list"
            role="tablist"
            aria-label={
              lang === "es" ? "Productos destacados" : "Featured products"
            }
          >
            {heroSlides.map((slide, index) => (
              <button
                className={`thumbnail-button ${index === activeIndex ? "is-active" : ""}`}
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={
                  lang === "es"
                    ? `Mostrar ${slide.productName}`
                    : `Show ${slide.productName}`
                }
                onClick={() => onProductChange(slide.id)}
                style={{ "--thumb-accent": slide.accent } as CSSProperties}
              >
                <Image
                  className="thumbnail-image"
                  src={slide.image}
                  alt=""
                  width={slide.imageWidth}
                  height={slide.imageHeight}
                  sizes="60px"
                  unoptimized={/^https?:\/\//i.test(slide.image)}
                />
                <span className="thumbnail-number">{slide.index}</span>
                <span className="thumbnail-title">{slide.productName}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}