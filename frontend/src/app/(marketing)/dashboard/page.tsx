"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import RouteLoading from "@/components/shared/loading/RouteLoading";
import DashboardHeader from "@/components/dashboard/header/components/DashboardHeader";
import DashboardStats from "@/components/dashboard/header/components/DashboardStats";
import DashboardTabs from "@/components/dashboard/tabs/components/DashboardTabs";
import OverviewTab from "@/components/dashboard/overview/components/OverviewTab";
import type { CompletionCheck } from "@/components/dashboard/overview/signal/components/SignalScoreCard";
import ProfileForm from "@/components/dashboard/profile/components/ProfileForm";
import StartupForm from "@/components/dashboard/startup/components/StartupForm";
import BuildLogsTab from "@/components/dashboard/logs/components/BuildLogsTab";
import type { BuildLogType } from "@/components/dashboard/logs/model/buildLog";
import SignOutDialog from "@/components/dashboard/sign-out/components/SignOutDialog";
import type { DashboardTab } from "@/components/dashboard/tabs/model/dashboardTabs";
import {
  getCurrentUserApi,
  logoutApi,
  deleteAccountApi,
  notifyAuthStateChanged,
} from "@/lib/api/auth";
import {
  createConnectionApi,
  createJourneyApi,
  createStartupApi,
  getBuilderJourneysApi,
  getMyBuilderApi,
  getMyBuilderMatchesApi,
  listConnectionsApi,
  updateMyBuilderApi,
  type BackendBuilder,
  type BackendConnection,
} from "@/lib/api/builders";
import type { Category, JourneyEntry, Stage } from "@/types";

const NOTICE_TIMEOUT_MS = 4000;
const TAB_CONTENT_OFFSET_PX = 14;
const TAB_CONTENT_TRANSITION_SECONDS = 0.28;
const TAB_EASE = [0.16, 1, 0.3, 1] as const;

// The dashboard depends on the session cookie and private builder payload, so
// it fetches through the credentialed API on the client instead of trying to
// pre-render personalized workspace data on the server.
const BuilderDashboardPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [profile, setProfile] = useState<BackendBuilder | null>(null);
  const [matches, setMatches] = useState<BackendBuilder[]>([]);
  const [connections, setConnections] = useState<BackendConnection[]>([]);
  const [logs, setLogs] = useState<JourneyEntry[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [signOutDialogOpen, setSignOutDialogOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [startupName, setStartupName] = useState("");
  const [startupTagline, setStartupTagline] = useState("");
  const [startupCategory, setStartupCategory] = useState<Category>("Fintech");
  const [startupStage, setStartupStage] = useState<Stage>("Idea");
  const [startupProblem, setStartupProblem] = useState("");
  const [startupSolution, setStartupSolution] = useState("");
  const [startupSubmitted, setStartupSubmitted] = useState(false);

  const [logTitle, setLogTitle] = useState("");
  const [logDescription, setLogDescription] = useState("");
  const [logType, setLogType] = useState<BuildLogType>("milestone");

  useEffect(() => {
    let active = true;

    (async () => {
      const user = await getCurrentUserApi();
      if (!active) return;

      // Preserve the intended destination in the query so signing back in lands
      // on the dashboard instead of the public homepage.
      if (!user) {
        router.replace("/login?redirect_uri=dash");
        return;
      }

      const builder = await getMyBuilderApi().catch(() => null);
      if (!active) return;

      // A signed-in account without a builder row still needs onboarding first.
      if (!builder) {
        router.replace("/onboarding");
        return;
      }

      setProfile(builder);
      setStartupName(builder.startupName || "");
      setStartupStage(builder.stage);

      // Fetch peer data together after the builder profile resolves because
      // journeys and matches both depend on the builder username.
      const [matchedBuilders, existingConnections, builderLogs] =
        await Promise.all([
          getMyBuilderMatchesApi(),
          listConnectionsApi(),
          getBuilderJourneysApi(builder.username),
        ]);

      if (!active) return;
      setMatches(matchedBuilders);
      setConnections(existingConnections);
      setLogs(builderLogs);
      setLoading(false);
    })();

    return () => {
      // Ignore late responses after navigation so redirects cannot be overwritten
      // by stale dashboard data.
      active = false;
    };
  }, [router]);

  const flashNotice = (message: string) => {
    setErrorNotice(null);
    setStatusNotice(message);
    setTimeout(() => setStatusNotice(null), NOTICE_TIMEOUT_MS);
  };

  const flashError = (message: string) => {
    setStatusNotice(null);
    setErrorNotice(message);
  };

  if (loading || !profile) {
    return <RouteLoading variant="profile" label="Loading builder dashboard" />;
  }

  const completionChecks: CompletionCheck[] = [
    { label: "Profile bio & location", done: Boolean(profile.bio && profile.city) },
    {
      label: "Skills & looking-for tags",
      done: profile.skills.length > 0 && profile.lookingFor.length > 0,
    },
    {
      label: "Startup submitted",
      done: startupSubmitted || profile.startupIds.length > 0,
    },
    { label: "First build log posted", done: logs.length > 0 },
  ];
  const completionPct = Math.round(
    (completionChecks.filter((item) => item.done).length /
      completionChecks.length) *
      100
  );

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await updateMyBuilderApi({
        displayName: profile.displayName,
        role: profile.role,
        bio: profile.bio,
        city: profile.city,
        country: profile.country,
        lookingFor: profile.lookingFor,
        avatarUrl: profile.avatarUrl || "",
      });
      // Replace local state with the API response so server-normalized fields
      // stay in sync with what other pages will render.
      setProfile(updated);
      flashNotice("Builder profile saved.");
    } catch (err) {
      flashError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStartup = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const created = await createStartupApi({
        name: startupName.trim(),
        tagline: startupTagline.trim(),
        description: `${startupProblem.trim()} — ${startupSolution.trim()}`,
        problem: startupProblem.trim(),
        solution: startupSolution.trim(),
        category: startupCategory,
        stage: startupStage,
        country: profile.country,
        city: profile.city,
        needsRightNow: profile.lookingFor,
      });
      // Append the new id instead of refetching the profile so the completion
      // checklist updates immediately after submission.
      setProfile((prev) =>
        prev ? { ...prev, startupIds: [...prev.startupIds, created.id] } : prev
      );
      setStartupSubmitted(true);
      flashNotice("Startup submitted for editorial review.");
    } catch (err) {
      flashError(
        err instanceof Error ? err.message : "Failed to submit startup."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePostLog = async (event: FormEvent) => {
    event.preventDefault();
    if (!logTitle.trim() || !logDescription.trim()) return;

    setSaving(true);
    try {
      const entry = await createJourneyApi({
        title: logTitle.trim(),
        description: logDescription.trim(),
        type: logType,
        // The backend expects a plain date here, matching the timeline entries
        // already returned by the public builder endpoints.
        date: new Date().toISOString().slice(0, 10),
      });
      // Prepend because the newest milestone should sit at the top of the list.
      setLogs((prev) => [entry, ...prev]);
      setLogTitle("");
      setLogDescription("");
      flashNotice("Build log published to your timeline.");
    } catch (err) {
      flashError(
        err instanceof Error ? err.message : "Failed to publish build log."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConnectPeer = async (username: string, name: string) => {
    try {
      const created = await createConnectionApi({
        toUsername: username,
        message: `Hey ${name}, I'm ${profile.displayName} building ${profile.startupName}. Would love to connect!`,
      });
      // Add the created connection immediately so the peer button switches to
      // Intro Sent without refetching the whole matches list.
      setConnections((prev) => [created, ...prev]);
      flashNotice(`Intro request sent to ${name}.`);
    } catch (err) {
      flashError(
        err instanceof Error ? err.message : "Could not send intro request."
      );
    }
  };

  const handleSignOutClick = () => {
    setSignOutDialogOpen(true);
  };

  const handleSignOutCancel = () => {
    setSignOutDialogOpen(false);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    // Clear the cookie before notifying the navbar and navigating away, or the
    // navbar could refetch a still-active session mid-redirect.
    await logoutApi().catch(() => undefined);
    notifyAuthStateChanged();
    router.replace("/");
  };

  return (
    <main className="lens-theme-dark min-h-screen pt-[92px] text-tsl-white sm:pt-[104px]">
      <div className="px-3 sm:px-5">
        <div className="lens-panel lens-panel-dark mx-auto w-full max-w-[1400px] px-6 pb-10 pt-10 sm:px-10 sm:pt-14 lg:px-16 xl:px-20">
          <DashboardHeader profile={profile} onSignOutClick={handleSignOutClick} />
          <DashboardStats
            completionPct={completionPct}
            logsCount={logs.length}
            connectionsCount={connections.length}
          />
        </div>
      </div>

      <section className="lens-panel lens-panel-light">
        <div className="mx-auto w-full max-w-[1400px] px-6 pb-16 pt-10 sm:px-10 sm:pb-20 sm:pt-14 lg:px-16 xl:px-20">
          <DashboardTabs
            activeTab={activeTab}
            logCount={logs.length}
            onTabChange={setActiveTab}
          />

          {(statusNotice || errorNotice) && (
            <div className="mt-6 space-y-3">
              {statusNotice && (
                <div className="flex items-center gap-2 rounded-2xl border border-tsl-blue/30 bg-tsl-blue/10 px-4 py-3 font-sans text-sm font-medium text-tsl-blue">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{statusNotice}</span>
                </div>
              )}

              {errorNotice && (
                <div
                  role="alert"
                  className="rounded-2xl border border-red-400/50 bg-red-500/10 px-4 py-3 font-sans text-sm font-medium text-red-700"
                >
                  {errorNotice}
                </div>
              )}
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: TAB_CONTENT_OFFSET_PX }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -TAB_CONTENT_OFFSET_PX }}
              transition={{
                duration: TAB_CONTENT_TRANSITION_SECONDS,
                ease: TAB_EASE,
              }}
              className="mt-8"
            >
              {activeTab === "overview" && (
                <OverviewTab
                  completionPct={completionPct}
                  completionChecks={completionChecks}
                  matches={matches}
                  connections={connections}
                  onSelectTab={setActiveTab}
                  onConnect={handleConnectPeer}
                />
              )}

              {activeTab === "profile" && (
                <ProfileForm
                  profile={profile}
                  saving={saving}
                  onProfileChange={setProfile}
                  onSubmit={handleSaveProfile}
                />
              )}

              {activeTab === "startup" && (
                <StartupForm
                  name={startupName}
                  tagline={startupTagline}
                  category={startupCategory}
                  stage={startupStage}
                  problem={startupProblem}
                  solution={startupSolution}
                  saving={saving}
                  onNameChange={setStartupName}
                  onTaglineChange={setStartupTagline}
                  onCategoryChange={setStartupCategory}
                  onStageChange={setStartupStage}
                  onProblemChange={setStartupProblem}
                  onSolutionChange={setStartupSolution}
                  onSubmit={handleSaveStartup}
                />
              )}

              {activeTab === "logs" && (
                <BuildLogsTab
                  logs={logs}
                  logType={logType}
                  logTitle={logTitle}
                  logDescription={logDescription}
                  saving={saving}
                  onLogTypeChange={setLogType}
                  onLogTitleChange={setLogTitle}
                  onLogDescriptionChange={setLogDescription}
                  onSubmit={handlePostLog}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <section className="px-3 pb-10 sm:px-5">
        <div className="mx-auto w-full max-w-[1400px] rounded-[2rem] border border-red-300/25 bg-red-500/[0.06] px-6 py-8 sm:px-10">
          <h2 className="font-display text-xl font-bold">Delete account</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
            Permanently delete your account, builder profile and stored profile picture. This cannot be undone.
          </p>
          <button
            type="button"
            className="mt-5 inline-flex min-h-11 items-center rounded-full border border-red-300/40 px-6 py-3 text-sm font-semibold text-red-200 hover:bg-red-500/10"
            onClick={async () => {
              if (!window.confirm("Delete your account and builder profile permanently?")) return;
              try {
                await deleteAccountApi();
                notifyAuthStateChanged();
                router.replace("/");
              } catch {
                flashError("Could not delete your account. Contact thestartuplens1@gmail.com and we will delete it for you.");
              }
            }}
          >
            Delete my account
          </button>
        </div>
      </section>

      <SignOutDialog
        open={signOutDialogOpen}
        busy={signingOut}
        onCancel={handleSignOutCancel}
        onConfirm={handleSignOut}
      />
    </main>
  );
};

export default BuilderDashboardPage;
