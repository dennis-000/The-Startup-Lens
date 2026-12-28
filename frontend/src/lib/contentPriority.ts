import type { Story } from "@/types";

const OWN_SLUGS = new Set([
  "hardest-part-building-startup-as-student",
  "ghana-mark-zuckerberg-ai-for-the-blind",
  "build-hardware-in-ghana-emmanuel-boye-quartey",
  "built-a-bakery-in-college",
]);

export const isOwnStory = (story: Story): boolean =>
  OWN_SLUGS.has(story.slug) ||
  /dennis|startup lens/i.test(story.author?.name ?? "") ||
  /youtube\.com\/@thestartuplens2|youtu\.be\/(JApPpRit2PE|-Onmow0oGlA|wPO70MD4w0M|h0_6TXB4D6w)/.test(
    story.videoSourceUrl ?? "",
  );

export const ownStoriesFirst = (stories: Story[]): Story[] =>
  [...stories].sort((a, b) => Number(isOwnStory(b)) - Number(isOwnStory(a)));
