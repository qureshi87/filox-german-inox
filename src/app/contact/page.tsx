import type { Metadata } from "next";
import ContactInquiryForm from "@/components/ContactInquiryForm";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Contact | Filox German Inox",
  description:
    "Contact Filox German Inox for dental instrument details, availability, and orders.",
};

export default function ContactPage() {
  return (
    <div className="site-shell">
      <Header />
      <main className="contact-main">
        <section className="contact-hero" aria-labelledby="contact-title">
          <p className="section-kicker">CONTACT FILOX GERMAN INOX</p>
          <h1 id="contact-title">
            Let’s talk instruments<span>.</span>
          </h1>
          <p>
            Get in touch about products, availability, or OEM manufacturing.
            We’ll help you find the right instruments for your practice.
          </p>
        </section>

        <ContactInquiryForm />
      </main>
    </div>
  );
}
