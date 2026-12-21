"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";

export default function Header() {
  const [logoFailed, setLogoFailed] = useState(false);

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
        aria-label={`${brand.name} home`}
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
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/products">Products</Link>
        <Link href="/contact">Contact</Link>
      </nav>
      <a
        className="header-cta"
        href={brand.whatsappHref}
        target="_blank"
        rel="noreferrer"
      >
        <span className="whatsapp-icon" aria-hidden="true">
          ↗
        </span>
        <span>Get a quote</span>
      </a>
    </header>
  );
}
