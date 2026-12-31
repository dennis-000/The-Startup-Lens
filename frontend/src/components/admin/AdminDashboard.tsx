"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3, Building2, CalendarDays, Clapperboard, FileText, Inbox,
  LayoutDashboard, Loader2, Mail, Newspaper, Search, Settings2, Shield,
  Trash2, Users,
} from "lucide-react";
import { getCurrentUserApi, type PublicUser } from "@/lib/api/auth";
import { ApiError, getApiBaseUrl } from "@/lib/api/client";
import {
  approveStorySubmissionApi, createAdminItemApi, deleteAdminItemApi, fetchAdminListApi,
  fetchAdminOverviewApi, fetchSiteContentApi, patchAdminItemApi,
  resetSiteContentApi, saveSiteContentApi, type AdminRow,
} from "@/lib/api/admin";
import { SITE_CONTENT_SECTIONS, effectiveSectionContent } from "@/lib/content/siteContent";
import NewsletterAdmin from "@/components/admin/NewsletterAdmin";
import AnalyticsAdmin from "@/components/admin/AnalyticsAdmin";
import { cn } from "@/lib/utils";
import { uploadAdminImageApi } from "@/lib/api/media";

type Tab = "overview" | "analytics" | "users" | "builders" | "startups" | "stories" | "founder-drops" | "events" | "portfolio" | "newsletter" | "inbox" | "content";

const TABS: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "users", label: "Users", icon: Shield },
  { id: "builders", label: "Builders", icon: Users },
  { id: "startups", label: "Startups", icon: Building2 },
  { id: "stories", label: "Stories", icon: Newspaper },
  { id: "founder-drops", label: "Founder Drops", icon: Clapperboard },
  { id: "events", label: "Events", icon: CalendarDays },
  { id: "portfolio", label: "Portfolio", icon: Clapperboard },
  { id: "newsletter", label: "Newsletter", icon: Mail },
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "content", label: "Site Content", icon: Settings2 },
];

const ENTITY_TABS: Tab[] = ["users", "builders", "startups", "stories", "founder-drops", "events", "portfolio"];
const INBOX_ENTITIES = [
  { id: "story-submissions", label: "Story submissions" },
  { id: "submissions", label: "Submissions" },
  { id: "contact", label: "Contact messages" },
] as const;

const CREATE_FIELDS: Record<string, { name: string; label: string; required?: boolean; textarea?: boolean; numeric?: boolean; image?: boolean }[]> = {
  startups: [
    { name: "name", label: "Name", required: true }, { name: "slug", label: "Slug", required: true },
    { name: "tagline", label: "Tagline", required: true },
    { name: "description", label: "Description", required: true, textarea: true },
    { name: "problem", label: "Problem", textarea: true },
    { name: "solution", label: "Solution", textarea: true },
    { name: "category", label: "Category (AI/Fintech/Health/Agriculture/Climate/EdTech/E-Commerce)" },
    { name: "stage", label: "Stage (Idea/MVP/Launched)" },
    { name: "country", label: "Country", required: true }, { name: "city", label: "City" },
    { name: "website_url", label: "Website URL" }, { name: "source_url", label: "Source URL" },
    { name: "logo_url", label: "Logo URL" }, { name: "cover_image_url", label: "Cover image URL" },
  ],
  builders: [
    { name: "display_name", label: "Display name" }, { name: "role", label: "Role" },
    { name: "bio", label: "Bio", textarea: true }, { name: "avatar_url", label: "Profile picture URL" },
  ],
  stories: [
    { name: "title", label: "Title", required: true }, { name: "slug", label: "Slug", required: true },
    { name: "excerpt", label: "Excerpt", required: true, textarea: true },
    { name: "content", label: "Content", required: true, textarea: true },
    { name: "cover_image_url", label: "Cover image (upload or paste URL)", image: true },
    { name: "category", label: "Category (founder/startup/ecosystem/insight)" },
    { name: "source_url", label: "Source URL" },
    { name: "youtube_video_id", label: "YouTube video ID" },
    { name: "video_url", label: "Story video / podcast URL" },
    { name: "video_title", label: "Video title" },
    { name: "video_source_url", label: "Video source URL" },
    { name: "reading_time", label: "Reading time (minutes)", numeric: true },
  ],
  "story-submissions": [
    { name: "title", label: "Title", required: true },
    { name: "founder_name", label: "Founder name" },
    { name: "startup_name", label: "Startup name" },
    { name: "category", label: "Category (founder/startup/ecosystem/insight)" },
    { name: "excerpt", label: "Excerpt", textarea: true },
    { name: "body", label: "Full story", required: true, textarea: true },
    { name: "author_name", label: "Author name" },
    { name: "city", label: "City" }, { name: "country", label: "Country" },
    { name: "website_url", label: "Website URL" },
    { name: "source_url", label: "Source URL" },
    { name: "video_url", label: "Video / podcast URL" },
    { name: "cover_image_url", label: "Cover image URL" },
  ],
  "founder-drops": [
    { name: "title", label: "Title", required: true }, { name: "slug", label: "Slug", required: true },
    { name: "quote", label: "Quote", required: true, textarea: true },
    { name: "founder_name", label: "Founder name", required: true },
    { name: "founder_role", label: "Founder role", required: true },
    { name: "startup_name", label: "Startup name", required: true },
    { name: "video_url", label: "Short clip video URL (YouTube/Vimeo/MP4 — click-to-play)" },
    { name: "duration", label: "Clip duration (optional, e.g. 0:45 — leave blank to hide)" },
    { name: "story_slug", label: "Related full story slug (e.g. ama-serwaa-builds)" },
    { name: "startup_slug", label: "Related startup slug (e.g. ama-ventures)" },
    { name: "avatar_url", label: "Founder image URL" },
    { name: "video_thumbnail_url", label: "Thumbnail URL" },
    { name: "source_url", label: "Original source URL (Short / full video / interview)" },
    { name: "sort_order", label: "Sort order (higher shows first; Shorts use 94–100)", numeric: true },
  ],
  events: [
    { name: "title", label: "Title", required: true }, { name: "date", label: "Date", required: true },
    { name: "time", label: "Time" }, { name: "location", label: "Location", required: true },
    { name: "country", label: "Country", required: true },
    { name: "description", label: "Description", required: true, textarea: true },
    { name: "registration_url", label: "Registration URL" },
    { name: "flyer_url", label: "Event flyer image (upload or paste URL)", image: true },
    { name: "source_url", label: "Source URL" },
    { name: "category", label: "Category (Demo Day/Workshop/Hackathon/Summit/Meetup/Live Showcase)" },
    { name: "type", label: "Type (In-Person/Virtual)" },
  ],
  portfolio: [
    { name: "title", label: "Project title", required: true }, { name: "slug", label: "Slug", required: true },
    { name: "category", label: "Category (Event coverage/Documentary/Podcast/Photography/Shorts/Reels/Partnerships)" },
    { name: "summary", label: "Short summary", textarea: true },
    { name: "description", label: "Full description", textarea: true },
    { name: "client_name", label: "Client / event / startup" }, { name: "location", label: "Location" },
    { name: "image_url", label: "Project picture (upload or paste URL)", image: true },
    { name: "video_url", label: "Video URL (YouTube/Short)" },
    { name: "story_slug", label: "Related story slug" },
    { name: "delivered_items", label: "Delivered items (one per line)", textarea: true },
    { name: "sort_order", label: "Sort order (higher shows first)", numeric: true },
  ],
};

const labelFor = (row: AdminRow): string =>
  String(row.display_name ?? row.name ?? row.title ?? row.email ?? row.username ?? row.id);

const subFor = (row: AdminRow): string =>
  String(row.email ?? row.username ?? row.slug ?? row.startup_name ?? row.category ?? row.source ?? "");

const inputClass = "min-h-11 w-full rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2.5 text-base text-white placeholder:text-white/40 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/30 sm:text-sm";

export default function AdminDashboard() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<Record<string, number>>({});
  const [recentUsers, setRecentUsers] = useState<AdminRow[]>([]);
  const [items, setItems] = useState<AdminRow[]>([]);
  const [inboxEntity, setInboxEntity] = useState<string>("story-submissions");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createValues, setCreateValues] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contentKey, setContentKey] = useState("home.hero");
  const [contentValues, setContentValues] = useState<Record<string, string>>({});
  const [contentVisible, setContentVisible] = useState(true);
  const [contentMap, setContentMap] = useState<Record<string, Record<string, unknown>>>({});
  const [contentInitial, setContentInitial] = useState<Record<string, string>>({});

  const entity = tab === "inbox" ? inboxEntity : tab;

  useEffect(() => {
    let active = true;
    getCurrentUserApi().then((current) => {
      if (!active) return;
      setUser(current);
      setAuthChecked(true);
    });
    return () => { active = false; };
  }, []);

  const loadOverview = useCallback(async () => {
    const data = await fetchAdminOverviewApi();
    setOverview(data.overview);
    setRecentUsers(data.recentUsers);
  }, []);

  const loadList = useCallback(async () => {
    setItems(await fetchAdminListApi(entity, query.trim()));
  }, [entity, query]);

  const loadContent = useCallback(async () => {
    const map = await fetchSiteContentApi();
    setContentMap(map);
  }, []);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    setLoading(true);
    setError(null);
    const task = tab === "overview" ? loadOverview() : tab === "content" ? loadContent() : tab === "newsletter" || tab === "analytics" ? Promise.resolve() : loadList();
    task.catch((err) => setError(err instanceof ApiError ? err.message : "Could not load admin data."))
      .finally(() => setLoading(false));
    // query is applied on submit, not every keystroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, tab, inboxEntity, loadOverview, loadContent]);

  useEffect(() => {
    const section = SITE_CONTENT_SECTIONS.find((item) => item.key === contentKey);
    const saved = contentMap[contentKey] ?? {};
    const effective = effectiveSectionContent(contentKey, saved);
    const values: Record<string, string> = {};
    for (const field of section?.fields ?? []) {
      values[field] = typeof effective[field] === "string" ? String(effective[field]) : "";
    }
    setContentValues(values);
    setContentInitial(values);
    setContentVisible(effective.visible !== false);
  }, [contentKey, contentMap]);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 3500);
  };

  const runAction = async (id: string, action: () => Promise<void>, message: string) => {
    setBusyId(id);
    setError(null);
    try {
      await action();
      flash(message);
      if (tab === "overview") await loadOverview();
      else if (tab === "content") await loadContent();
      else await loadList();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "That action failed. Try again.");
    } finally {
      setBusyId(null);
    }
  };

  const toggle = (row: AdminRow, field: string) =>
    runAction(row.id, async () => {
      await patchAdminItemApi(entity, row.id, { [field]: !row[field] });
    }, "Saved.");

  const setField = (row: AdminRow, field: string, value: string) =>
    runAction(row.id, async () => {
      await patchAdminItemApi(entity, row.id, { [field]: value });
    }, "Saved.");

  const remove = (row: AdminRow) => {
    if (!window.confirm(`Delete “${labelFor(row)}”? This cannot be undone.`)) return;
    void runAction(row.id, async () => { await deleteAdminItemApi(entity, row.id); }, "Deleted.");
  };

  const submitCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Record<string, string | number> = { ...createValues };
    for (const field of CREATE_FIELDS[entity] ?? []) {
      if (field.numeric && payload[field.name] !== undefined && payload[field.name] !== "") {
        payload[field.name] = Number(payload[field.name]);
      }
    }
    await runAction("create", async () => {
      if (editingId) {
        await patchAdminItemApi(entity, editingId, payload);
      } else {
        await createAdminItemApi(entity, payload);
      }
      setCreateValues({});
      setCreateOpen(false);
      setEditingId(null);
    }, editingId ? "Saved. Changes are live on the site." : "Created. Review it in the list below.");
  };

  const startEdit = (row: AdminRow) => {
    const values: Record<string, string> = {};
    for (const field of CREATE_FIELDS[entity] ?? []) {
      const camel = field.name.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
      const value = row[field.name] ?? row[camel];
      values[field.name] = Array.isArray(value) ? value.join("\n") : typeof value === "string" || typeof value === "number" ? String(value) : "";
    }
    setCreateValues(values);
    setEditingId(row.id);
    setCreateOpen(true);
  };


  const uploadImageField = async (fieldName: string, file: File) => {
    setError(null);
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not read that image.");
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
      if (!blob) throw new Error("Could not compress that image.");
      const buffer = new Uint8Array(await blob.arrayBuffer());
      let binary = "";
      buffer.forEach((byte) => { binary += String.fromCharCode(byte); });
      const media = await uploadAdminImageApi("image/jpeg", btoa(binary), entity === "events" ? "event-flyer" : "portfolio-image");
      setCreateValues((values) => ({ ...values, [fieldName]: media.url }));
      flash("Image uploaded. Save the form to publish it.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Image upload failed.");
    }
  };

  const submitContent = async (event: React.FormEvent) => {
    event.preventDefault();
    const content: Record<string, unknown> = { visible: contentVisible };
    for (const [key, value] of Object.entries(contentValues)) {
      if (value.trim()) content[key] = value.trim();
    }
    await runAction("content", async () => { await saveSiteContentApi(contentKey, content); }, "Site content saved. It appears on the site within about a minute.");
  };

  const stats = useMemo(() => [
    { label: "Signed-up users", value: overview.users ?? 0, icon: Users },
    { label: "Builders", value: overview.builders ?? 0, icon: Users },
    { label: "Startups", value: overview.startups ?? 0, icon: Building2 },
    { label: "Pending startups", value: overview.pending_startups ?? 0, icon: Building2 },
    { label: "Stories published", value: overview.published_stories ?? 0, icon: Newspaper },
    { label: "Founder drops", value: overview.founder_drops ?? 0, icon: Clapperboard },
    { label: "Events", value: overview.events ?? 0, icon: CalendarDays },
    { label: "Portfolio projects", value: overview.portfolio_items ?? 0, icon: Clapperboard },
    { label: "Pending story submissions", value: overview.pending_story_submissions ?? 0, icon: FileText },
    { label: "Pending submissions", value: overview.pending_submissions ?? 0, icon: FileText },
    { label: "Contact messages", value: overview.contact_messages ?? 0, icon: Mail },
    { label: "Newsletter subscribers", value: overview.newsletter_subscribers ?? 0, icon: Mail },
    { label: "Content sections edited", value: overview.site_content_sections ?? 0, icon: Settings2 },
    { label: "Profile pictures stored", value: overview.media_assets ?? 0, icon: BarChart3 },
  ], [overview]);

  if (!authChecked) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 pt-[92px]">
        <p className="inline-flex items-center gap-2 text-sm text-white/70">
          <Loader2 className="h-4 w-4 animate-spin" /> Checking admin access…
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pt-[104px]">
        <div className="mx-auto max-w-2xl rounded-[2rem] bg-[#F6F1E7] px-6 py-12 text-[#12202F] sm:px-10">
          <p className="lens-eyebrow">Admin</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">Sign in to manage The Startup Lens</h1>
          <p className="mt-3 leading-relaxed text-[#3D5064]">Use an admin account, then return here.</p>
          <Link href="/login?redirect_uri=admin" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#12202F] px-6 py-3 text-sm font-semibold text-white">
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  if (user.role !== "admin") {
    return (
      <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pt-[104px]">
        <div className="mx-auto max-w-2xl rounded-[2rem] bg-[#F6F1E7] px-6 py-12 text-[#12202F] sm:px-10">
          <p className="lens-eyebrow">Admin</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">This account is not an admin</h1>
          <p className="mt-3 leading-relaxed text-[#3D5064]">
            You are signed in as {user.email}. Admin access is granted through the backend
            <span className="font-semibold"> ADMIN_EMAILS </span> setting. Add this email there, redeploy the
            backend, then sign in again.
          </p>
          <Link href="/dashboard" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#12202F] px-6 py-3 text-sm font-semibold text-white">
            Go to builder dashboard
          </Link>
        </div>
      </main>
    );
  }

  const createFields = CREATE_FIELDS[entity];

  return (
    <main className="min-h-screen px-3 pb-6 pt-[92px] text-white sm:px-5 sm:pt-[104px]">
      <div className="mx-auto w-full max-w-[1400px]">
        <header className="flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <p className="lens-eyebrow">The Startup Lens · Admin</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">Manage the platform</h1>
            <p className="mt-2 max-w-2xl text-white/65">
              Visitors, clicks, builders, startups, stories, drops, events, newsletter, inbox and page content — no code changes needed.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm">
            <p className="font-semibold">{user.displayName}</p>
            <p className="text-white/60">{user.email} · admin</p>
          </div>
        </header>

        <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto pb-4">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setTab(id); setCreateOpen(false); }}
              aria-pressed={tab === id}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors",
                tab === id ? "bg-[#BFE6FA] font-semibold text-[#12202F]" : "border border-white/12 bg-white/[0.04] text-white/75 hover:bg-white/[0.08] hover:text-white",
              )}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>

        {notice ? <p role="status" className="mb-4 rounded-2xl border border-emerald-300/30 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">{notice}</p> : null}
        {error ? <p role="alert" className="mb-4 rounded-2xl border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}
        {loading ? (
          <p className="inline-flex items-center gap-2 py-10 text-sm text-white/65">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </p>
        ) : null}

        {!loading && tab === "overview" ? (
          <section className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map(({ label, value, icon: Icon }) => (
                <div key={label} className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5">
                  <Icon className="h-5 w-5 text-sky-300" />
                  <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">{value}</p>
                  <p className="mt-1 text-sm text-white/60">{label}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-semibold">System status</h2>
                <p className="mt-1 text-sm text-white/60">Check API and database health after deploys.</p>
              </div>
              <a href={`${getApiBaseUrl()}/health`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-[#BFE6FA] px-4 py-2 text-sm font-semibold text-[#12202F]">
                Open API health
              </a>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <h2 className="text-lg font-semibold">Recent sign-ups</h2>
              <div className="mt-4 divide-y divide-white/[0.07]">
                {recentUsers.map((row) => (
                  <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <span className="font-medium">{labelFor(row)}</span>
                    <span className="text-white/55">{String(row.email)} · {String(row.role)}</span>
                  </div>
                ))}
                {recentUsers.length === 0 ? <p className="py-3 text-sm text-white/55">No users yet.</p> : null}
              </div>
            </div>
          </section>
        ) : null}

        {!loading && (ENTITY_TABS.includes(tab) || tab === "inbox") ? (
          <section className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4 sm:p-6">
            {tab === "inbox" ? (
              <div className="mb-4 flex flex-wrap gap-2">
                {INBOX_ENTITIES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={inboxEntity === item.id}
                    onClick={() => setInboxEntity(item.id)}
                    className={cn("min-h-11 rounded-full px-4 py-2 text-sm", inboxEntity === item.id ? "bg-[#BFE6FA] font-semibold text-[#12202F]" : "border border-white/12 text-white/75")}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}

            <form
              className="mb-5 flex flex-col gap-2 sm:flex-row"
              onSubmit={(event) => { event.preventDefault(); setLoading(true); loadList().catch((err) => setError(err instanceof ApiError ? err.message : "Search failed.")).finally(() => setLoading(false)); }}
            >
              <label className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className={cn(inputClass, "pl-10")} />
              </label>
              <button type="submit" className="min-h-11 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#12202F]">Search</button>
              {createFields && entity !== "builders" ? (
                <button type="button" onClick={() => { setEditingId(null); setCreateValues({}); setCreateOpen((open) => !open); }} className="min-h-11 rounded-full bg-[#BFE6FA] px-5 py-2.5 text-sm font-semibold text-[#12202F]">
                  {createOpen ? "Close form" : "Create new"}
                </button>
              ) : null}
            </form>

            {createOpen && createFields ? (
              <form onSubmit={submitCreate} className="mb-6 grid gap-3 rounded-[1.25rem] border border-white/10 bg-[#0A111D] p-4 sm:grid-cols-2 sm:p-5">
                {createFields.map((field) => (
                  <label key={field.name} className={cn("space-y-1.5 text-sm text-white/70", field.textarea && "sm:col-span-2")}>
                    <span>{field.label}{field.required ? " *" : ""}</span>
                    {field.textarea ? (
                      <textarea required={field.required} rows={4} value={createValues[field.name] ?? ""} onChange={(e) => setCreateValues({ ...createValues, [field.name]: e.target.value })} className={inputClass} />
                    ) : (
                      <input required={field.required} type={field.numeric ? "number" : "text"} inputMode={field.numeric ? "numeric" : undefined} value={createValues[field.name] ?? ""} onChange={(e) => setCreateValues({ ...createValues, [field.name]: e.target.value })} className={inputClass} />
                    )}
                    {field.image ? (
                      <span className="mt-2 flex flex-wrap items-center gap-3">
                        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-[#BFE6FA] px-4 py-2 text-sm font-semibold text-[#12202F]">
                          Upload image
                          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) void uploadImageField(field.name, file); e.target.value = ""; }} />
                        </label>
                        {createValues[field.name] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={createValues[field.name]} alt="Uploaded preview" className="h-16 w-24 rounded-xl object-cover" />
                        ) : <span className="text-xs text-white/50">No image yet — upload a flyer/picture or paste a URL above.</span>}
                      </span>
                    ) : null}
                  </label>
                ))}
                <div className="sm:col-span-2">
                  <button type="submit" disabled={busyId === "create"} className="min-h-11 rounded-full bg-[#BFE6FA] px-6 py-2.5 text-sm font-semibold text-[#12202F] disabled:opacity-60">
                    {busyId === "create" ? "Saving…" : editingId ? "Save changes" : "Create"}
                  </button>
                </div>
              </form>
            ) : null}

            <div className="divide-y divide-white/[0.07]">
              {items.map((row) => (
                <article key={row.id} className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">{labelFor(row)}</h3>
                    <p className="mt-0.5 truncate text-sm text-white/55">
                      {subFor(row)}
                      {row.status ? ` · ${String(row.status)}` : ""}
                      {row.role && entity === "users" ? ` · ${String(row.role)}` : ""}
                      {row.created_at ? ` · ${new Date(String(row.created_at)).toLocaleDateString()}` : ""}
                    </p>
                    {typeof row.subject === "string" && row.subject ? <p className="mt-2 text-sm font-semibold text-white/85">Subject: {row.subject}</p> : null}
                    {typeof row.message === "string" ? <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/70">{row.message}</p> : null}
                    {typeof row.description === "string" && entity === "submissions" ? <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/70">{row.description}</p> : null}
                    {entity === "story-submissions" ? (
                      <div className="mt-2 max-w-3xl space-y-2 text-sm leading-relaxed text-white/70">
                        <p>{String(row.author_name ?? "")} · {String(row.contact_email ?? "")}{row.founder_name ? ` · Founder: ${String(row.founder_name)}` : ""}{row.startup_name ? ` · ${String(row.startup_name)}` : ""}{row.city ? ` · ${String(row.city)}` : ""}{row.country ? `, ${String(row.country)}` : ""}</p>
                        {row.excerpt ? <p className="text-white/85">{String(row.excerpt)}</p> : null}
                        <details>
                          <summary className="min-h-11 cursor-pointer py-2 font-medium text-sky-200">Read full submitted story</summary>
                          <p className="whitespace-pre-wrap">{String(row.body ?? "")}</p>
                        </details>
                        <p className="flex flex-wrap gap-3">
                          {row.video_url ? <a href={String(row.video_url)} target="_blank" rel="noreferrer" className="text-sky-200 underline">Watch submitted video</a> : null}
                          {row.source_url ? <a href={String(row.source_url)} target="_blank" rel="noreferrer" className="text-sky-200 underline">Source</a> : null}
                          {row.website_url ? <a href={String(row.website_url)} target="_blank" rel="noreferrer" className="text-sky-200 underline">Website</a> : null}
                          {row.cover_image_url ? <a href={String(row.cover_image_url)} target="_blank" rel="noreferrer" className="text-sky-200 underline">Cover image</a> : null}
                        </p>
                      </div>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {"featured" in row ? (
                      <button type="button" disabled={busyId === row.id} onClick={() => void toggle(row, "featured")} aria-pressed={Boolean(row.featured)} className={cn("min-h-11 rounded-full px-4 py-2 text-sm", row.featured ? "bg-[#BFE6FA] font-semibold text-[#12202F]" : "border border-white/12 text-white/75")}>
                        Featured
                      </button>
                    ) : null}
                    {"published" in row ? (
                      <button type="button" disabled={busyId === row.id} onClick={() => void toggle(row, "published")} aria-pressed={Boolean(row.published)} className={cn("min-h-11 rounded-full px-4 py-2 text-sm", row.published ? "bg-emerald-200 font-semibold text-emerald-950" : "border border-white/12 text-white/75")}>
                        {row.published ? "Published" : "Hidden"}
                      </button>
                    ) : null}
                    {entity === "startups" ? (
                      <select aria-label="Startup status" value={String(row.status ?? "pending")} disabled={busyId === row.id} onChange={(e) => void setField(row, "status", e.target.value)} className="min-h-11 rounded-full border border-white/12 bg-[#101D2E] px-3 py-2 text-sm">
                        <option value="pending">Pending</option>
                        <option value="published">Published</option>
                      </select>
                    ) : null}
                    {entity === "submissions" ? (
                      <select aria-label="Submission status" value={String(row.status ?? "pending")} disabled={busyId === row.id} onChange={(e) => void setField(row, "status", e.target.value)} className="min-h-11 rounded-full border border-white/12 bg-[#101D2E] px-3 py-2 text-sm">
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="approved">Approved</option>
                      </select>
                    ) : null}
                    {entity === "users" ? (
                      <select aria-label="User role" value={String(row.role ?? "builder")} disabled={busyId === row.id} onChange={(e) => void setField(row, "role", e.target.value)} className="min-h-11 rounded-full border border-white/12 bg-[#101D2E] px-3 py-2 text-sm">
                        <option value="builder">Builder</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : null}
                    {entity === "story-submissions" && !row.created_story_id ? (
                      <>
                        <button type="button" disabled={busyId === row.id} onClick={() => void runAction(row.id, async () => { await approveStorySubmissionApi(row.id, true); }, "Approved and published.")} className="min-h-11 rounded-full bg-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-950 disabled:opacity-60">
                          Approve &amp; publish
                        </button>
                        <button type="button" disabled={busyId === row.id} onClick={() => void runAction(row.id, async () => { await approveStorySubmissionApi(row.id, false); }, "Approved as draft. Find it in Stories.")} className="min-h-11 rounded-full border border-white/12 px-4 py-2 text-sm text-white/80 disabled:opacity-60">
                          Approve as draft
                        </button>
                        <select aria-label="Story submission status" value={String(row.status ?? "pending")} disabled={busyId === row.id} onChange={(e) => void setField(row, "status", e.target.value)} className="min-h-11 rounded-full border border-white/12 bg-[#101D2E] px-3 py-2 text-sm">
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </>
                    ) : null}
                    {entity === "story-submissions" && row.created_story_id ? (
                      <span className="inline-flex min-h-11 items-center rounded-full bg-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-950">Approved</span>
                    ) : null}
                    {CREATE_FIELDS[entity] ? (
                      <button type="button" onClick={() => startEdit(row)} className="min-h-11 rounded-full border border-white/12 px-4 py-2 text-sm text-white/80 hover:bg-white/[0.06]">
                        Edit
                      </button>
                    ) : null}
                    {typeof row.slug === "string" && ["stories", "startups", "founder-drops", "portfolio"].includes(entity) ? (
                      <Link href={`/${entity}/${row.slug}`} target="_blank" className="inline-flex min-h-11 items-center rounded-full border border-white/12 px-4 py-2 text-sm text-white/80 hover:bg-white/[0.06]">
                        View live
                      </Link>
                    ) : null}
                    {entity !== "users" ? (
                      <button type="button" disabled={busyId === row.id} onClick={() => remove(row)} aria-label={`Delete ${labelFor(row)}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-red-300/25 px-4 py-2 text-sm text-red-200 hover:bg-red-400/10">
                        <Trash2 className="h-4 w-4" /> Delete
                      </button>
                    ) : null}
                  </div>
                </article>
              ))}
              {items.length === 0 ? <p className="py-8 text-sm text-white/55">Nothing here yet.</p> : null}
            </div>
          </section>
        ) : null}

        {tab === "analytics" ? <AnalyticsAdmin /> : null}
        {tab === "newsletter" ? <NewsletterAdmin adminEmail={user.email} /> : null}

        {!loading && tab === "content" ? (
          <section className="grid gap-5 lg:grid-cols-[320px_1fr]">
            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
              <h2 className="px-2 text-lg font-semibold">Page sections</h2>
              <p className="px-2 pb-3 pt-1 text-sm text-white/55">Home, stories, builders, startups, services, events, community, team, contact and footer.</p>
              <div className="max-h-[65vh] space-y-1 overflow-y-auto pr-1">
                {SITE_CONTENT_SECTIONS.map((section) => (
                  <button
                    key={section.key}
                    type="button"
                    aria-pressed={contentKey === section.key}
                    onClick={() => setContentKey(section.key)}
                    className={cn("flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm", contentKey === section.key ? "bg-[#BFE6FA] font-semibold text-[#12202F]" : "text-white/75 hover:bg-white/[0.06]")}
                  >
                    <span>{section.label}</span>
                    {contentMap[section.key] ? <span className="text-xs opacity-70">Saved</span> : <span className="text-xs opacity-50">Default</span>}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={submitContent} className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6">
              <h2 className="text-xl font-semibold">{SITE_CONTENT_SECTIONS.find((s) => s.key === contentKey)?.label}</h2>
              <p className="mt-1 text-sm text-white/55">
                Fields show the wording currently live on the site. Edit and save to update it;
                changes appear within about a minute.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full border border-white/15 px-3 py-1 text-white/70">{contentMap[contentKey] ? "Saved content" : "Built-in default"}</span>
                {JSON.stringify(contentValues) !== JSON.stringify(contentInitial) ? <span className="rounded-full bg-amber-300/15 px-3 py-1 font-semibold text-amber-200">Unsaved changes</span> : null}
                <Link href={SITE_CONTENT_SECTIONS.find((s) => s.key === contentKey)?.preview ?? "/"} target="_blank" className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 text-white/80 hover:text-white">Preview page</Link>
              </div>
              <label className="mt-5 flex min-h-11 items-center gap-3 text-sm">
                <input type="checkbox" checked={contentVisible} onChange={(e) => setContentVisible(e.target.checked)} className="h-5 w-5 accent-sky-300" />
                Section visible
              </label>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {(SITE_CONTENT_SECTIONS.find((s) => s.key === contentKey)?.fields ?? []).map((field) => (
                  <label key={field} className={cn("space-y-1.5 text-sm text-white/70", ["subcopy", "description", "body", "blurb", "founderBio"].includes(field) && "sm:col-span-2")}>
                    <span className="capitalize">{field.replace(/([A-Z])/g, " $1")}</span>
                    {["subcopy", "description", "body", "blurb", "founderBio"].includes(field) ? (
                      <textarea rows={3} value={contentValues[field] ?? ""} onChange={(e) => setContentValues({ ...contentValues, [field]: e.target.value })} className={inputClass} />
                    ) : (
                      <input value={contentValues[field] ?? ""} onChange={(e) => setContentValues({ ...contentValues, [field]: e.target.value })} className={inputClass} />
                    )}
                  </label>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <button type="submit" disabled={busyId === "content"} className="min-h-11 rounded-full bg-[#BFE6FA] px-6 py-2.5 text-sm font-semibold text-[#12202F] disabled:opacity-60">
                  {busyId === "content" ? "Saving…" : "Save section"}
                </button>
                <button
                  type="button"
                  disabled={busyId === "content"}
                  onClick={() => { if (window.confirm("Reset this section to the built-in wording?")) void runAction("content", async () => { await resetSiteContentApi(contentKey); }, "Section reset."); }}
                  className="min-h-11 rounded-full border border-white/12 px-6 py-2.5 text-sm text-white/75"
                >
                  Reset to defaults
                </button>
              </div>
            </form>
          </section>
        ) : null}
      </div>
    </main>
  );
}
