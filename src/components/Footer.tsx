"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { brand } from "@/config/brand";
import { useLanguage } from "@/context/LanguageContext";

export default function Footer() {
  const { lang } = useLanguage();
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="site-footer" id="contact">
      <div className="footer-main">
        <div className="footer-brand">
          <Link
            className="brand-lockup footer-lockup"
            href="/"
            aria-label={`${brand.name} ${lang === "es" ? "inicio" : "home"}`}
          >
            <Image
              className="footer-logo"
              src="/filox-logo.png"
              alt={brand.name}
              width={320}
              height={180}
            />
          </Link>
          <p>
            {lang === "es"
              ? "Instrumentos de precisión para quienes cuidan cada sonrisa."
              : "Precision instruments for the people behind every smile."}
          </p>
          <span className="quality-note">
            <span>✳</span>{" "}
            {lang === "es"
              ? "Calidad con enfoque ISO · German Inox"
              : "ISO-minded quality · German Inox"}
          </span>
        </div>
        <div className="footer-contact">
          <span className="footer-label">
            {lang === "es"
              ? "HABLEMOS DE INSTRUMENTOS"
              : "LET’S TALK INSTRUMENTS"}
          </span>
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
          <a href={`tel:${brand.whatsappDisplay.replace(/\s/g, "")}`}>
            {brand.whatsappDisplay}
          </a>
          <div className="footer-socials" aria-label="Contact and social links">
            <a
              className="footer-social-link footer-social-whatsapp"
              href={brand.whatsappHref}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat with FILOX on WhatsApp"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.4Z" />
                <path d="M8.2 7.8c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4 0 .6l-.5.7c-.2.2-.2.4 0 .6.4.7 1.1 1.4 1.8 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.2 1.1-.7 1.5-.5.5-1.2.7-2 .5-1-.2-2.2-.8-3.5-2-1.1-1-2-2.3-2.2-3.3-.2-.9 0-1.6.6-2.4Z" />
              </svg>
            </a>
            <a
              className="footer-social-link footer-social-facebook"
              href="https://www.facebook.com/filoxgermaninox/"
              target="_blank"
              rel="noreferrer"
              aria-label={
                lang === "es"
                  ? "Seguir a FILOX en Facebook"
                  : "Follow FILOX on Facebook"
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2V10H7.7v3h2.7v8h3.1Z" />
              </svg>
            </a>
            <a
              className="footer-social-link footer-social-instagram"
              href="https://www.instagram.com/filoxgermaninox/"
              target="_blank"
              rel="noreferrer"
              aria-label={
                lang === "es"
                  ? "Seguir a FILOX en Instagram"
                  : "Follow FILOX on Instagram"
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle className="instagram-dot" cx="17.6" cy="6.8" r="1" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {currentYear} {brand.name}
        </span>
        <span>
          {lang === "es"
            ? "Instrumentos dentales · Sialkot, Pakistán"
            : "Dental instruments · Sialkot, Pakistan"}
        </span>
        <Link href="/products">
          {lang === "es" ? "Explorar productos ↑" : "Browse products ↑"}
        </Link>
      </div>
    </footer>
  );
}
