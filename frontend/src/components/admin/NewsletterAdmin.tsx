"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Download, Eye, Loader2, Mail, RefreshCw, Search, Send, Sparkles, Trash2,
} from "lucide-react";
import { ApiError } from "@/lib/api/client";
import {
  createNewsletterCampaignApi,
  deleteNewsletterSubscriberApi,
  exportNewsletterSubscribersApi,
  fetchNewsletterCampaignsApi,
  fetchNewsletterStatusApi,
  fetchNewsletterSubscribersApi,
  generateNewsletterDigestApi,
  previewNewsletterCampaignApi,
  sendNewsletterCampaignApi,
  testNewsletterCampaignApi,
  updateNewsletterCampaignApi,
  type NewsletterCampaign,
  type NewsletterCampaignPreview,
  type NewsletterSetupStatus,
  type NewsletterSubscriber,
} from "@/lib/api/newsletter";
import { OFFICIAL_EMAIL } from "@/lib/site";
import { cn } from "@/lib/utils";

const inputClass =
  "min-h-11 w-full rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2.5 text-base text-white placeholder:text-white/40 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-300/30 sm:text-sm";
const primaryBtn =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-[#BFE6FA] px-5 py-2.5 text-sm font-semibold text-[#12202F] disabled:cursor-not-allowed disabled:opacity-60";
const ghostBtn =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-white/12 px-4 py-2.5 text-sm text-white/80 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-60";

const errorMessage = (err: unknown, fallback: string) =>
  err instanceof ApiError ? err.message : fallback;

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
};

const statusBadge = (status: string) =>
  cn(
    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
    status === "confirmed" || status === "active" || status === "sent"
      ? "bg-emerald-200 text-emerald-950"
      : status === "pending" || status === "draft" || status === "queued" || status === "sending" || status === "partial"
        ? "bg-amber-300/20 text-amber-100"
        : status === "unsubscribed" || status === "failed"
          ? "bg-red-400/15 text-red-200"
          : "bg-white/10 text-white/75"
  );

interface EditorState {
  id: string | null;
  subject: string;
  preheader: string;
  bodyText: string;
  bodyHtml: string;
  status: string;
}

const EMPTY_EDITOR: EditorState = {
  id: null, subject: "", preheader: "", bodyText: "", bodyHtml: "", status: "draft",
};

export default function NewsletterAdmin({ adminEmail }: { adminEmail?: string }) {
  const [setup, setSetup] = useState<NewsletterSetupStatus | null>(null);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [campaigns, setCampaigns] = useState<NewsletterCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editor, setEditor] = useState<EditorState>(EMPTY_EDITOR);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState<NewsletterCampaignPreview | null>(null);
  const [testEmail, setTestEmail] = useState(adminEmail ?? OFFICIAL_EMAIL);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 4500);
  };

  const loadAll = useCallback(async () => {
    const [status, subs, camps] = await Promise.all([
      fetchNewsletterStatusApi(),
      fetchNewsletterSubscribersApi(),
      fetchNewsletterCampaignsApi(),
    ]);
    setSetup(status);
    setSubscribers(subs);
    setCampaigns(camps);
  }, []);

  useEffect(() => {
    let active = true;
    loadAll()
      .catch((err) => { if (active) setError(errorMessage(err, "Could not load newsletter data.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadAll]);

  const run = async (key: string, action: () => Promise<void>, fallback: string) => {
    setBusy(key);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err, fallback));
    } finally {
      setBusy(null);
    }
  };

  const searchSubscribers = () =>
    run("search", async () => {
      setSubscribers(await fetchNewsletterSubscribersApi(query, statusFilter));
    }, "Subscriber search failed.");

  const exportSubscribers = () =>
    run("export", async () => {
      const blob = await exportNewsletterSubscribersApi();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `startup-lens-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      flash("Subscriber CSV downloaded.");
    }, "Export failed.");

  const removeSubscriber = (subscriber: NewsletterSubscriber) => {
    if (!window.confirm(`Delete subscriber ${subscriber.email}? This cannot be undone.`)) return;
    void run(`delete-${subscriber.id}`, async () => {
      await deleteNewsletterSubscriberApi(subscriber.id);
      setSubscribers((rows) => rows.filter((row) => row.id !== subscriber.id));
      flash(`Deleted ${subscriber.email}.`);
      fetchNewsletterStatusApi().then(setSetup).catch(() => undefined);
    }, "Could not delete that subscriber.");
  };

  const loadCampaign = (campaign: NewsletterCampaign) => {
    setEditor({
      id: campaign.id,
      subject: campaign.subject,
      preheader: campaign.preheader ?? "",
      bodyText: campaign.bodyText ?? "",
      bodyHtml: campaign.bodyHtml ?? "",
      status: campaign.status,
    });
    setDirty(false);
    setPreview(null);
  };

  const updateEditor = (patch: Partial<EditorState>) => {
    setEditor((current) => ({ ...current, ...patch }));
    setDirty(true);
  };

  /** Persist the editor as a draft; returns the campaign id. */
  const saveDraft = async (): Promise<string> => {
    if (!editor.subject.trim()) throw new Error("Add a subject before saving.");
    if (!editor.bodyText.trim() && !editor.bodyHtml.trim()) {
      throw new Error("Add the email body before saving.");
    }
    const input = {
      subject: editor.subject,
      preheader: editor.preheader,
      bodyText: editor.bodyText,
      bodyHtml: editor.bodyHtml,
    };
    const saved = editor.id
      ? await updateNewsletterCampaignApi(editor.id, input)
      : await createNewsletterCampaignApi(input);
    const id = saved.id || editor.id;
    if (!id) throw new Error("The API did not return a campaign id.");
    setEditor((current) => ({ ...current, id, status: saved.status || current.status }));
    setDirty(false);
    setCampaigns(await fetchNewsletterCampaignsApi());
    return id;
  };

  const ensureSaved = async (): Promise<string> => {
    if (editor.id && !dirty) return editor.id;
    return saveDraft();
  };

  const handleSaveDraft = () =>
    run("save", async () => {
      await saveDraft();
      flash("Draft saved.");
    }, "Could not save the draft.");

  const handleGenerateDigest = () =>
    run("digest", async () => {
      const result = await generateNewsletterDigestApi();
      const camps = await fetchNewsletterCampaignsApi();
      setCampaigns(camps);
      if (result.skipped) {
        flash(result.reason === "no_new_content"
          ? "No new stories, drops, startups or events since the last digest — nothing was created."
          : "Digest skipped: nothing new to send.");
        return;
      }
      const generated = result.campaign?.id
        ? camps.find((c) => c.id === result.campaign?.id) ?? result.campaign
        : camps.find((c) => c.status === "draft");
      if (generated) loadCampaign(generated);
      flash(result.duplicate
        ? "This week's digest already exists — opened it instead of creating a duplicate."
        : "Digest draft generated from the latest content. Review it before sending.");
    }, "Could not generate a digest draft.");

  const handlePreview = () =>
    run("preview", async () => {
      const id = await ensureSaved();
      setPreview(await previewNewsletterCampaignApi(id));
      flash("Preview updated below.");
    }, "Could not build a preview.");

  const handleTest = () =>
    run("test", async () => {
      if (!testEmail.trim()) throw new Error("Enter an email address for the test send.");
      const id = await ensureSaved();
      await testNewsletterCampaignApi(id, testEmail.trim());
      flash(`Test email sent to ${testEmail.trim()}.`);
    }, "Test send failed.");

  const handleSend = () => {
    const confirmedCount = setup?.confirmedSubscribers;
    const audience = confirmedCount !== undefined
      ? `${confirmedCount} confirmed subscriber${confirmedCount === 1 ? "" : "s"}`
      : "all confirmed subscribers";
    if (!window.confirm(
      `Send “${editor.subject || "this campaign"}” to ${audience}? Pending and unsubscribed addresses are excluded. Sending runs in batches — if deliveries remain queued, press send again to process the next batch.`
    )) return;
    void run("send", async () => {
      const id = await ensureSaved();
      await sendNewsletterCampaignApi(id);
      setEditor((current) => ({ ...current, status: "sent" }));
      setDirty(false);
      await loadAll();
      flash("Send batch processed. If deliveries are still queued, press send again for the next batch.");
    }, "Send failed. Check the setup status and try again.");
  };

  const extraDetails = setup
    ? Object.entries(setup.details).filter(
        ([key, value]) =>
          !/token|secret|key|password|credential/i.test(key) &&
          (typeof value === "string" || typeof value === "number" || typeof value === "boolean")
      )
    : [];

  if (loading) {
    return (
      <p className="inline-flex items-center gap-2 py-10 text-sm text-white/65">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading newsletter…
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {notice ? <p role="status" className="rounded-2xl border border-emerald-300/30 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">{notice}</p> : null}
      {error ? <p role="alert" className="rounded-2xl border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}

      {/* Setup status */}
      <section className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6" aria-labelledby="newsletter-setup-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="newsletter-setup-heading" className="flex items-center gap-2 text-lg font-semibold">
              <Mail className="h-5 w-5 text-sky-300" /> Email setup
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-white/60">
              Double opt-in is on: new signups stay pending until they click the
              confirmation link. Official sender should be {OFFICIAL_EMAIL}.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={statusBadge(setup?.configured ? "confirmed" : "failed")}>
              {setup?.configured ? "Configured" : "Not configured"}
            </span>
            <button type="button" onClick={() => void run("refresh", loadAll, "Refresh failed.")} disabled={busy !== null} className={ghostBtn}>
              <RefreshCw className={cn("h-4 w-4", busy === "refresh" && "animate-spin")} /> Refresh
            </button>
          </div>
        </div>

        {!setup?.configured ? (
          <p role="alert" className="mt-4 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
            Email sending does not look configured on the backend yet, so
            confirmation and campaign emails may not go out. Check the Gmail
            API settings on the backend, then refresh.
          </p>
        ) : null}
        {setup?.fromEmail && setup.fromEmail.toLowerCase() !== OFFICIAL_EMAIL ? (
          <p role="alert" className="mt-4 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
            Sender is {setup.fromEmail}, not the official {OFFICIAL_EMAIL}. Update
            the backend sender so subscribers recognise confirmation emails.
          </p>
        ) : null}

        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Provider", setup?.provider === "gmail-api" ? "Gmail API" : setup?.provider === "smtp" ? "SMTP" : setup?.provider ?? "—"],
            ["From", setup?.fromEmail ?? OFFICIAL_EMAIL],
            ["Reply-to", setup?.replyToEmail ?? "—"],
            ["Confirmed (active)", setup?.confirmedSubscribers ?? "—"],
            ["Pending confirmation", setup?.pendingSubscribers ?? "—"],
            ["Unsubscribed", setup?.unsubscribedSubscribers ?? "—"],
            ["Total subscribers", setup?.totalSubscribers ?? subscribers.length],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <dt className="text-white/55">{label}</dt>
              <dd className="mt-1 break-all font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {extraDetails.length ? (
          <details className="mt-4 text-sm text-white/65">
            <summary className="min-h-11 cursor-pointer py-2 font-medium text-sky-200">Setup details from the API</summary>
            <dl className="grid gap-2 sm:grid-cols-2">
              {extraDetails.map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4 rounded-xl bg-white/[0.03] px-3 py-2">
                  <dt className="break-all">{key}</dt>
                  <dd className="break-all font-medium text-white">{String(value)}</dd>
                </div>
              ))}
            </dl>
          </details>
        ) : null}
      </section>

      {/* Subscribers */}
      <section className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6" aria-labelledby="newsletter-subscribers-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="newsletter-subscribers-heading" className="text-lg font-semibold">
            Subscribers <span className="text-white/50">({subscribers.length} shown)</span>
          </h2>
          <button type="button" onClick={() => void exportSubscribers()} disabled={busy !== null} className={primaryBtn}>
            {busy === "export" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export CSV
          </button>
        </div>

        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => { event.preventDefault(); void searchSubscribers(); }}
        >
          <label className="relative flex-1">
            <span className="sr-only">Search subscribers by email or name</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search email or name…" className={cn(inputClass, "pl-10")} />
          </label>
          <label>
            <span className="sr-only">Filter by status</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={cn(inputClass, "sm:w-48")}>
              <option value="">All statuses</option>
              <option value="active">Confirmed (active)</option>
              <option value="pending">Pending</option>
              <option value="unsubscribed">Unsubscribed</option>
            </select>
          </label>
          <button type="submit" disabled={busy !== null} className={ghostBtn}>
            {busy === "search" ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Search
          </button>
        </form>

        <div className="mt-2 divide-y divide-white/[0.07]">
          {subscribers.map((subscriber) => (
            <article key={subscriber.id || subscriber.email} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  <span className="break-all">{subscriber.email}</span>
                  <span className={statusBadge(subscriber.status)}>{subscriber.status}</span>
                </p>
                <p className="mt-1 text-sm text-white/55">
                  {[subscriber.name, subscriber.source ? `via ${subscriber.source}` : null,
                    subscriber.confirmedAt ? `confirmed ${formatDate(subscriber.confirmedAt)}` : null,
                    subscriber.createdAt ? `signed up ${formatDate(subscriber.createdAt)}` : null]
                    .filter(Boolean).join(" · ") || "—"}
                </p>
              </div>
              <button
                type="button"
                disabled={busy !== null || !subscriber.id}
                onClick={() => removeSubscriber(subscriber)}
                aria-label={`Delete subscriber ${subscriber.email}`}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-full border border-red-300/25 px-4 py-2 text-sm text-red-200 hover:bg-red-400/10 disabled:opacity-60 sm:self-center"
              >
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </article>
          ))}
          {subscribers.length === 0 ? (
            <p className="py-8 text-sm text-white/55">No subscribers match. New signups appear here as pending until they confirm by email.</p>
          ) : null}
        </div>
      </section>

      {/* Campaign compose */}
      <section className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6" aria-labelledby="newsletter-compose-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="newsletter-compose-heading" className="text-lg font-semibold">
              {editor.id ? "Campaign" : "New campaign"}
              {editor.id ? <span className={cn(statusBadge(editor.status), "ml-3 align-middle")}>{editor.status}</span> : null}
              {dirty ? <span className="ml-2 rounded-full bg-amber-300/15 px-2.5 py-1 text-xs font-semibold text-amber-200">Unsaved changes</span> : null}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-white/60">
              Compose, save a draft, preview, send yourself a test, then send to
              confirmed subscribers only. Or generate a digest draft from the
              latest stories, drops and events.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void handleGenerateDigest()} disabled={busy !== null} className={ghostBtn}>
              {busy === "digest" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate digest
            </button>
            <button type="button" onClick={() => { setEditor(EMPTY_EDITOR); setDirty(false); setPreview(null); }} disabled={busy !== null} className={ghostBtn}>
              New campaign
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4">
          <label className="space-y-1.5 text-sm text-white/70">
            <span>Subject *</span>
            <input value={editor.subject} onChange={(e) => updateEditor({ subject: e.target.value })} placeholder="e.g. This week on the Lens: …" className={inputClass} />
          </label>
          <label className="space-y-1.5 text-sm text-white/70">
            <span>Preheader (inbox preview text)</span>
            <input value={editor.preheader} onChange={(e) => updateEditor({ preheader: e.target.value })} placeholder="One line that sells the open…" className={inputClass} />
          </label>
          <label className="space-y-1.5 text-sm text-white/70">
            <span>Email body (plain text) *</span>
            <textarea value={editor.bodyText} onChange={(e) => updateEditor({ bodyText: e.target.value })} rows={12} placeholder={"Hi {{name}},\n\nThis week…"} className={inputClass} />
          </label>
          <details>
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-sky-200">
              Optional HTML body (overrides plain-text rendering if the backend supports it)
            </summary>
            <label className="mt-2 block space-y-1.5 text-sm text-white/70">
              <span className="sr-only">HTML body</span>
              <textarea value={editor.bodyHtml} onChange={(e) => updateEditor({ bodyHtml: e.target.value })} rows={8} placeholder="<p>Hi…</p>" className={cn(inputClass, "font-mono text-xs")} />
            </label>
          </details>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.08] pt-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void handleSaveDraft()} disabled={busy !== null} className={primaryBtn}>
              {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save draft
            </button>
            <button type="button" onClick={() => void handlePreview()} disabled={busy !== null} className={ghostBtn}>
              {busy === "preview" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />} Preview
            </button>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="space-y-1.5 text-sm text-white/70">
              <span>Test recipient</span>
              <input type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} className={cn(inputClass, "sm:w-64")} />
            </label>
            <button type="button" onClick={() => void handleTest()} disabled={busy !== null} className={ghostBtn}>
              {busy === "test" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send test
            </button>
            <button
              type="button"
              onClick={handleSend}
              disabled={busy !== null || editor.status === "sent"}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-200 px-5 py-2.5 text-sm font-semibold text-emerald-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy === "send" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {editor.status === "sent" ? "Already sent" : ["queued", "sending", "partial"].includes(editor.status) ? "Send next batch" : "Send to confirmed"}
            </button>
          </div>
        </div>

        {preview ? (
          <div className="mt-6 space-y-3">
            <h3 className="text-base font-semibold">Preview</h3>
            <p className="text-sm text-white/60">
              Subject: <span className="font-medium text-white">{preview.subject ?? editor.subject}</span>
              {preview.preheader ?? editor.preheader ? <> · Preheader: {preview.preheader ?? editor.preheader}</> : null}
            </p>
            {preview.html ? (
              <iframe
                title="Campaign email preview"
                sandbox=""
                srcDoc={preview.html}
                className="h-[520px] w-full rounded-2xl border border-white/10 bg-white"
              />
            ) : preview.text ? (
              <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-[#0A111D] p-5 font-sans text-sm leading-relaxed text-white/85">{preview.text}</pre>
            ) : (
              <p className="text-sm text-white/55">The API returned an empty preview.</p>
            )}
          </div>
        ) : null}
      </section>

      {/* History */}
      <section className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6" aria-labelledby="newsletter-history-heading">
        <h2 id="newsletter-history-heading" className="text-lg font-semibold">Campaign history</h2>
        <div className="mt-2 divide-y divide-white/[0.07]">
          {campaigns.map((campaign) => (
            <article key={campaign.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  <span>{campaign.subject}</span>
                  <span className={statusBadge(campaign.status)}>{campaign.status}</span>
                </p>
                <p className="mt-1 text-sm text-white/55">
                  {[
                    campaign.sentAt ? `sent ${formatDate(campaign.sentAt)}` : campaign.createdAt ? `created ${formatDate(campaign.createdAt)}` : null,
                    campaign.sentCount !== undefined ? `${campaign.sentCount} sent` : null,
                    campaign.recipientCount !== undefined ? `${campaign.recipientCount} recipients` : null,
                  ].filter(Boolean).join(" · ") || "—"}
                </p>
              </div>
              <button type="button" onClick={() => loadCampaign(campaign)} className={cn(ghostBtn, "shrink-0 self-start sm:self-center")}>
                {campaign.status === "draft" ? "Open draft" : "View"}
              </button>
            </article>
          ))}
          {campaigns.length === 0 ? (
            <p className="py-8 text-sm text-white/55">No campaigns yet. Compose one above or generate a digest draft.</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
