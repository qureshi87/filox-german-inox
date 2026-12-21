import type { Metadata } from "next";
import Link from "next/link";
import AboutHeroBackground from "@/components/AboutHeroBackground";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: "About FILOX German Inox Dental Instruments",
  description:
    "FILOX is a trusted OEM dental instrument manufacturer and exporter from Sialkot, Pakistan.",
};

const reasonsToChooseFilox = [
  {
    number: "01",
    title: "Quality manufacturing",
    description: "Manufactured in Sialkot with strict dental quality standards.",
  },
  {
    number: "02",
    title: "OEM & private label",
    description: "OEM/private label support and flexible production.",
  },
  {
    number: "03",
    title: "Worldwide export",
    description:
      "Worldwide export-ready packaging and fast dental shipping.",
  },
];

export default function AboutPage() {
  return (
    <div className="site-shell about-page-shell">
      <AboutHeroBackground />
      <Header />
      <main className="about-main">
        <section className="about-hero" aria-labelledby="about-title">
          <p className="section-kicker">ABOUT FILOX GERMAN INOX</p>
          <h1 id="about-title">
            FILOX German Inox
            <br />
            Dental Instruments<span>.</span>
          </h1>
          <p className="about-lede">
            Premium dental instrument manufacturing from Sialkot, Pakistan.
          </p>
          <div className="about-actions">
            <Link className="button-primary" href="/products">
              Explore products <span aria-hidden="true">↗</span>
            </Link>
            <a className="about-email" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
          </div>
        </section>

        <section className="about-overview" aria-label="About FILOX">
          <article className="about-overview-block">
            <p className="section-kicker">WHO WE ARE</p>
            <h2>Trusted manufacturing. Reliable service.</h2>
            <p>
              FILOX is a trusted OEM manufacturer and exporter of premium
              dental instruments. We deliver high product quality, modern
              manufacturing, and reliable export service for dental clinics
              and distributors worldwide.
            </p>
          </article>
          <article className="about-overview-block">
            <p className="section-kicker">WHAT WE OFFER</p>
            <h2>Precision for professional dental use.</h2>
            <p>
              Our product range includes dental mirrors, explorers, forceps,
              elevators, scalers, and complete dental instrument kits. Every
              item is made for precision, sterilization, and professional
              dental use.
            </p>
          </article>
        </section>

        <section className="about-why-choose" aria-labelledby="why-choose-title">
          <div className="about-section-heading">
            <p className="section-kicker">WHY CHOOSE FILOX DENTAL</p>
            <h2 id="why-choose-title">Built around your needs<span>.</span></h2>
          </div>
          <div className="about-reasons-grid">
            {reasonsToChooseFilox.map((reason) => (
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
            <p className="section-kicker">LET’S TALK INSTRUMENTS</p>
            <h2>Need product details or a quote?</h2>
          </div>
          <a
            className="button-primary"
            href={brand.whatsappHref}
            target="_blank"
            rel="noreferrer"
          >
            Contact us on WhatsApp <span aria-hidden="true">↗</span>
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}
