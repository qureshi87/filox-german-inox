"use client";

import Link from "next/link";
import AboutHeroBackground from "@/components/AboutHeroBackground";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { brand } from "@/config/brand";
import { useLanguage } from "@/context/LanguageContext";

const copy = {
  es: {
    kicker: "ACERCA DE FILOX GERMAN INOX",
    title: "Precisión forjada entre fronteras",
    lede: "Fabricado en Sialkot, Pakistán. Representación local desde nuestra oficina en Chihuahua, México.",
    exploreCta: "Explorar productos",
    whoKicker: "QUIÉNES SOMOS",
    whoTitle: "Dos sedes. Un mismo estándar de excelencia.",
    whoBody:
      "FILOX German Inox conecta la fabricación quirúrgica en Sialkot con atención directa desde nuestra oficina en Chihuahua, respaldando a clínicas y distribuidores que exigen durabilidad y precisión.",
    offerKicker: "LO QUE OFRECEMOS",
    offerTitle: "Precisión para uso dental profesional.",
    offerBody:
      "Desde espejos, exploradores, fórceps y elevadores hasta kits periodontales y quirúrgicos completos, diseñados para un agarre equilibrado, esterilización repetida y exactitud clínica.",
    hubsKicker: "PRESENCIA GLOBAL",
    hubsTitle: "Dónde operamos",
    hubs: [
      {
        number: "MX",
        title: "Oficina Regional — México",
        description:
          "Chihuahua, C.P. 31000, México. Atención a clientes, coordinación de pedidos y soporte regional más rápido.",
      },
      {
        number: "PK",
        title: "Planta de Fabricación — Pakistán",
        description:
          "Sialkot 51310, Punjab, Pakistán. Producción de precisión OEM y marca blanca bajo estándares German Inox.",
      },
    ],
    whyKicker: "POR QUÉ ELEGIR FILOX DENTAL",
    whyTitle: "Diseñado para sus necesidades",
    reasons: [
      {
        number: "01",
        title: "Maestría de Sialkot",
        description: "Acero inoxidable de alta calidad bajo control dental estricto.",
      },
      {
        number: "02",
        title: "Soporte en México",
        description: "Coordinación local directa desde Chihuahua para pedidos B2B.",
      },
      {
        number: "03",
        title: "OEM y Marca Blanca",
        description: "Grabado láser personalizado y corridas flexibles.",
      },
      {
        number: "04",
        title: "Logística de Exportación",
        description: "Empaque seguro y envíos rápidos para el sector dental.",
      },
    ],
    connectKicker: "HABLE CON NUESTRO EQUIPO",
    connectTitle: "¿Necesita catálogo, cotización OEM o datos de la oficina en México?",
    whatsappCta: "Contáctenos por WhatsApp",
  },
  en: {
    kicker: "ABOUT FILOX GERMAN INOX",
    title: "Precision Crafted Across Borders",
    lede: "Manufactured in Sialkot, Pakistan. Represented locally from our office in Chihuahua City, Mexico.",
    exploreCta: "Explore products",
    whoKicker: "WHO WE ARE",
    whoTitle: "Two hubs. One standard of excellence.",
    whoBody:
      "FILOX German Inox bridges surgical manufacturing in Sialkot with direct client service from our Chihuahua office—serving clinics and distributors who demand durability and precision.",
    offerKicker: "WHAT WE OFFER",
    offerTitle: "Precision for professional dental use.",
    offerBody:
      "From mirrors, explorers, forceps, and elevators to complete periodontal and surgical kits—engineered for balanced grip, repeat sterilization, and clinical precision.",
    hubsKicker: "GLOBAL PRESENCE",
    hubsTitle: "Where we operate",
    hubs: [
      {
        number: "MX",
        title: "Regional Office — Mexico",
        description:
          "Chihuahua City, CP 31000, Mexico. Dedicated to client relations, order coordination, and faster regional support.",
      },
      {
        number: "PK",
        title: "Manufacturing Hub — Pakistan",
        description:
          "Sialkot 51310, Punjab, Pakistan. Precision production crafting OEM & private-label dental instruments to German inox standards.",
      },
    ],
    whyKicker: "WHY CHOOSE FILOX DENTAL",
    whyTitle: "Built around your needs",
    reasons: [
      {
        number: "01",
        title: "Sialkot Craftsmanship",
        description: "High-grade stainless steel under strict dental QC.",
      },
      {
        number: "02",
        title: "Mexico Office Support",
        description: "Direct local coordination from Chihuahua for B2B orders.",
      },
      {
        number: "03",
        title: "OEM & Private Label",
        description: "Custom laser branding and flexible production runs.",
      },
      {
        number: "04",
        title: "Export-Ready Logistics",
        description: "Secure packaging and fast worldwide dental shipping.",
      },
    ],
    connectKicker: "CONNECT WITH OUR TEAM",
    connectTitle: "Need a catalog, OEM quote, or Mexico office details?",
    whatsappCta: "Contact us on WhatsApp",
  },
} as const;

export default function AboutPage() {
  const { lang } = useLanguage();
  const c = copy[lang];

  return (
    <div className="site-shell about-page-shell">
      <AboutHeroBackground />
      <Header />

      <main className="about-main">
        <section className="about-hero" aria-labelledby="about-title">
          <p className="section-kicker">{c.kicker}</p>
          <h1 id="about-title">
            {c.title}
            <span>.</span>
          </h1>
          <p className="about-lede">{c.lede}</p>
          <div className="about-actions">
            <Link className="button-primary" href="/products">
              {c.exploreCta} <span aria-hidden="true">↗</span>
            </Link>
            <a className="about-email" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
          </div>
        </section>

        <section className="about-overview" aria-label="About FILOX">
          <article className="about-overview-block">
            <p className="section-kicker">{c.whoKicker}</p>
            <h2>{c.whoTitle}</h2>
            <p>{c.whoBody}</p>
          </article>
          <article className="about-overview-block">
            <p className="section-kicker">{c.offerKicker}</p>
            <h2>{c.offerTitle}</h2>
            <p>{c.offerBody}</p>
          </article>
        </section>

        <section className="about-why-choose" aria-labelledby="global-hubs-title">
          <div className="about-section-heading">
            <p className="section-kicker">{c.hubsKicker}</p>
            <h2 id="global-hubs-title">
              {c.hubsTitle}
              <span>.</span>
            </h2>
          </div>
          <div className="about-hubs-grid">
            {c.hubs.map((hub) => (
              <article className="about-reason" key={hub.number}>
                <span>{hub.number}</span>
                <h3>{hub.title}</h3>
                <p>{hub.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-why-choose" aria-labelledby="why-choose-title">
          <div className="about-section-heading">
            <p className="section-kicker">{c.whyKicker}</p>
            <h2 id="why-choose-title">
              {c.whyTitle}
              <span>.</span>
            </h2>
          </div>
          <div className="about-reasons-grid">
            {c.reasons.map((reason) => (
              <article className="about-reason" key={reason.number}>
                <span>{reason.number}</span>
                <h3>{reason.title}</h3>
                <p>{reason.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about-contact">
          <div>
            <p className="section-kicker">{c.connectKicker}</p>
            <h2>{c.connectTitle}</h2>
          </div>
          <a
            className="button-primary"
            href={brand.whatsappHref}
            target="_blank"
            rel="noreferrer"
          >
            {c.whatsappCta} <span aria-hidden="true">↗</span>
          </a>
        </section>
      </main>

      <Footer />
    </div>
  );
}