import type { Express } from "express";
import type pg from "pg";
import type { AuthConfig } from "../../config/auth/loadAuthConfig.js";
import { createAuthRoutes } from "../../modules/auth/routes/authRoutes.js";
import { createBuildersRoutes } from "../../modules/builders/routes/buildersRoutes.js";
import { createConnectionsRoutes } from "../../modules/connections/routes/connectionsRoutes.js";
import { createContactRoutes } from "../../modules/contact/routes/contactRoutes.js";
import { createEventsRoutes } from "../../modules/events/routes/eventsRoutes.js";
import { createFounderDropsRoutes } from "../../modules/founder-drops/routes/founderDropsRoutes.js";
import { createJourneysRoutes } from "../../modules/journeys/routes/journeysRoutes.js";
import { createStartupsRoutes } from "../../modules/startups/routes/startupsRoutes.js";
import { createStoriesRoutes } from "../../modules/stories/routes/storiesRoutes.js";
import { createSubmissionsRoutes } from "../../modules/submissions/routes/submissionsRoutes.js";
import { createStorySubmissionsRoutes } from "../../modules/story-submissions/storySubmissionsRoutes.js";
import { createNewsletterRoutes } from "../../modules/newsletter/routes.js";
import { createNewsletterAdminRoutes } from "../../modules/newsletter/adminRoutes.js";
import type { NewsletterDeps } from "../../modules/newsletter/service.js";
import { createMediaRoutes } from "../../modules/media/mediaRoutes.js";
import { createPortfolioRoutes } from "../../modules/portfolio/portfolioRoutes.js";
import { createAdminRoutes } from "../../modules/admin/adminRoutes.js";
import { createSiteContentRoutes } from "../../modules/site-content/siteContentRoutes.js";
import { createAnalyticsAdminRoutes, createAnalyticsRoutes } from "../../modules/analytics/analytics.js";

type RouteDeps = {
  pool: pg.Pool;
  auth: AuthConfig;
  newsletter: NewsletterDeps;
};

// Route registration stays in one place so createApp remains a composition root
// instead of growing into a long list of inline mounts.
export const registerRoutes = (app: Express, deps: RouteDeps): void => {
  app.use("/api/auth", createAuthRoutes(deps.pool, deps.auth));
  app.use("/api/builders", createBuildersRoutes(deps.pool, deps.auth));
  app.use("/api/startups", createStartupsRoutes(deps.pool, deps.auth));
  app.use("/api/journeys", createJourneysRoutes(deps.pool, deps.auth));
  app.use("/api/connections", createConnectionsRoutes(deps.pool, deps.auth));
  app.use("/api/stories", createStoriesRoutes(deps.pool));
  app.use("/api/founder-drops", createFounderDropsRoutes(deps.pool));
  app.use("/api/events", createEventsRoutes(deps.pool));
  app.use("/api/portfolio", createPortfolioRoutes(deps.pool));
  app.use("/api/submissions", createSubmissionsRoutes(deps.pool));
  app.use("/api/story-submissions", createStorySubmissionsRoutes(deps.pool));
  app.use("/api/contact", createContactRoutes(deps.pool));
  app.use("/api/newsletter", createNewsletterRoutes(deps.newsletter));
  app.use("/api/media", createMediaRoutes(deps.pool, deps.auth));
  app.use("/api/analytics", createAnalyticsRoutes(deps.pool, deps.auth));
  // Newsletter admin must mount before the generic /api/admin/:entity
  // routes so /api/admin/newsletter/* is not read as an entity name.
  app.use("/api/admin/analytics", createAnalyticsAdminRoutes(deps.pool, deps.auth));
  app.use(
    "/api/admin/newsletter",
    createNewsletterAdminRoutes(deps.pool, deps.auth, deps.newsletter),
  );
  app.use("/api/admin", createAdminRoutes(deps.pool, deps.auth));
  app.use("/api/site-content", createSiteContentRoutes(deps.pool, deps.auth));
};
