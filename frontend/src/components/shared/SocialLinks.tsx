"use client";

import { useEffect, useState } from "react";
import { Facebook, Github, Instagram, Linkedin, MessageCircle, Music2, Twitter, Youtube } from "lucide-react";
import { fetchSiteContentApi } from "@/lib/api/admin";
import { resolveContent } from "@/lib/content/siteContent";
import { SOCIAL_DEFAULTS, type SocialContent } from "@/lib/socials";

const TSL = [
  ["tslInstagram", "The Startup Lens on Instagram", Instagram],
  ["tslTiktok", "The Startup Lens on TikTok", Music2],
  ["tslYoutube", "The Startup Lens on YouTube", Youtube],
  ["tslX", "The Startup Lens on X", Twitter],
  ["tslWhatsapp", "The Startup Lens WhatsApp Channel", MessageCircle],
  ["tslLinkedin", "The Startup Lens on LinkedIn", Linkedin],
] as const;

const DENNIS = [
  ["dennisInstagram", "Dennis Asiedu on Instagram", Instagram],
  ["dennisLinkedin", "Dennis Asiedu on LinkedIn", Linkedin],
  ["dennisGithub", "Dennis Asiedu on GitHub", Github],
  ["dennisX", "Dennis Asiedu on X", Twitter],
  ["dennisFacebook", "Dennis Opoku Asiedu on Facebook", Facebook],
] as const;

export default function SocialLinks({ group = "tsl", label }: { group?: "tsl" | "dennis"; label?: string }) {
  const [socials, setSocials] = useState<SocialContent>(SOCIAL_DEFAULTS);
  useEffect(() => {
    let active = true;
    fetchSiteContentApi()
      .then((map) => { if (active) setSocials(resolveContent(SOCIAL_DEFAULTS, map["global.socials"])); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);
  if (!socials.visible) return null;
  const items = group === "tsl" ? TSL : DENNIS;
  return (
    <div>
      {label ? <p className="mb-2 text-xs font-semibold uppercase tracking-wide opacity-70">{label}</p> : null}
      <ul className="flex flex-wrap gap-2" aria-label={label ?? (group === "tsl" ? "The Startup Lens social links" : "Dennis Asiedu social links")}>
        {items.map(([key, aria, Icon]) => socials[key] ? (
          <li key={key}>
            <a href={socials[key]} target="_blank" rel="noopener noreferrer me" aria-label={aria} title={aria} data-analytics-label={aria}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-current/20 opacity-80 transition hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-sky-300">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </a>
          </li>
        ) : null)}
      </ul>
    </div>
  );
}
