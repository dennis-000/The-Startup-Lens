"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export default function ShareButton({ title, text, label = "Share story" }: { title: string; text?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      throw new Error("no-web-share");
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      } catch {
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
          "_blank",
          "noopener,noreferrer"
        );
      }
    }
  };
  return (
    <button
      type="button"
      onClick={() => void share()}
      aria-label={`Share: ${title}`}
      className="flex min-h-11 w-full items-center justify-between rounded-full border border-tsl-surface-border bg-tsl-surface px-4 py-2.5 text-sm font-semibold text-tsl-white transition-colors hover:border-tsl-blue hover:text-tsl-blue"
    >
      {copied ? "Link copied" : label}
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
    </button>
  );
}
