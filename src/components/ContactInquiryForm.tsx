"use client";

import type { FormEvent } from "react";
import { brand } from "@/config/brand";

export default function ContactInquiryForm() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const body = [
      `Name: ${name || "Not provided"}`,
      `Reply email: ${email}`,
      "",
      message,
    ].join("\n");

    window.location.href = `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <section
      className="contact-inquiry"
      aria-label="FILOX contact details and inquiry form"
    >
      <aside className="contact-details-panel" aria-labelledby="contact-details-title">
        <p className="contact-panel-kicker">FILOX GERMAN INOX</p>
        <h2 id="contact-details-title">Talk to our team<span>.</span></h2>
        <p className="contact-details-intro">
          Product questions, availability, orders, or OEM enquiries — we’re
          ready to help.
        </p>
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
          <span
            className="footer-social-link footer-social-facebook is-unavailable contact-social-icon"
            role="img"
            aria-label="Facebook profile link not configured"
            title="Facebook profile link not configured"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2V10H7.7v3h2.7v8h3.1Z" />
            </svg>
          </span>
          <span
            className="footer-social-link footer-social-instagram is-unavailable contact-social-icon"
            role="img"
            aria-label="Instagram profile link not configured"
            title="Instagram profile link not configured"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle className="instagram-dot" cx="17.6" cy="6.8" r="1" />
            </svg>
          </span>
        </div>
      </aside>

      <div className="contact-inquiry-form-panel">
        <p className="section-kicker">SEND AN INQUIRY</p>
        <h2 id="inquiry-title">Write to us<span>.</span></h2>
        <p className="inquiry-intro">
          Fill in the details and we’ll prepare an email draft for you.
        </p>
        <form className="inquiry-form" onSubmit={handleSubmit}>
          <label className="inquiry-field">
            <span>Your name <span className="inquiry-optional">(optional)</span></span>
            <input name="name" autoComplete="name" placeholder="Name" />
          </label>
          <label className="inquiry-field">
            <span>Your email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="inquiry-field inquiry-subject">
            <span>Subject</span>
            <input name="subject" placeholder="Product enquiry" required />
          </label>
          <label className="inquiry-field inquiry-message">
            <span>Message</span>
            <textarea
              name="message"
              placeholder="How can we help?"
              rows={5}
              required
            />
          </label>
          <div className="inquiry-submit-row">
            <button className="button-primary" type="submit">
              Open email draft <span aria-hidden="true">↗</span>
            </button>
            <p className="inquiry-note">
              Your email app will open; review and send the message there.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
