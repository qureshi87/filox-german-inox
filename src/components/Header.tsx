"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";
import { useLanguage } from "@/context/LanguageContext";
import LanguageToggle from "@/components/LanguageToggle";

export default function Header() {
  const [logoFailed, setLogoFailed] = useState(false);
  const { t } = useLanguage();

  function scrollToTopBeforeNavigating(event: MouseEvent<HTMLAnchorElement>) {
    if (window.scrollY <= 8) return;
    event.preventDefault();
    window.scrollTo(0, 0);
  }

  return (
    <header className="site-header">
      <Link
        className="brand-lockup"
        href="/"
        onClick={scrollToTopBeforeNavigating}
        aria-label={`${brand.name} ${t.nav.home}`}
      >
        {logoFailed ? (
          <>
            <span className="brand-mark-fallback" aria-hidden="true">F</span>
            <span className="brand-name">
              FILOX <span>GERMAN INOX</span>
            </span>
          </>
        ) : (
          <Image
            className="brand-logo"
            src="/logo-main.png"
            alt={brand.name}
            width={104}
            height={59}
            onError={() => setLogoFailed(true)}
          />
        )}
      </Link>
      <nav className="header-nav" aria-label="Main navigation">
        <Link href="/">{t.nav.home}</Link>
        <Link href="/about">{t.nav.about}</Link>
        <Link href="/products">{t.nav.products}</Link>
        <Link href="/contact">{t.nav.contact}</Link>
      </nav>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <LanguageToggle />
        <a
          className="header-cta"
          href={brand.whatsappHref}
          target="_blank"
          rel="noreferrer"
        >
          <span className="whatsapp-icon" aria-hidden="true">
            ↗
          </span>
          <span>{t.nav.cta}</span>
        </a>
      </div>
    </header>
  );
}