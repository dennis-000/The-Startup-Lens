import { apiFetch } from "./client";
import type { SiteContentMap } from "@/lib/content/siteContent";

export type AdminRow = Record<string, unknown> & { id: string };

export async function fetchAdminOverviewApi() {
  return apiFetch<{ overview: Record<string, number>; recentUsers: AdminRow[] }>("/admin/overview");
}

export async function fetchAdminListApi(entity: string, q = ""): Promise<AdminRow[]> {
  const query = q ? `?q=${encodeURIComponent(q)}` : "";
  const data = await apiFetch<{ items: AdminRow[] }>(`/admin/${entity}${query}`);
  return data.items;
}

export async function patchAdminItemApi(entity: string, id: string, patch: Record<string, unknown>): Promise<AdminRow> {
  const data = await apiFetch<{ item: AdminRow }>(`/admin/${entity}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return data.item;
}

export async function createAdminItemApi(entity: string, input: Record<string, unknown>): Promise<AdminRow> {
  const data = await apiFetch<{ item: AdminRow }>(`/admin/${entity}`, {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.item;
}

export async function deleteAdminItemApi(entity: string, id: string): Promise<void> {
  await apiFetch(`/admin/${entity}/${id}`, { method: "DELETE" });
}

export async function fetchSiteContentApi(): Promise<SiteContentMap> {
  const data = await apiFetch<{ content: SiteContentMap }>("/site-content");
  return data.content ?? {};
}

export async function saveSiteContentApi(key: string, content: Record<string, unknown>): Promise<void> {
  await apiFetch(`/site-content/${encodeURIComponent(key)}`, {
    method: "PUT",
    body: JSON.stringify({ content }),
  });
}

export async function resetSiteContentApi(key: string): Promise<void> {
  await apiFetch(`/site-content/${encodeURIComponent(key)}`, { method: "DELETE" });
}

export async function approveStorySubmissionApi(id: string, publish: boolean): Promise<AdminRow> {
  const data = await apiFetch<{ story: AdminRow }>(`/admin/story-submissions/${id}/approve`, {
    method: "POST",
    body: JSON.stringify({ publish }),
  });
  return data.story;
}
