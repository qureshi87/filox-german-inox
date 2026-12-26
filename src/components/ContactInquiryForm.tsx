"use client";

import { useState, type FormEvent } from "react";
import { brand } from "@/config/brand";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactInquiryForm() {
  const { lang, t } = useLanguage();
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    if (!email || !message) {
      setStatus(t.catalog.emailRequired);
      return;
    }

    setSending(true);
    setStatus(null);

    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || "Website Visitor",
          phone: email,
          city: "Contact Page Inquiry",
          note: `Reply Email: ${email}\nSubject: ${subject || "General Inquiry"}\n\n${message}`,
          productName: subject || "General Contact Inquiry",
          quantity: 1,
          total: "N/A",
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || "Failed to send email.");
      }

      setStatus(t.contact.success);
      form.reset();
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : `${t.chat.errorFallback} ${brand.whatsappDisplay}`,
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section
      className="contact-inquiry"
      aria-label="FILOX contact details and inquiry form"
    >
      <aside className="contact-details-panel" aria-labelledby="contact-details-title">
        <p className="contact-panel-kicker">FILOX GERMAN INOX</p>
        <h2 id="contact-details-title">{t.contact.talkTitle}<span>.</span></h2>
        <p className="contact-details-intro">{t.contact.talkIntro}</p>
        <div className="contact-detail-list">
          <a className="contact-detail" href={`mailto:${brand.email}`}>
            <span className="contact-detail-label">01 / EMAIL</span>
            <strong>{brand.email}</strong>
          </a>
          <a
            className="contact-detail"
            href={`tel:${brand.whatsappDisplay.replace(/\s/g, "")}`}
          >
            <span className="contact-detail-label">02 / PHONE</span>
            <strong>{brand.whatsappDisplay}</strong>
          </a>
          <a
            className="contact-detail"
            href={brand.whatsappHref}
            target="_blank"
            rel="noreferrer"
          >
            <span className="contact-detail-label">03 / WHATSAPP</span>
            <strong>Message FILOX</strong>
          </a>
          <div className="contact-detail">
            <span className="contact-detail-label">LOCATION</span>
            <strong>Sialkot, Pakistan</strong>
          </div>
        </div>
        <p className="contact-details-note">
          <span aria-hidden="true">✳</span> ISO-minded quality · German Inox
        </p>
        <div className="contact-socials" aria-label="Social media">
          <span className="contact-social-label">FOLLOW US</span>
          <a
            className="footer-social-link footer-social-facebook contact-social-icon"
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
            className="footer-social-link footer-social-instagram contact-social-icon"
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
      </aside>

      <div className="contact-inquiry-form-panel">
        <p className="section-kicker">{t.contact.kicker}</p>
        <h2 id="inquiry-title">{t.contact.title}<span>.</span></h2>
        <p className="inquiry-intro">{t.contact.intro}</p>
        <form className="inquiry-form" onSubmit={handleSubmit}>
          <label className="inquiry-field">
            <span>
              {t.contact.nameLabel}{" "}
              <span className="inquiry-optional">{t.contact.optional}</span>
            </span>
            <input name="name" autoComplete="name" placeholder="Name" />
          </label>
          <label className="inquiry-field">
            <span>{t.contact.emailLabel}</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="inquiry-field inquiry-subject">
            <span>{t.contact.subjectLabel}</span>
            <input
              name="subject"
              placeholder={t.contact.subjectPlaceholder}
              required
            />
          </label>
          <label className="inquiry-field inquiry-message">
            <span>{t.contact.messageLabel}</span>
            <textarea
              name="message"
              placeholder={t.contact.messagePlaceholder}
              rows={5}
              required
            />
          </label>
          <div className="inquiry-submit-row">
            <button className="button-primary" type="submit" disabled={sending}>
              {sending ? t.contact.sending : t.contact.sendBtn}{" "}
              <span aria-hidden="true">↗</span>
            </button>
            <p className="inquiry-note" role="status">
              {status || t.contact.note}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
