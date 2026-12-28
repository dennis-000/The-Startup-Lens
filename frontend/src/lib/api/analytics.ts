import { apiFetch } from "./client";

export type AnalyticsRange = "24h" | "7d" | "30d" | "90d";

export interface AnalyticsSummary {
  visitors: number;
  sessions: number;
  pageviews: number;
  clicks: number;
  videoPlays: number;
  clickThroughRate: number;
  pagesPerSession: number;
}

export interface AnalyticsBreakdownItem { name: string; count: number; share?: number }
export interface AnalyticsSeriesPoint { start: string; visitors: number; pageviews: number; clicks: number }

export interface AdminAnalytics {
  range: AnalyticsRange;
  generatedAt: string;
  trackingStartedAt: string | null;
  summary: AnalyticsSummary;
  previousSummary: AnalyticsSummary;
  deltas: Record<"visitors" | "sessions" | "pageviews" | "clicks" | "videoPlays", number>;
  today: AnalyticsSummary;
  yesterday: AnalyticsSummary;
  last7Days: AnalyticsSummary;
  previous7Days: AnalyticsSummary;
  live: { visitors: number; pageviews: number; events: number };
  series: AnalyticsSeriesPoint[];
  thirtyDayTrend: AnalyticsSeriesPoint[];
  topPages: AnalyticsBreakdownItem[];
  topClicks: AnalyticsBreakdownItem[];
  topClickTargets: AnalyticsBreakdownItem[];
  topReferrers: AnalyticsBreakdownItem[];
  devices: AnalyticsBreakdownItem[];
  browsers: AnalyticsBreakdownItem[];
  operatingSystems: AnalyticsBreakdownItem[];
  countries: AnalyticsBreakdownItem[];
  funnel: { label: string; count: number; conversionFromPrevious: number | null }[];
  dbCounts: { confirmedSubscribers: number; storySubmissions: number; builderSignups: number; userSignups: number };
  contentLeaderboard: { path: string; views: number; videoPlays: number }[];
  insights: { title: string; detail: string }[];
  recentEvents: {
    eventType: string;
    path: string;
    label: string;
    target: string;
    referrerHost: string;
    deviceType: string;
    browser: string;
    countryCode: string | null;
    createdAt: string;
  }[];
}

export async function fetchAdminAnalyticsApi(range: AnalyticsRange): Promise<AdminAnalytics> {
  return apiFetch<AdminAnalytics>(`/admin/analytics?range=${range}`);
}
