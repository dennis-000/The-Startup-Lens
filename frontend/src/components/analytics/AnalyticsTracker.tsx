"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { getApiBaseUrl } from "@/lib/api/client";

type EventType = "page_view" | "click" | "video_play" | "newsletter_subscribe_click";

const PRIVATE_PREFIXES = ["/admin", "/dashboard"];

function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function storedId(storage: Storage, key: string): string {
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const created = randomId();
    storage.setItem(key, created);
    return created;
  } catch {
    return randomId();
  }
}

function trackingAllowed(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { doNotTrack?: string; globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return false;
  if (["localhost", "127.0.0.1", "::1"].includes(window.location.hostname)) return false;
  return !PRIVATE_PREFIXES.some((prefix) => window.location.pathname === prefix || window.location.pathname.startsWith(`${prefix}/`));
}

function sendEvent(eventType: EventType, label = "", target = "") {
  if (!trackingAllowed()) return;
  const payload = {
    eventType,
    path: window.location.pathname,
    label: label.slice(0, 120),
    target: target.slice(0, 240),
    referrer: document.referrer || "",
    visitorId: storedId(window.localStorage, "tsl_analytics_visitor"),
    sessionId: storedId(window.sessionStorage, "tsl_analytics_session"),
  };
  const url = `${getApiBaseUrl()}/analytics/events`;
  const body = JSON.stringify(payload);
  // Do not use sendBeacon here: the API is cross-origin (Vercel -> Render)
  // and a JSON Blob is not a CORS-safelisted content type. sendBeacon cannot
  // run the required preflight, so the browser queues it, drops it silently,
  // and a fetch fallback never runs. keepalive fetch survives navigation and
  // can complete the normal CORS preflight.
  void fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
    credentials: "omit",
  }).catch(() => undefined);
}

function labelFor(element: HTMLElement): string {
  const explicit = element.dataset.analyticsLabel;
  if (explicit) return explicit;
  const aria = element.getAttribute("aria-label");
  if (aria) return aria;
  const text = element.textContent?.replace(/\s+/g, " ").trim() ?? "";
  return text.slice(0, 120);
}

function targetFor(element: HTMLElement): string {
  if (element instanceof HTMLAnchorElement) return element.href;
  const form = element.closest("form");
  if (form?.getAttribute("aria-label")) return form.getAttribute("aria-label") ?? "";
  return "";
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    sendEvent("page_view");
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const start = event.target instanceof Element ? event.target : null;
      const element = start?.closest<HTMLElement>("a, button, [data-analytics-label]");
      if (!element) return;
      const label = labelFor(element);
      const target = targetFor(element);
      const explicitType = element.dataset.analyticsEvent as EventType | undefined;
      const isVideo = explicitType === "video_play" || /^play (video|founder drop)/i.test(label);
      const isNewsletter =
        explicitType === "newsletter_subscribe_click" ||
        (/subscribe/i.test(label) && Boolean(element.closest('form[aria-label="Newsletter signup"]')));
      sendEvent(isVideo ? "video_play" : isNewsletter ? "newsletter_subscribe_click" : "click", label, target);
    };
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<{ eventType?: EventType; label?: string }>).detail;
      if (detail?.eventType) sendEvent(detail.eventType, detail.label ?? "");
    };
    document.addEventListener("click", onClick, { capture: true });
    window.addEventListener("tsl:analytics", onCustom);
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("tsl:analytics", onCustom);
    };
  }, []);

  return null;
}
