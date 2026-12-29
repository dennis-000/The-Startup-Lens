import { SOCIAL_DEFAULTS, WHATSAPP_CHANNEL_URL } from "@/lib/socials";
export type SiteContentMap = Record<string, Record<string, unknown>>;

export interface HeroContent {
  visible: boolean;
  badge: string;
  headlineLead: string;
  headlineHighlight: string;
  subcopy: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  proofSuffix: string;
}

export const HERO_DEFAULTS: HeroContent = {
  visible: true,
  badge: "Ghana-first · founding cohort onboarding",
  headlineLead: "See what's being built before the",
  headlineHighlight: "headlines.",
  subcopy: "Documenting Ghana's founders and early-stage startups first — while the work is still happening, before the headlines.",
  primaryCtaLabel: "Explore Stories",
  primaryCtaHref: "/stories",
  secondaryCtaLabel: "Join the Lens",
  secondaryCtaHref: "/signup",
  proofSuffix: "documenting in public",
};

export interface FooterContent {
  visible: boolean;
  headlineLead: string;
  headlineHighlight: string;
  subcopy: string;
  blurb: string;
  badge: string;
}

export const FOOTER_DEFAULTS: FooterContent = {
  visible: true,
  headlineLead: "Don't miss the",
  headlineHighlight: "signal.",
  subcopy: "Stories, builders and startups worth watching.",
  blurb: "A documentary media platform founded in Accra, documenting Ghana's builders first and growing across Africa with the founding cohort.",
  badge: "Accra-based · founding cohort",
};

export interface ContactContent {
  eyebrow: string;
  headlineLead: string;
  headlineHighlight: string;
  description: string;
  editorialEmail: string;
  partnershipsEmail: string;
}

export const CONTACT_DEFAULTS: ContactContent = {
  eyebrow: "Contact",
  headlineLead: "Contact the",
  headlineHighlight: "team.",
  description: "Story tips, partnership enquiries, event coverage, or a correction — write to us and we will reply.",
  editorialEmail: "thestartuplens1@gmail.com",
  partnershipsEmail: "thestartuplens1@gmail.com",
};

export function resolveContent<T extends object>(defaults: T, remote?: Record<string, unknown> | null): T {
  if (!remote) return defaults;
  const merged = { ...defaults } as Record<string, unknown>;
  for (const key of Object.keys(defaults)) {
    const value = remote[key];
    if (typeof value === typeof merged[key] && value !== "") merged[key] = value;
  }
  return merged as T;
}

export const SITE_CONTENT_SECTIONS: { key: string; label: string; fields: string[]; preview: string }[] = [
  { key: "home.hero", label: "Home · Hero", fields: ["badge", "headlineLead", "headlineHighlight", "subcopy", "primaryCtaLabel", "primaryCtaHref", "secondaryCtaLabel", "secondaryCtaHref", "proofSuffix"] , preview: "/" },
  { key: "home.proof", label: "Home · Proof", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/" },
  { key: "home.manifesto", label: "Home · Manifesto", fields: ["eyebrow", "headlineLead", "headlineHighlight", "body"] , preview: "/" },
  { key: "home.lenses", label: "Home · Lenses", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/" },
  { key: "home.journal", label: "Home · Journal", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/" },
  { key: "home.faq", label: "Home · FAQ", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/" },
  { key: "home.closing", label: "Home · Closing", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description", "primaryCtaLabel", "primaryCtaHref"] , preview: "/" },
  { key: "stories.masthead", label: "Stories · Masthead", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/stories" },
  { key: "stories.cta", label: "Stories · CTA", fields: ["headlineLead", "headlineHighlight", "description", "ctaLabel", "ctaHref"] , preview: "/stories" },
  { key: "builders.masthead", label: "Builders · Masthead", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/builders" },
  { key: "builders.cta", label: "Builders · CTA", fields: ["headlineLead", "headlineHighlight", "description", "ctaLabel", "ctaHref"] , preview: "/builders" },
  { key: "startups.masthead", label: "Startups · Masthead", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/startups" },
  { key: "startups.cta", label: "Startups · CTA", fields: ["headlineLead", "headlineHighlight", "description", "ctaLabel", "ctaHref"] , preview: "/startups" },
  { key: "events.page", label: "Events · Page", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/events" },
  { key: "founderDrops.page", label: "Founder Drops · Page", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/founder-drops" },
  { key: "discover.page", label: "Services · Page", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description", "ctaLabel", "ctaHref"] , preview: "/discover" },
  { key: "discover.services", label: "Services · Offerings", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/discover" },
  { key: "community.page", label: "Community · Page", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description", "whatsappCommunityUrl", "whatsappChannelUrl"] , preview: "/community" },
  { key: "submit.page", label: "Submit · Page", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/submit" },
  { key: "about.masthead", label: "About / Team · Masthead", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/about" },
  { key: "about.problem", label: "About · Problem", fields: ["eyebrow", "headlineLead", "headlineHighlight", "body"] , preview: "/about" },
  { key: "about.identity", label: "About · Identity", fields: ["eyebrow", "headlineLead", "headlineHighlight", "body"] , preview: "/about" },
  { key: "about.founder", label: "About · Founder & CEO & team", fields: ["eyebrow", "headlineLead", "headlineHighlight", "founderName", "founderRole", "founderBio", "founderImageUrl"] , preview: "/about" },
  { key: "about.pillars", label: "About · Pillars", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/about" },
  { key: "about.cta", label: "About · CTA", fields: ["headlineLead", "headlineHighlight", "description", "ctaLabel", "ctaHref"] , preview: "/about" },
  { key: "contact.page", label: "Contact · Page", fields: ["eyebrow", "headlineLead", "headlineHighlight", "description"] , preview: "/contact" },
  { key: "global.footer", label: "Footer", fields: ["headlineLead", "headlineHighlight", "subcopy", "blurb", "badge"] , preview: "/" },
  { key: "global.nav", label: "Navigation", fields: ["ctaLabel", "ctaHref"] , preview: "/" },
  { key: "global.socials", label: "Social links", fields: ["tslInstagram", "tslTiktok", "tslYoutube", "tslX", "tslWhatsapp", "tslLinkedin", "dennisInstagram", "dennisLinkedin", "dennisGithub", "dennisX", "dennisFacebook"] , preview: "/contact" },
];

export interface SectionContent {
  visible: boolean;
  eyebrow: string;
  headlineLead: string;
  headlineHighlight: string;
  description: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  founderName: string;
  founderRole: string;
  founderBio: string;
  founderImageUrl: string;
  whatsappCommunityUrl: string;
  whatsappChannelUrl: string;
}

const section = (partial: Partial<SectionContent>): SectionContent => ({
  visible: true,
  eyebrow: "",
  headlineLead: "",
  headlineHighlight: "",
  description: "",
  body: "",
  ctaLabel: "",
  ctaHref: "",
  founderName: "",
  founderRole: "",
  founderBio: "",
  founderImageUrl: "",
  whatsappCommunityUrl: "",
  whatsappChannelUrl: "",
  ...partial,
});

export const SECTION_DEFAULTS: Record<string, SectionContent> = {
  "home.proof": section({ eyebrow: "On the record", headlineLead: "Real builders,", headlineHighlight: "real places.", description: "Every profile, startup and story here is sourced or submitted by the people building it. We start in Ghana and grow city by city." }),
  "home.manifesto": section({ eyebrow: "Why we exist", headlineLead: "The work is happening", headlineHighlight: "before the headlines.", body: "The Startup Lens documents founders while they are still building — the experiments, setbacks and small wins that rarely make the news." }),
  "home.lenses": section({ eyebrow: "The Lens", headlineLead: "One builder.", headlineHighlight: "Three ways to see them.", description: "Stories, build logs, and founder video in one place." }),
  "home.journal": section({ eyebrow: "The journal", headlineLead: "Worth your next", headlineHighlight: "five minutes.", description: "Latest reported stories and field notes." }),
  "home.faq": section({ eyebrow: "Support", headlineLead: "Frequently asked", headlineHighlight: "questions.", description: "The short version of how the Lens works, who it is for, and how to get your work seen." }),
  "home.closing": section({ eyebrow: "The next story", headlineLead: "The next story is already", headlineHighlight: "being built.", description: "Follow founders shipping before the headlines, or put your own build on the record.", ctaLabel: "Explore stories", ctaHref: "/stories" }),
  "stories.masthead": section({ eyebrow: "The Journal", headlineLead: "Stories", headlineHighlight: "from the build.", description: "The people, ideas, experiments and lessons behind Ghana's and Africa's emerging startups." }),
  "stories.cta": section({ eyebrow: "Build in public", headlineLead: "Building something?", description: "Submit your story for admin review. Approved stories are published with video where available.", ctaLabel: "Submit a story", ctaHref: "/submit" }),
  "builders.masthead": section({ eyebrow: "Founding cohort", headlineLead: "Builders", headlineHighlight: "in the open.", description: "Founders and operators documenting their work in public. Our founding cohort is onboarding now — claim your profile." }),
  "builders.cta": section({ eyebrow: "Build in public", headlineLead: "Are you building something?", description: "Create your builder profile, publish milestones, and let people follow the work from the earliest stages.", ctaLabel: "Claim your builder profile", ctaHref: "/signup" }),
  "startups.masthead": section({ eyebrow: "The Index", headlineLead: "Ideas shaping", headlineHighlight: "everyday life.", description: "The problems people live with, the founders building around them, and the reality on the ground." }),
  "startups.cta": section({ eyebrow: "Put it on the index", headlineLead: "Building something people need?", description: "Add your venture to the index and show the problem, the people, and the reality behind the build.", ctaLabel: "Submit your startup", ctaHref: "/submit" }),
  "events.page": section({ eyebrow: "Events", headlineLead: "Events worth", headlineHighlight: "showing up for.", description: "Startup, tech and business gatherings we are tracking and covering — starting in Accra." }),
  "founderDrops.page": section({ eyebrow: "Founder Drops · short founder clips", headlineLead: "Founder Drops:", headlineHighlight: "short clips, big lessons.", description: "Founder Drops are 30–90 second moments from founder conversations — the hard lesson, the turning point, the line worth replaying. Watch a clip, then open the full story or episode behind it." }),
  "discover.page": section({ eyebrow: "Services", headlineLead: "Coverage that", headlineHighlight: "builders can use.", description: "Event coverage, founder profiles and partnership content — produced by The Startup Lens, clearly labelled.", ctaLabel: "Book a discovery call", ctaHref: "/contact" }),
  "discover.services": section({ eyebrow: "What we offer", headlineLead: "Pick the coverage", headlineHighlight: "that fits.", description: "Editorial coverage is never for sale. Paid work is production and clearly labelled featured placement." }),
  "community.page": section({ eyebrow: "Community", headlineLead: "Builders,", headlineHighlight: "in conversation.", description: "Our community lives on WhatsApp — daily engagement, event notes and builder introductions.", whatsappChannelUrl: WHATSAPP_CHANNEL_URL }),
  "submit.page": section({ eyebrow: "Submit", headlineLead: "Put your build", headlineHighlight: "on the record.", description: "Submit a story for admin review — nothing publishes automatically. We verify, may edit for clarity, and publish approved stories." }),
  "about.masthead": section({ eyebrow: "About the Lens", headlineLead: "Built to", headlineHighlight: "notice.", description: "The Startup Lens exists to notice the builders, ideas and journeys that are easy to miss, then keep them on the record while they happen." }),
  "about.problem": section({ eyebrow: "The problem", headlineLead: "Great work goes", headlineHighlight: "unrecorded.", body: "Across Ghana and Africa, founders test ideas every day with little documentation. By the time headlines arrive, the early story is lost." }),
  "about.identity": section({ eyebrow: "Who we are", headlineLead: "A documentary platform,", headlineHighlight: "founded in Accra.", body: "We are a small, founding-stage media platform. Ghana first, then city by city across Africa as our cohort and coverage grow." }),
  "about.founder": section({ eyebrow: "Founder & CEO", headlineLead: "Meet the", headlineHighlight: "Founder & CEO.", founderName: "Dennis Opoku Asiedu", founderRole: "Founder & CEO, The Startup Lens", founderBio: "Dennis Opoku Asiedu is the Founder & CEO of The Startup Lens, which he founded to document Africa's builders before the headlines — starting with Ghana's founding cohort.", founderImageUrl: "/images/dennis-asiedu.svg" }),
  "about.pillars": section({ eyebrow: "How we work", headlineLead: "Notice. Document.", headlineHighlight: "Connect.", description: "Three simple commitments behind everything we publish." }),
  "about.cta": section({ eyebrow: "Join us", headlineLead: "Your journey deserves to be seen.", description: "Building something? Document it. Share it. Let people follow the work from the earliest stages.", ctaLabel: "Create your builder profile", ctaHref: "/signup" }),
  "global.nav": section({ ctaLabel: "Join the Lens", ctaHref: "/signup" }),
};

export const ALL_SECTION_DEFAULTS: Record<string, Record<string, unknown>> = {
  "home.hero": { ...HERO_DEFAULTS },
  ...Object.fromEntries(Object.entries(SECTION_DEFAULTS).map(([k, v]) => [k, { ...v }])),
  "contact.page": { ...CONTACT_DEFAULTS },
  "global.footer": { ...FOOTER_DEFAULTS },
  "global.socials": { ...SOCIAL_DEFAULTS },
};

/** Effective content shown publicly: saved values merged over built-in defaults. */
export function effectiveSectionContent(key: string, saved?: Record<string, unknown> | null): Record<string, unknown> {
  const defaults = ALL_SECTION_DEFAULTS[key] ?? {};
  return { ...resolveContent(defaults, saved ?? undefined) };
}
