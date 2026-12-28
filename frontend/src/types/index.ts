export type Stage = "idea" | "mvp" | "launched" | "Idea" | "MVP" | "Launched";

export type Category = "AI" | "Fintech" | "Health" | "Agriculture" | "Climate" | "EdTech" | "E-Commerce";

export type Builder = {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  bio: string;
  country: string;
  city?: string;
  skills: string[];
  avatarUrl: string;
  startupIds: string[];
  featured: boolean;
  role: string;
  startupName: string;
  stage: Stage;
  createdAt: string;
};

export type Startup = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  problem: string;
  solution: string;
  category: Category;
  stage: Stage;
  country: string;
  city?: string;
  founderIds: string[];
  founders: {
    name: string;
    role: string;
    avatarUrl: string;
  }[];
  logoUrl?: string;
  coverImageUrl?: string;
  websiteUrl?: string;
  sourceUrl?: string;
  featured: boolean;
  metrics?: {
    mrr?: string;
    growth?: string;
    users?: string;
    [key: string]: string | undefined;
  };
  createdAt: string;
  updatedAt: string;
};

export type StoryCategory = "founder" | "startup" | "ecosystem" | "insight";

export type Story = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  youtubeVideoId?: string;
  videoUrl?: string;
  videoTitle?: string;
  videoSourceUrl?: string;
  sourceUrl?: string;
  author: {
    name: string;
    avatarUrl: string;
    role: string;
  };
  category: StoryCategory;
  readingTime: number;
  featured: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type FounderDrop = {
  id: string;
  title: string;
  quote: string;
  founderName: string;
  founderRole: string;
  startupName: string;
  avatarUrl: string;
  videoThumbnailUrl: string;
  videoUrl?: string;
  duration?: string;
  sortOrder?: number;
  storySlug?: string;
  startupSlug?: string;
  sourceUrl?: string;
  slug: string;
  createdAt: string;
};

export type JourneyEntry = {
  id: string;
  builderId: string;
  title: string;
  description: string;
  date: string;
  mediaUrl?: string;
  type: "milestone" | "update" | "launch";
  createdAt: string;
};

export type EcosystemStat = {
  label: string;
  value: string;
  change?: string;
};

export type PortfolioItem = {
  id: string; slug: string; title: string; category: string;
  summary: string; description: string; clientName: string; location: string;
  imageUrl: string; videoUrl: string; storySlug: string;
  deliveredItems: string[]; featured: boolean; published: boolean;
  sortOrder: number; createdAt: string; updatedAt: string;
};
