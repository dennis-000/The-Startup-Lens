"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, MapPin, MessageCircle } from "lucide-react";
import { submitContactApi } from "@/lib/api/intake";
import { fetchSiteContentApi } from "@/lib/api/admin";
import { CONTACT_DEFAULTS, resolveContent } from "@/lib/content/siteContent";
import SocialLinks from "@/components/shared/SocialLinks";
import NewsletterForm from "@/components/newsletter/NewsletterForm";
import { OFFICIAL_EMAIL } from "@/lib/site";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [enquiryType, setEnquiryType] = useState("Story tip");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState(CONTACT_DEFAULTS);
  useEffect(() => {
    let active = true;
    fetchSiteContentApi()
      .then((map) => { if (active) setContent(resolveContent(CONTACT_DEFAULTS, map["contact.page"])); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitContactApi({
        name: name.trim(),
        email: email.trim(),
        subject: enquiryType,
        message: [`Enquiry: ${enquiryType}`, eventDate ? `Date: ${eventDate}` : "", location ? `Location: ${location}` : "", budget ? `Budget: ${budget}` : "", "", message.trim()].filter(Boolean).join("\n"),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send message. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
      <div className="lens-panel lens-panel-light mx-auto w-full max-w-5xl space-y-12 px-6 py-12 sm:px-10 sm:py-16">

        <div className="space-y-4 max-w-2xl">
          <span className="lens-eyebrow">{content.eyebrow}</span>
          <h1 className="heading-hero text-tsl-white">
            {content.headlineLead} <span className="lens-serif lens-highlight">{content.headlineHighlight}</span>
          </h1>
          <p className="text-tsl-white-soft text-lg font-sans">
            {content.description}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          <div className="lg:col-span-5 space-y-6">
            <div className="surface-card p-6 sm:p-8 space-y-6 border border-tsl-dark-grey">
              <div className="space-y-2">
                <h2 className="font-display text-xl font-bold text-tsl-white">
                  Story tips & corrections
                </h2>
                <p className="text-xs text-tsl-grey font-sans leading-relaxed">
                  Building something, spotted a builder we should document, or need a correction?
                </p>
                <a href={`mailto:${OFFICIAL_EMAIL}`} className="inline-flex min-h-11 items-center break-all text-sm font-sans text-tsl-blue pt-1 hover:underline">
                  {OFFICIAL_EMAIL}
                </a>
              </div>

              <div className="pt-4 border-t border-tsl-dark-grey/60 space-y-2">
                <h2 className="font-display text-xl font-bold text-tsl-white">
                  Partnerships & event coverage
                </h2>
                <p className="text-xs text-tsl-grey font-sans leading-relaxed">
                  For event organisers, accelerators, universities and brands. Event coverage from GH₵800; tell us the date, location and budget.
                </p>
                <a href={`mailto:${OFFICIAL_EMAIL}`} className="inline-flex min-h-11 items-center break-all text-sm font-sans text-tsl-blue pt-1 hover:underline">
                  {OFFICIAL_EMAIL}
                </a>
              </div>

              <div className="pt-4 border-t border-tsl-dark-grey/60 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-sans text-tsl-grey">
                  <MapPin className="w-3.5 h-3.5 text-tsl-blue" />
                  <span>Based in</span>
                </div>
                <a href="https://whatsapp.com/channel/0029Vb7U01g3LdQbdsk6lJ0d" target="_blank" rel="noopener noreferrer" data-analytics-label="Contact WhatsApp Channel" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-300/10 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-300/20">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Follow our WhatsApp Channel
                </a>
                <SocialLinks group="tsl" label="The Startup Lens" />
                <SocialLinks group="dennis" label="Dennis Asiedu" />
                <div className="text-xs text-tsl-white-soft font-sans space-y-1">
                  <div>Accra, Ghana — covering Ghana first, growing across Africa.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div role="status" className="surface-card p-8 sm:p-10 border border-tsl-blue text-center space-y-6 bg-tsl-surface/60">
                <div className="w-16 h-16 rounded-full bg-tsl-blue/20 border border-tsl-blue text-tsl-blue flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-tsl-white">
                    Message sent
                  </h2>
                  <p className="text-sm text-tsl-white-soft font-sans">
                    Thank you, <span className="text-tsl-blue font-bold">{name}</span>. We have received your note and will reply when we can help.
                  </p>
                </div>

                <div className="pt-4 border-t border-tsl-dark-grey/60">
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center px-6 py-3.5 bg-tsl-blue text-tsl-black font-display font-bold text-xs tracking-[0.01em] hover:bg-tsl-white transition-colors"
                  >
                    Return home
                  </Link>
                </div>
              </div>
            ) : (
              <div className="surface-card p-6 sm:p-8 border border-tsl-dark-grey space-y-6">
                <h2 className="font-display text-xl font-bold text-tsl-white">
                  Send a direct note
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-xs font-sans text-tsl-grey">Your name</label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Samuel Osei"
                      className="w-full min-h-11 bg-tsl-black-soft border border-tsl-grey/40 px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 font-sans"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="text-xs font-sans text-tsl-grey">Email address</label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="samuel@domain.com"
                      className="w-full min-h-11 bg-tsl-black-soft border border-tsl-grey/40 px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 font-sans"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-type" className="text-xs font-sans text-tsl-grey">Enquiry type</label>
                      <select id="contact-type" value={enquiryType} onChange={(e) => setEnquiryType(e.target.value)} className="w-full min-h-11 bg-tsl-black-soft border border-tsl-grey/40 px-4 py-3 text-base sm:text-sm text-tsl-white focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 font-sans">
                        {["Story tip", "Event coverage", "Partnership", "Featured placement", "Correction / removal", "Other"].map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="contact-date" className="text-xs font-sans text-tsl-grey">Event date (if relevant)</label>
                      <input id="contact-date" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full min-h-11 bg-tsl-black-soft border border-tsl-grey/40 px-4 py-3 text-base sm:text-sm text-tsl-white focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 font-sans" />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="contact-location" className="text-xs font-sans text-tsl-grey">Location</label>
                      <input id="contact-location" type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Accra, Ghana" className="w-full min-h-11 bg-tsl-black-soft border border-tsl-grey/40 px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 font-sans" />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="contact-budget" className="text-xs font-sans text-tsl-grey">Budget range (GH₵)</label>
                      <input id="contact-budget" type="text" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="e.g. 800–1,500" className="w-full min-h-11 bg-tsl-black-soft border border-tsl-grey/40 px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 font-sans" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="text-xs font-sans text-tsl-grey">Message</label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we assist you or collaborate?"
                      className="w-full min-h-11 bg-tsl-black-soft border border-tsl-grey/40 px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 font-sans"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs text-red-400 font-sans">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 bg-tsl-blue text-tsl-black font-display font-bold text-xs tracking-[0.01em] hover:bg-tsl-white transition-colors flex items-center justify-center space-x-2 shadow-[0_18px_40px_-18px_rgba(56,189,248,0.55)] disabled:opacity-60"
                  >
                    <span>{submitting ? "Sending..." : "Send message"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        <section className="surface-card space-y-4 border border-tsl-dark-grey p-6 sm:p-8">
          <div className="space-y-2">
            <h2 className="font-display text-xl font-bold text-tsl-white">
              Or get the newsletter
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-tsl-grey font-sans">
              Founder stories, drops and events by email. We&apos;ll send a
              confirmation link from {OFFICIAL_EMAIL} first — click it to confirm
              your subscription (double opt-in). Unsubscribe anytime.
            </p>
          </div>
          <NewsletterForm source="contact" className="max-w-2xl" />
        </section>
      </div>
    </main>
  );
}
