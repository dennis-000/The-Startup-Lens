"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3, Eye, Loader2, MousePointerClick, Play, RefreshCw, Sparkles, Users,
} from "lucide-react";
import { ApiError } from "@/lib/api/client";
import {
  fetchAdminAnalyticsApi,
  type AdminAnalytics,
  type AnalyticsBreakdownItem,
  type AnalyticsRange,
  type AnalyticsSeriesPoint,
} from "@/lib/api/analytics";
import { cn } from "@/lib/utils";

const RANGES: { id: AnalyticsRange; label: string }[] = [
  { id: "24h", label: "24 hours" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
];

const number = (value: number) => new Intl.NumberFormat("en-GH").format(value);
const deltaText = (value: number) => `${value > 0 ? "+" : ""}${value}% vs previous period`;

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 sm:p-6", className)}>{children}</section>;
}

function Bars({ title, items, empty }: { title: string; items: AnalyticsBreakdownItem[]; empty: string }) {
  const max = Math.max(1, ...items.map((item) => item.count));
  return (
    <Card>
      <h3 className="text-lg font-semibold">{title}</h3>
      {items.length ? (
        <ul className="mt-5 space-y-4">
          {items.map((item) => (
            <li key={item.name}>
              <div className="flex items-start justify-between gap-3 text-sm">
                <span className="min-w-0 break-words font-medium text-white/85">{item.name}</span>
                <span className="shrink-0 text-white/55">{number(item.count)}{item.share !== undefined ? ` · ${item.share}%` : ""}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]" aria-hidden="true">
                <div className="h-full rounded-full bg-sky-300" style={{ width: `${Math.max(3, (item.count / max) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 text-sm leading-relaxed text-white/55">{empty}</p>}
    </Card>
  );
}

function TrendChart({ title, points }: { title: string; points: AnalyticsSeriesPoint[] }) {
  const max = Math.max(1, ...points.map((point) => point.pageviews));
  const width = 720;
  const height = 180;
  const step = points.length > 1 ? width / (points.length - 1) : width;
  const line = points.map((point, index) => `${index * step},${height - (point.pageviews / max) * (height - 24) - 8}`).join(" ");
  return (
    <Card className="lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-white/55">Page views over time. Bars show visitors; the line shows page views.</p>
        </div>
        <span className="rounded-full border border-white/12 px-3 py-1 text-xs text-white/65">Peak {number(max)} views</span>
      </div>
      {points.some((point) => point.pageviews > 0) ? (
        <div className="mt-6 overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}: page-view trend`} className="min-w-[560px] w-full">
            {[0.25, 0.5, 0.75, 1].map((ratio) => (
              <line key={ratio} x1="0" x2={width} y1={height - ratio * (height - 24) - 8} y2={height - ratio * (height - 24) - 8} stroke="rgba(255,255,255,0.08)" />
            ))}
            {points.map((point, index) => {
              const barHeight = (point.visitors / max) * (height - 24);
              return <rect key={point.start} x={index * step - 5} y={height - barHeight - 8} width="10" height={barHeight} rx="5" fill="rgba(125,211,252,0.28)" />;
            })}
            <polyline points={line} fill="none" stroke="#7DD3FC" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <div className="mt-2 flex justify-between text-xs text-white/45">
            <span>{points[0] ? new Date(points[0].start).toLocaleDateString("en-GH", { day: "numeric", month: "short" }) : ""}</span>
            <span>{points.at(-1) ? new Date(points.at(-1)!.start).toLocaleDateString("en-GH", { day: "numeric", month: "short" }) : ""}</span>
          </div>
        </div>
      ) : <p className="mt-5 text-sm text-white/55">No page views recorded in this period yet.</p>}
    </Card>
  );
}

export default function AnalyticsAdmin() {
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await fetchAdminAnalyticsApi(range));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load analytics.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { void load(); }, [load]);

  const kpis = useMemo(() => data ? [
    { label: "Visitors", value: number(data.summary.visitors), detail: deltaText(data.deltas.visitors), icon: Users },
    { label: "Sessions", value: number(data.summary.sessions), detail: deltaText(data.deltas.sessions), icon: BarChart3 },
    { label: "Page views", value: number(data.summary.pageviews), detail: deltaText(data.deltas.pageviews), icon: Eye },
    { label: "Clicks", value: number(data.summary.clicks), detail: `${data.summary.clickThroughRate}% click-through rate`, icon: MousePointerClick },
    { label: "Video plays", value: number(data.summary.videoPlays), detail: deltaText(data.deltas.videoPlays), icon: Play },
    { label: "Pages / session", value: String(data.summary.pagesPerSession), detail: `${number(data.live.visitors)} visitors in last 30 min`, icon: Sparkles },
  ] : [], [data]);

  return (
    <section className="space-y-5" aria-labelledby="analytics-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="analytics-heading" className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Website analytics</h2>
          <p className="mt-2 max-w-3xl leading-relaxed text-white/65">
            First-party, privacy-friendly measurement: anonymous visitors, page views, clicks,
            video plays, referrers, devices and conversions. No raw IP addresses, emails or full
            browser strings are stored.
          </p>
          {data?.trackingStartedAt ? (
            <p className="mt-2 text-sm text-white/50">
              Tracking data starts {new Date(data.trackingStartedAt).toLocaleString("en-GH")}. Earlier visits were not recorded here.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-white/12 bg-white/[0.04] p-1" aria-label="Analytics date range">
            {RANGES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={range === item.id}
                onClick={() => setRange(item.id)}
                className={cn("min-h-11 rounded-full px-3.5 py-2 text-sm font-medium transition", range === item.id ? "bg-[#BFE6FA] font-semibold text-[#12202F]" : "text-white/70 hover:text-white")}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => void load()} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-sm font-medium text-white/80 hover:bg-white/[0.06]">
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Refresh
          </button>
        </div>
      </div>

      {error ? <p role="alert" className="rounded-2xl border border-red-300/30 bg-red-400/10 px-4 py-3 text-sm text-red-100">{error}</p> : null}
      {loading && !data ? (
        <p className="inline-flex items-center gap-2 py-10 text-sm text-white/65"><Loader2 className="h-4 w-4 animate-spin" /> Loading analytics…</p>
      ) : null}

      {data && data.summary.pageviews === 0 && data.summary.clicks === 0 ? (
        <Card>
          <h3 className="text-xl font-semibold">Tracking starts now</h3>
          <p className="mt-2 max-w-3xl leading-relaxed text-white/65">
            No first-party analytics events have been recorded for this range yet. Once visitors
            browse the public site after this deploy, this dashboard will show visitors, clicks,
            Founder Drop plays, WhatsApp clicks, referrers, devices and conversion funnels here.
            Vercel Analytics remains available separately for aggregate page views.
          </p>
        </Card>
      ) : null}

      {data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {kpis.map(({ label, value, detail, icon: Icon }) => (
              <div key={label} className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5">
                <Icon className="h-5 w-5 text-sky-300" aria-hidden="true" />
                <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">{value}</p>
                <p className="mt-1 text-sm font-medium text-white/75">{label}</p>
                <p className="mt-1 text-sm text-white/50">{detail}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {[
              ["Today", data.today, `Yesterday: ${number(data.yesterday.visitors)} visitors · ${number(data.yesterday.pageviews)} views`],
              ["Last 7 days", data.last7Days, `Previous 7: ${number(data.previous7Days.visitors)} visitors · ${number(data.previous7Days.pageviews)} views`],
              ["Live-ish · last 30 min", { visitors: data.live.visitors, pageviews: data.live.pageviews, clicks: data.live.events }, "Events recorded in the last half hour"],
            ].map(([label, summary, detail]) => {
              const item = summary as { visitors: number; pageviews: number; clicks: number };
              return (
                <Card key={String(label)}>
                  <h3 className="font-semibold">{String(label)}</h3>
                  <p className="mt-3 text-2xl font-semibold">{number(item.visitors)} <span className="text-sm font-medium text-white/55">visitors</span></p>
                  <p className="mt-1 text-sm text-white/60">{number(item.pageviews)} page views · {number(item.clicks)} clicks/events</p>
                  <p className="mt-2 text-sm text-white/45">{String(detail)}</p>
                </Card>
              );
            })}
          </div>

          {data.insights.length ? (
            <Card>
              <h3 className="inline-flex items-center gap-2 text-lg font-semibold"><Sparkles className="h-5 w-5 text-amber-300" aria-hidden="true" /> Honest insights</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {data.insights.map((insight) => (
                  <div key={insight.title} className="rounded-3xl border border-white/10 bg-[#0D1A2E] p-4">
                    <p className="font-semibold text-sky-200">{insight.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-white/65">{insight.detail}</p>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          <div className="grid gap-5 lg:grid-cols-2">
            <TrendChart title={range === "24h" ? "Hourly trend" : "Daily trend"} points={data.series} />
            <TrendChart title="30-day trend" points={data.thirtyDayTrend} />
            <Bars title="Top pages" items={data.topPages} empty="Page views will appear here." />
            <Bars title="Top clicks" items={data.topClicks} empty="CTA, nav, social and card clicks will appear here." />
            <Bars title="Top click targets" items={data.topClickTargets} empty="Clicked destinations will appear here." />
            <Bars title="Top referrers" items={data.topReferrers} empty="Referring sites will appear here." />
            <Bars title="Devices" items={data.devices} empty="Device split will appear here." />
            <Bars title="Browsers" items={data.browsers} empty="Browser split will appear here." />
            <Bars title="Operating systems" items={data.operatingSystems} empty="Operating-system split will appear here." />
            <Bars title="Countries" items={data.countries} empty="Country appears only when the hosting edge provides it; it is never guessed." />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <h3 className="text-lg font-semibold">Conversion funnel</h3>
              <ol className="mt-5 space-y-3">
                {data.funnel.map((step) => (
                  <li key={step.label} className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
                    <span className="font-medium text-white/85">{step.label}</span>
                    <span className="text-right">
                      <strong className="block text-lg">{number(step.count)}</strong>
                      <span className="text-xs text-white/50">
                        {step.conversionFromPrevious === null ? "Starting point" : `${step.conversionFromPrevious}% from previous`}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-sm leading-relaxed text-white/50">
                Confirmed subscribers, story submissions and builder sign-ups come from the real
                database for the selected range; clicks and plays come from first-party analytics.
              </p>
            </Card>

            <Card>
              <h3 className="text-lg font-semibold">Content leaderboard</h3>
              {data.contentLeaderboard.length ? (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead className="text-white/50"><tr><th className="pb-3 font-medium">Content</th><th className="pb-3 font-medium">Views</th><th className="pb-3 font-medium">Video plays</th></tr></thead>
                    <tbody className="divide-y divide-white/[0.07]">
                      {data.contentLeaderboard.map((item) => (
                        <tr key={item.path}>
                          <td className="break-all py-3 pr-4 font-medium text-white/85">{item.path}</td>
                          <td className="py-3 pr-4">{number(item.views)}</td>
                          <td className="py-3">{number(item.videoPlays)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="mt-4 text-sm text-white/55">Story, Founder Drop, startup, event and builder detail views will rank here.</p>}
            </Card>
          </div>

          <Card>
            <h3 className="text-lg font-semibold">Recent activity</h3>
            {data.recentEvents.length ? (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="text-white/50">
                    <tr><th className="pb-3 font-medium">Time</th><th className="pb-3 font-medium">Event</th><th className="pb-3 font-medium">Page</th><th className="pb-3 font-medium">Label / target</th><th className="pb-3 font-medium">Device</th><th className="pb-3 font-medium">Referrer</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.07]">
                    {data.recentEvents.map((event, index) => (
                      <tr key={`${event.createdAt}-${index}`}>
                        <td className="whitespace-nowrap py-3 pr-4 text-white/60">{new Date(event.createdAt).toLocaleString("en-GH")}</td>
                        <td className="py-3 pr-4 font-medium">{event.eventType.replaceAll("_", " ")}</td>
                        <td className="break-all py-3 pr-4 text-white/75">{event.path}</td>
                        <td className="break-words py-3 pr-4 text-white/75">{event.label || event.target || "—"}</td>
                        <td className="py-3 pr-4 text-white/60">{event.deviceType} · {event.browser}{event.countryCode ? ` · ${event.countryCode}` : ""}</td>
                        <td className="py-3 text-white/60">{event.referrerHost || "Direct / unknown"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="mt-4 text-sm text-white/55">Recent anonymous events will appear here after visitors browse the site.</p>}
          </Card>
        </>
      ) : null}
    </section>
  );
}
