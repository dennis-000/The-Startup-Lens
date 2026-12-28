"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MailCheck } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import {
  subscribeNewsletterApi,
  type NewsletterSource,
} from "@/lib/api/newsletter";
import { OFFICIAL_EMAIL } from "@/lib/site";
import { cn } from "@/lib/utils";

interface NewsletterFormProps {
  source: NewsletterSource;
  /** Compact layout for the footer; full layout for page sections. */
  variant?: "compact" | "full";
  className?: string;
}

const inputClass =
  "min-h-11 w-full rounded-full border border-tsl-grey/40 bg-tsl-black-soft px-5 py-3 font-sans text-base text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40 disabled:opacity-60 sm:text-sm";

export default function NewsletterForm({
  source,
  variant = "full",
  className,
}: NewsletterFormProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [alreadyConfirmed, setAlreadyConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (!consent) {
      setError("Please tick the consent box so we can email you.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await subscribeNewsletterApi({
        email: trimmedEmail,
        name: name.trim() || undefined,
        source,
        consent: true,
        website,
      });
      setAlreadyConfirmed(result.status === "confirmed" || result.status === "active");
      setPendingEmail(trimmedEmail);
      setName("");
      setEmail("");
      setConsent(false);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not subscribe right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (pendingEmail) {
    return (
      <div
        role="status"
        className={cn(
          "flex items-start gap-3 rounded-[1.5rem] border border-tsl-blue/40 bg-tsl-blue/10 px-5 py-4 text-left",
          className
        )}
      >
        {alreadyConfirmed ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-tsl-blue" />
        ) : (
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-tsl-blue" />
        )}
        <div className="space-y-1 font-sans text-sm leading-relaxed text-tsl-white">
          {alreadyConfirmed ? (
            <p>
              <span className="font-semibold">You&apos;re already confirmed.</span>{" "}
              {pendingEmail} is on the Lens signal list — no further action needed.
            </p>
          ) : (
            <>
              <p>
                <span className="font-semibold">Almost there — check your inbox.</span>{" "}
                We sent a confirmation link to {pendingEmail}. Click it to confirm
                your subscription; you won&apos;t receive the newsletter until you do.
              </p>
              <p className="text-tsl-grey">
                The email comes from {OFFICIAL_EMAIL}. If you don&apos;t see it,
                check your spam or promotions folder.
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  const compact = variant === "compact";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate={false}
      className={cn("relative space-y-3", className)}
      aria-label="Newsletter signup"
    >
      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={`newsletter-website-${uid}`}>Website</label>
        <input
          id={`newsletter-website-${uid}`}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className={cn("flex flex-col gap-3", compact ? "sm:flex-row sm:flex-wrap" : "sm:flex-row")}>
        <div className={cn("min-w-0", compact ? "sm:w-44" : "sm:flex-[0.8]")}>
          <label htmlFor={`newsletter-name-${uid}`} className="sr-only">
            Your name (optional)
          </label>
          <input
            id={`newsletter-name-${uid}`}
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name (optional)"
            disabled={submitting}
            className={inputClass}
          />
        </div>
        <div className={cn("min-w-0", compact ? "sm:w-64" : "sm:flex-1")}>
          <label htmlFor={`newsletter-email-${uid}`} className="sr-only">
            Email address
          </label>
          <input
            id={`newsletter-email-${uid}`}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            disabled={submitting}
            aria-invalid={error ? true : undefined}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          data-analytics-event="newsletter_subscribe_click"
          data-analytics-label={`Newsletter subscribe (${source})`}
          disabled={submitting}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-tsl-blue px-7 py-3 font-sans text-sm font-semibold text-[#12202F] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{submitting ? "Subscribing..." : "Subscribe"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <label
        htmlFor={`newsletter-consent-${uid}`}
        className="flex min-h-11 cursor-pointer items-start gap-2.5 text-left font-sans text-xs leading-relaxed text-tsl-grey"
      >
        <input
          id={`newsletter-consent-${uid}`}
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          disabled={submitting}
          className="mt-0.5 h-4 w-4 shrink-0 accent-sky-400"
        />
        <span>
          Yes, email me The Startup Lens newsletter. I understand I&apos;ll get a
          confirmation email first (double opt-in) and can unsubscribe anytime.{" "}
          <Link href="/privacy" className="text-tsl-blue hover:underline">
            Privacy Policy
          </Link>
        </span>
      </label>

      {error ? (
        <p role="alert" className="text-left font-sans text-xs text-red-400">
          {error}
        </p>
      ) : null}
    </form>
  );
}
