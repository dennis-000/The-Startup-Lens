export interface SocialContent {
  visible: boolean;
  tslInstagram: string;
  tslTiktok: string;
  tslYoutube: string;
  tslX: string;
  tslWhatsapp: string;
  tslLinkedin: string;
  dennisInstagram: string;
  dennisLinkedin: string;
  dennisGithub: string;
  dennisX: string;
  dennisFacebook: string;
}

export const WHATSAPP_CHANNEL_URL = "https://whatsapp.com/channel/0029Vb7U01g3LdQbdsk6lJ0d";

export const SOCIAL_DEFAULTS: SocialContent = {
  visible: true,
  tslInstagram: "https://www.instagram.com/the.startuplens",
  tslTiktok: "https://www.tiktok.com/@the.startuplens",
  tslYoutube: "https://www.youtube.com/@thestartuplens2",
  tslX: "https://x.com/TheStartupLens",
  tslWhatsapp: WHATSAPP_CHANNEL_URL,
  tslLinkedin: "https://www.linkedin.com/company/the-startup-lens/",
  dennisInstagram: "https://www.instagram.com/dennis.asiedu1",
  dennisLinkedin: "https://www.linkedin.com/in/dennis-asiedu",
  dennisGithub: "https://github.com/dennis-000",
  dennisX: "https://x.com/dennis_jsx",
  dennisFacebook: "https://www.facebook.com/dennis.opoku.asiedu",
};

export const TSL_SAME_AS = [
  "https://www.facebook.com/TheStartupLens",
  SOCIAL_DEFAULTS.tslInstagram,
  SOCIAL_DEFAULTS.tslTiktok,
  SOCIAL_DEFAULTS.tslYoutube,
  SOCIAL_DEFAULTS.tslX,
  SOCIAL_DEFAULTS.tslWhatsapp,
  SOCIAL_DEFAULTS.tslLinkedin,
];

export const DENNIS_SAME_AS = [
  SOCIAL_DEFAULTS.dennisInstagram,
  "https://www.threads.com/@dennis.asiedu1",
  SOCIAL_DEFAULTS.dennisLinkedin,
  SOCIAL_DEFAULTS.dennisGithub,
  SOCIAL_DEFAULTS.dennisX,
  SOCIAL_DEFAULTS.dennisFacebook,
];
