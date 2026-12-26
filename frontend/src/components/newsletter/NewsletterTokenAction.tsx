"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, MailCheck, MailX, TriangleAlert } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import {
  confirmNewsletterApi,
  unsubscribeNewsletterApi,
} from "@/lib/api/newsletter";
import { OFFICIAL_EMAIL } from "@/lib/site";

type Mode = "confirm" | "unsubscribe";

const COPY = {
  confirm: {
    eyebrow: "Newsletter · Confirm",
    heading: "Confirm your subscription",
    intro:
      "One click to finish joining The Startup Lens newsletter. Until you confirm, we won't send you the newsletter (double opt-in).",
    action: "Confirm subscription",
    working: "Confirming...",
    successHeading: "You're confirmed. Welcome to the Lens.",
    successBody:
      "Your subscription is active. Founder stories, drops and events will land in your inbox — unsubscribe anytime from any email we send.",
    missing:
      "This confirmation link is missing its token. Open the link exactly as it arrived in your confirmation email, or sign up again to get a fresh one.",
  },
  unsubscribe: {
    eyebrow: "Newsletter · Unsubscribe",
    heading: "Unsubscribe from the newsletter",
    intro:
      "Confirm below and we'll stop sending The Startup Lens newsletter to this address. You can rejoin anytime from the website.",
    action: "Unsubscribe me",
    working: "Unsubscribing...",
    successHeading: "You've been unsubscribed.",
    successBody:
      "You won't receive the newsletter anymore. Changed your mind? You can sign up again anytime — we'll ask you to confirm by email first.",
    missing:
      "This unsubscribe link is missing its token. Open the link exactly as it arrived in one of our emails, or contact us and we'll remove you manually.",
  },
} as const;

export default function NewsletterTokenAction({ mode }: { mode: Mode }) {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const copy = COPY[mode];
  const [state, setState] = useState<"idle" | "working" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!token || state === "working") return;
    setState("working");
    setError(null);
    try {
      if (mode === "confirm") await confirmNewsletterApi(token);
      else await unsubscribeNewsletterApi(token);
      setState("done");
    } catch (err) {
      setState("error");
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try the link again."
      );
    }
  };

  return (
    <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
      <div className="lens-panel lens-panel-dark mx-auto w-full max-w-2xl space-y-8 px-6 py-12 sm:px-10 sm:py-16">
        <div className="space-y-4">
          <span className="lens-eyebrow">{copy.eyebrow}</span>
          <h1 className="heading-hero text-tsl-white">
            {state === "done" ? copy.successHeading : copy.heading}
          </h1>
          <p className="font-sans text-base leading-relaxed text-tsl-white-soft sm:text-lg">
            {state === "done" ? copy.successBody : copy.intro}
          </p>
        </div>

        {state === "done" ? (
          <div className="space-y-6">
            <p role="status" className="flex items-center gap-2 font-sans text-sm font-semibold text-tsl-blue">
              <CheckCircle2 className="h-5 w-5" />
              {mode === "confirm" ? "Subscription confirmed." : "Unsubscribe recorded."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/stories" className="lens-btn lens-btn-primary">
                Read the latest stories
              </Link>
              <Link href="/" className="lens-btn lens-btn-secondary">
                Back to home
              </Link>
            </div>
          </div>
        ) : !token ? (
          <div className="space-y-6">
            <p role="alert" className="flex items-start gap-2 font-sans text-sm leading-relaxed text-amber-200">
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{copy.missing}</span>
            </p>
            <p className="font-sans text-sm text-tsl-grey">
              Need help? Email us at{" "}
              <a href={`mailto:${OFFICIAL_EMAIL}`} className="break-all text-tsl-blue hover:underline">
                {OFFICIAL_EMAIL}
              </a>
              .
            </p>
            <Link href="/community" className="lens-btn lens-btn-secondary">
              Go to community &amp; newsletter signup
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => void run()}
              disabled={state === "working"}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tsl-blue px-7 py-3 font-sans text-sm font-semibold text-[#12202F] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {state === "working" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === "confirm" ? (
                <MailCheck className="h-4 w-4" />
              ) : (
                <MailX className="h-4 w-4" />
              )}
              <span>{state === "working" ? copy.working : copy.action}</span>
            </button>
            {state === "error" && error ? (
              <p role="alert" className="font-sans text-sm leading-relaxed text-red-300">
                {error} If the link has expired, sign up again to receive a fresh
                confirmation email, or contact{" "}
                <a href={`mailto:${OFFICIAL_EMAIL}`} className="break-all text-tsl-blue hover:underline">
                  {OFFICIAL_EMAIL}
                </a>
                .
              </p>
            ) : null}
          </div>
        )}
      </div>
    </main>
  );
}
