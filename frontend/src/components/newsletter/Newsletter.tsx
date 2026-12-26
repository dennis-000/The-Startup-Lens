"use client";

import { Mail } from "lucide-react";
import NewsletterForm from "@/components/newsletter/NewsletterForm";
import { OFFICIAL_EMAIL } from "@/lib/site";

export default function Newsletter() {
  return (
    <section className="relative border-y border-tsl-dark-grey/40 bg-tsl-black px-3 py-16 sm:px-5 sm:py-24">
      <div className="mx-auto w-full max-w-[1100px] rounded-[2rem] border border-tsl-blue/25 bg-tsl-surface px-6 py-10 text-center shadow-[0_30px_70px_-35px_rgba(0,0,0,0.65)] sm:px-14 sm:py-14">
        <div className="inline-flex items-center gap-2 rounded-full border border-tsl-dark-grey bg-tsl-black px-3 py-1 font-sans text-xs font-semibold uppercase tracking-widest text-tsl-blue">
          <Mail className="h-3.5 w-3.5" />
          <span>The Lens newsletter</span>
        </div>

        <div className="mx-auto mt-6 max-w-2xl space-y-3">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-tsl-white sm:text-5xl">
            Don&apos;t miss the signal.
          </h2>
          <p className="font-sans text-base text-tsl-grey sm:text-lg">
            Stories, builders, and early-stage startups worth watching, delivered
            to your inbox. Sign up and we&apos;ll email you a confirmation link
            from {OFFICIAL_EMAIL} — click it to finish joining (double opt-in).
          </p>
        </div>

        <NewsletterForm source="home" className="mx-auto mt-8 max-w-2xl" />

        <p className="mt-4 font-sans text-[11px] uppercase tracking-wider text-tsl-grey">
          No spam. Unsubscribe anytime.
        </p>
      </div>
    </section>
  );
}
