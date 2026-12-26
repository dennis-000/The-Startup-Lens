import { apiFetch } from "./client";

export async function subscribeNewsletterApi(email: string): Promise<void> {
  await apiFetch("/newsletter", {
    method: "POST",
    body: JSON.stringify({ email, source: "footer" }),
  });
}

export async function submitContactApi(input: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  await apiFetch("/contact", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function createSubmissionApi(input: {
  type: "startup" | "story";
  title: string;
  submitterName: string;
  contactEmail: string;
  category: string;
  description: string;
}): Promise<void> {
  await apiFetch("/submissions", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function submitStoryApi(input: {
  title: string; founderName?: string; startupName?: string; category: string;
  excerpt?: string; body: string; authorName: string; contactEmail: string;
  city?: string; country?: string; websiteUrl?: string; sourceUrl?: string;
  videoUrl?: string; coverImageUrl?: string; consent: boolean; company?: string;
}): Promise<void> {
  await apiFetch("/story-submissions", { method: "POST", body: JSON.stringify(input) });
}
