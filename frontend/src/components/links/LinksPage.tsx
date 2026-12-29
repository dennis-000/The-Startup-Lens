"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  AtSign,
  Check,
  Clapperboard,
  Code2,
  Copy,
  Cpu,
  Facebook,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Play,
  Youtube,
  type LucideIcon,
} from "lucide-react";

const EMAIL = "thestartuplens1@gmail.com";

type LinkItem = {
  label: string;
  detail: string;
  href: string;
  icon: LucideIcon | "x";
  tint: string;
};

const DENNIS_LINKS: LinkItem[] = [
  {
    label: "Instagram",
    detail: "@dennis.asiedu1 — building in public",
    href: "https://www.instagram.com/dennis.asiedu1/",
    icon: Instagram,
    tint: "bg-rose-400/15 text-rose-300",
  },
  {
    label: "Threads",
    detail: "@dennis.asiedu1 — Founder & CEO notes",
    href: "https://www.threads.com/@dennis.asiedu1",
    icon: AtSign,
    tint: "bg-white/10 text-white",
  },
  {
    label: "Facebook",
    detail: "Dennis Opoku Asiedu",
    href: "https://www.facebook.com/dennis.opoku.asiedu/",
    icon: Facebook,
    tint: "bg-blue-400/15 text-blue-300",
  },
  {
    label: "X",
    detail: "@dennis_jsx",
    href: "https://x.com/dennis_jsx",
    icon: "x",
    tint: "bg-white/10 text-white",
  },
  {
    label: "LinkedIn",
    detail: "Dennis Asiedu — connect professionally",
    href: "https://www.linkedin.com/in/dennis-asiedu",
    icon: Linkedin,
    tint: "bg-sky-400/15 text-sky-300",
  },
  {
    label: "GitHub",
    detail: "@dennis-000 — code & projects",
    href: "https://github.com/dennis-000",
    icon: Github,
    tint: "bg-violet-400/15 text-violet-300",
  },
];

const TSL_LINKS: LinkItem[] = [
  {
    label: "Website",
    detail: "Stories, builders & startups",
    href: "https://the-startup-lens-bice.vercel.app",
    icon: Globe,
    tint: "bg-sky-400/15 text-sky-300",
  },
  {
    label: "YouTube",
    detail: "@thestartuplens2 — watch the stories",
    href: "https://www.youtube.com/@thestartuplens2",
    icon: Youtube,
    tint: "bg-red-400/15 text-red-300",
  },
  {
    label: "Instagram",
    detail: "@the.startuplens",
    href: "https://www.instagram.com/the.startuplens/",
    icon: Instagram,
    tint: "bg-rose-400/15 text-rose-300",
  },
  {
    label: "TikTok",
    detail: "@the.startuplens — founder clips",
    href: "https://www.tiktok.com/@the.startuplens",
    icon: Music2,
    tint: "bg-teal-300/15 text-teal-200",
  },
  {
    label: "WhatsApp Channel",
    detail: "New episodes, stories & events",
    href: "https://whatsapp.com/channel/0029Vb7U01g3LdQbdsk6lJ0d",
    icon: MessageCircle,
    tint: "bg-emerald-400/15 text-emerald-300",
  },
  {
    label: "Facebook Page",
    detail: "@TheStartupLens",
    href: "https://www.facebook.com/TheStartupLens",
    icon: Facebook,
    tint: "bg-blue-400/15 text-blue-300",
  },
  {
    label: "LinkedIn — The Startup Lens",
    detail: "Company page — follow our work",
    href: "https://www.linkedin.com/company/the-startup-lens/",
    icon: Linkedin,
    tint: "bg-sky-400/15 text-sky-300",
  },
  {
    label: "X",
    detail: "@TheStartupLens",
    href: "https://x.com/TheStartupLens",
    icon: "x",
    tint: "bg-white/10 text-white",
  },
];

function LinkRow({ item }: { item: LinkItem }) {
  const Icon = item.icon;
  return (
    <li>
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer me"
        aria-label={`${item.label} — ${item.detail} (opens in a new tab)`}
        data-analytics-label={`Links page: ${item.label}`}
        className="group flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.045] px-4 py-4 text-left shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)] transition duration-200 hover:-translate-y-0.5 hover:border-sky-300/40 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 sm:px-5"
      >
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.tint}`}
          aria-hidden="true"
        >
          {Icon === "x" ? (
            <span className="text-lg font-extrabold leading-none">𝕏</span>
          ) : (
            <Icon className="h-5 w-5" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-bold text-white">{item.label}</span>
          <span className="mt-0.5 block truncate text-sm text-slate-300/90">{item.detail}</span>
        </span>
        <ArrowUpRight
          className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-amber-300"
          aria-hidden="true"
        />
      </a>
    </li>
  );
}

export default function LinksPage() {
  const [tab, setTab] = useState<"dennis" | "tsl">("dennis");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const area = document.createElement("textarea");
      area.value = EMAIL;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2600);
  }

  const tabs = [
    { id: "dennis" as const, label: "Dennis" },
    { id: "tsl" as const, label: "The Startup Lens" },
  ];

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#0A1424] px-4 py-10 text-white sm:py-14">
      {/* Soft, static colour washes — no pulsing/glowing effects */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-80 w-[36rem] max-w-none -translate-x-1/2 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="absolute -left-40 top-1/3 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="absolute -right-40 bottom-0 h-72 w-72 rounded-full bg-rose-400/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-xl">
        <header className="text-center">
          <style>{`@keyframes linksPortraitIn{from{opacity:0;transform:translateY(18px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes linksFadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
          <div className="relative mx-auto w-[19.5rem] max-w-[88vw] motion-safe:animate-[linksPortraitIn_.9s_ease-out_both] sm:w-[22.5rem]">
            <div aria-hidden="true" className="absolute -inset-2 rounded-t-[13rem] rounded-b-[2.2rem] border border-amber-300/35" />
            <div aria-hidden="true" className="absolute -right-6 top-12 hidden rotate-90 text-[10px] font-bold uppercase tracking-[0.35em] text-sky-300/70 sm:block">
              Founder &amp; CEO
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[12rem] rounded-b-[2rem] border border-white/15 bg-[#2A1D24] shadow-[0_35px_70px_-35px_rgba(0,0,0,0.95)]">
              <Image
                src="/images/dennis-founder-ceo.svg"
                alt="Dennis Opoku Asiedu, Founder and CEO of The Startup Lens"
                fill
                priority
                unoptimized
                sizes="(max-width: 640px) 88vw, 360px"
                className="object-cover"
              />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A1424]/85 via-[#0A1424]/25 to-transparent" />
              <p className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-[#0A1424]/70 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-sky-100 backdrop-blur">
                <MapPin className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                Accra, Ghana
              </p>
            </div>
          </div>
          <h1 className="mt-7 text-4xl font-extrabold leading-[1.05] tracking-tight motion-safe:animate-[linksFadeUp_.8s_ease-out_.15s_both] sm:text-5xl">
            Dennis Opoku <span className="text-sky-300">Asiedu</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-slate-300 motion-safe:animate-[linksFadeUp_.8s_ease-out_.25s_both]">
            Founder &amp; CEO, The Startup Lens <span className="text-amber-300">•</span>{" "}
            Software Engineer <span className="text-amber-300">•</span> AI Builder
          </p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-2" aria-label="Roles">
            {[
              { label: "Software", icon: Code2 },
              { label: "AI", icon: Cpu },
              { label: "Founder & CEO", icon: Clapperboard },
            ].map(({ label, icon: Icon }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#101E33] px-3.5 py-1.5 text-xs font-semibold text-slate-200"
              >
                <Icon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </header>

        {/* Featured */}
        <a
          href="https://www.youtube.com/@thestartuplens2"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Watch The Startup Lens on YouTube (opens in a new tab)"
          className="group relative mt-9 block overflow-hidden rounded-[2rem] border border-amber-300/30 bg-gradient-to-br from-[#16263F] via-[#101E33] to-[#2A1D24] p-6 shadow-[0_30px_60px_-35px_rgba(0,0,0,0.95)] transition duration-200 hover:-translate-y-0.5 hover:border-amber-300/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:p-7"
        >
          <span aria-hidden="true" className="absolute left-4 top-4 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-amber-300/70" />
          <span aria-hidden="true" className="absolute right-4 top-4 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-amber-300/70" />
          <span aria-hidden="true" className="absolute bottom-4 left-4 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-rose-300/60" />
          <span aria-hidden="true" className="absolute bottom-4 right-4 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-rose-300/60" />
          <span className="flex items-center gap-5 px-2 py-1">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-rose-400 text-[#1A1207] shadow-lg transition group-hover:scale-105">
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
                Featured
              </span>
              <span className="mt-1 block text-2xl font-extrabold leading-tight">
                Watch The Startup Lens
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-slate-300">
                Documenting Africa&apos;s builders — founder stories, lessons, field notes.
              </span>
            </span>
          </span>
        </a>

        {/* Toggle */}
        <div
          role="tablist"
          aria-label="Choose whose links to show"
          className="relative mt-8 grid grid-cols-2 rounded-full border border-white/10 bg-[#0D1A2E] p-1.5"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-full bg-gradient-to-r from-sky-400 to-sky-300 shadow transition-transform duration-300 ${
              tab === "tsl" ? "translate-x-full" : "translate-x-0"
            }`}
          />
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`links-tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`links-panel-${id}`}
              onClick={() => setTab(id)}
              className={`relative z-10 min-h-11 rounded-full px-3 py-2.5 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                tab === id ? "text-[#071423]" : "text-slate-300 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <section
          role="tabpanel"
          id="links-panel-dennis"
          aria-labelledby="links-tab-dennis"
          hidden={tab !== "dennis"}
          className="mt-6"
        >
          <h2 className="sr-only">Dennis Opoku Asiedu — personal social links</h2>
          <ul className="space-y-3">
            {DENNIS_LINKS.map((item) => (
              <LinkRow key={item.label} item={item} />
            ))}
          </ul>
        </section>

        <section
          role="tabpanel"
          id="links-panel-tsl"
          aria-labelledby="links-tab-tsl"
          hidden={tab !== "tsl"}
          className="mt-6"
        >
          <h2 className="sr-only">The Startup Lens — social links</h2>
          <p className="mb-4 text-center text-sm leading-relaxed text-slate-300">
            Documenting Africa&apos;s builders — founder stories, lessons, field notes.
          </p>
          <ul className="space-y-3">
            {TSL_LINKS.map((item) => (
              <LinkRow key={item.label} item={item} />
            ))}
            <li className="flex items-stretch gap-3">
              <a
                href={`mailto:${EMAIL}`}
                aria-label={`Email The Startup Lens for partnerships and media — ${EMAIL}`}
                className="group flex min-w-0 flex-1 items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.045] px-4 py-4 text-left shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)] transition duration-200 hover:-translate-y-0.5 hover:border-amber-300/50 hover:bg-white/[0.075] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:px-5"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-300/15 text-amber-300" aria-hidden="true">
                  <Mail className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-bold text-white">
                    Partnerships &amp; media
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-slate-300/90">{EMAIL}</span>
                </span>
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label={`Copy email address ${EMAIL}`}
                className="flex w-16 shrink-0 flex-col items-center justify-center gap-1 rounded-3xl border border-amber-300/30 bg-amber-300/10 text-xs font-bold text-amber-200 transition hover:bg-amber-300/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                {copied ? (
                  <Check className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Copy className="h-5 w-5" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </li>
          </ul>
        </section>

        <p aria-live="polite" className="mt-4 min-h-6 text-center text-sm font-semibold text-amber-200">
          {copied ? `Email copied — ${EMAIL}` : ""}
        </p>

        <footer className="mt-6 text-center text-xs leading-relaxed text-slate-400">
          <p>
            Dennis Opoku Asiedu, Founder &amp; CEO <span className="text-amber-300">•</span> The Startup Lens{" "}
            <span className="text-amber-300">•</span> Accra, Ghana
          </p>
          <p className="mt-1">Stories of people building before the headlines.</p>
        </footer>
      </div>
    </main>
  );
}
