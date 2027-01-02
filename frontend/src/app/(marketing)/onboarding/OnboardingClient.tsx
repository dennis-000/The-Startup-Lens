"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Rocket, User } from "lucide-react";
import { getApiErrorMessage } from "@/lib/api/client";
import {
  createMyBuilderApi,
  LOOKING_FOR_OPTIONS,
} from "@/lib/api/builders";
import type { Stage } from "@/types";
import { cn } from "@/lib/utils";
import AvatarUpload from "@/components/shared/avatar/AvatarUpload";

const SKILL_SUGGESTIONS = [
  "Full-Stack Engineering",
  "AI / Machine Learning",
  "Product Design",
  "Hardware & IoT",
  "Fintech",
  "Growth & GTM",
  "Operations",
  "Mobile Apps",
];

const STAGES: Stage[] = ["Idea", "MVP", "Launched"];

const toUsername = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

interface OnboardingClientProps {
  initialDisplayName: string;
}

const OnboardingClient = ({ initialDisplayName }: OnboardingClientProps) => {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [username, setUsername] = useState(() => toUsername(initialDisplayName));
  const [role, setRole] = useState("Founder & Builder");
  const [country, setCountry] = useState("Ghana");
  const [city, setCity] = useState("Accra");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>(["Full-Stack Engineering"]);
  const [startupName, setStartupName] = useState("");
  const [stage, setStage] = useState<Stage>("Idea");
  const [lookingFor, setLookingFor] = useState<string[]>(["Feedback"]);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (
    list: string[],
    setList: (next: string[]) => void,
    item: string
  ) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);

    const cleanName = displayName.trim() || "New Builder";
    const cleanHandle =
      username
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") ||
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      "builder";

    try {
      await createMyBuilderApi({
        username: cleanHandle,
        displayName: cleanName,
        role: role.trim() || "Founder",
        bio:
          bio.trim() ||
          `Building ${startupName.trim() || "new products"} from ${city || country}.`,
        country: country.trim() || "Ghana",
        city: city.trim() || "Accra",
        avatarUrl,
        skills: skills.length > 0 ? skills : ["Product"],
        lookingFor: lookingFor.length > 0 ? lookingFor : ["Feedback"],
        startupName: startupName.trim() || "Independent builder",
        stage,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Could not save builder profile. Please try again.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen px-3 pb-3 pt-[92px] sm:px-5 sm:pb-5 sm:pt-[104px]">
      <div className="lens-panel lens-panel-dark mx-auto w-full max-w-3xl px-6 py-12 sm:px-10 sm:py-14">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="lens-eyebrow">
              Step {step} of 2 &middot; Builder Onboarding
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-tsl-white sm:text-4xl">
              {step === 1 ? "Set up your builder profile" : "What are you building?"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-2 w-8 rounded-full transition-colors",
                step === 1 ? "bg-tsl-blue" : "bg-tsl-blue/30"
              )}
            />
            <span
              className={cn(
                "h-2 w-8 rounded-full transition-colors",
                step === 2 ? "bg-tsl-blue" : "bg-tsl-surface-border"
              )}
            />
          </div>
        </div>

        <form
          onSubmit={handleFinish}
          className="rounded-[2rem] border border-tsl-surface-border bg-tsl-surface p-7 shadow-sm sm:p-10"
        >
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-xs text-red-300"
            >
              {error}
            </div>
          )}

          {step === 1 ? (
            <div className="space-y-5">
              <AvatarUpload name={displayName} value={avatarUrl} onChange={setAvatarUrl} />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="ob-name"
                    className="font-sans text-xs text-tsl-grey"
                  >
                    Full Name
                  </label>
                  <input
                    id="ob-name"
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your full name"
                    className="min-h-11 w-full rounded-xl border border-tsl-grey/40 bg-tsl-black-soft px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="ob-username"
                    className="font-sans text-xs text-tsl-grey"
                  >
                    Username (lowercase, hyphens)
                  </label>
                  <input
                    id="ob-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="your-username"
                    className="min-h-11 w-full rounded-xl border border-tsl-grey/40 bg-tsl-black-soft px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="ob-role"
                    className="font-sans text-xs text-tsl-grey"
                  >
                    Role
                  </label>
                  <input
                    id="ob-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Founder & CTO"
                    className="min-h-11 w-full rounded-xl border border-tsl-grey/40 bg-tsl-black-soft px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="ob-city"
                    className="font-sans text-xs text-tsl-grey"
                  >
                    City
                  </label>
                  <input
                    id="ob-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Accra"
                    className="min-h-11 w-full rounded-xl border border-tsl-grey/40 bg-tsl-black-soft px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="ob-country"
                    className="font-sans text-xs text-tsl-grey"
                  >
                    Country
                  </label>
                  <input
                    id="ob-country"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Ghana"
                    className="min-h-11 w-full rounded-xl border border-tsl-grey/40 bg-tsl-black-soft px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ob-bio"
                  className="font-sans text-xs text-tsl-grey"
                >
                  Short Bio (1&ndash;2 sentences)
                </label>
                <textarea
                  id="ob-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="What are you building or exploring right now?"
                  className="min-h-11 w-full rounded-xl border border-tsl-grey/40 bg-tsl-black-soft px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
                />
              </div>

              <div className="space-y-2">
                <span className="block font-sans text-xs text-tsl-grey">
                  Skills &amp; Focus Areas
                </span>
                <div className="flex flex-wrap gap-2">
                  {SKILL_SUGGESTIONS.map((skill) => {
                    const selected = skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleItem(skills, setSkills, skill)}
                          aria-pressed={selected}
                        className={cn(
                          "min-h-11 rounded-full px-3.5 py-1.5 font-sans text-xs transition-colors",
                          selected
                            ? "bg-tsl-blue text-tsl-black font-semibold"
                            : "border border-tsl-surface-border bg-tsl-black-soft text-tsl-grey hover:border-tsl-blue"
                        )}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tsl-blue px-6 py-3 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity hover:opacity-90"
                >
                  <span>Next: Your Build</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <label
                  htmlFor="ob-startup"
                  className="font-sans text-xs text-tsl-grey"
                >
                  Startup / Project Name
                </label>
                <input
                  id="ob-startup"
                  type="text"
                  value={startupName}
                  onChange={(e) => setStartupName(e.target.value)}
                  placeholder="e.g. Your startup name (or leave blank if exploring)"
                  className="min-h-11 w-full rounded-xl border border-tsl-grey/40 bg-tsl-black-soft px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:border-tsl-blue focus:outline-none focus:ring-2 focus:ring-tsl-blue/40"
                />
              </div>

              <div className="space-y-2">
                <span className="block font-sans text-xs text-tsl-grey">
                  Current Stage
                </span>
                <div className="grid grid-cols-3 gap-3">
                  {STAGES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStage(s)}
                          aria-pressed={stage === s}
                      className={cn(
                        "min-h-11 rounded-xl border py-3 font-display text-xs font-bold tracking-[0.01em] transition-colors",
                        stage === s
                          ? "border-tsl-blue bg-tsl-blue text-tsl-black"
                          : "border-tsl-surface-border bg-tsl-black-soft text-tsl-grey hover:border-tsl-blue"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block font-sans text-xs text-tsl-grey">
                  What are you looking for right now? (Matches you with peers)
                </span>
                <div className="flex flex-wrap gap-2">
                  {LOOKING_FOR_OPTIONS.map((tag) => {
                    const selected = lookingFor.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          toggleItem(lookingFor, setLookingFor, tag)
                        }
                        className={cn(
                          "min-h-11 rounded-full px-3.5 py-1.5 font-sans text-xs transition-colors",
                          selected
                            ? "bg-tsl-blue text-tsl-black font-semibold"
                            : "border border-tsl-surface-border bg-tsl-black-soft text-tsl-grey hover:border-tsl-blue"
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 font-sans text-xs text-tsl-grey hover:text-tsl-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-tsl-blue px-7 py-3.5 font-display text-xs font-bold tracking-[0.01em] text-tsl-black transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? (
                    <span>Saving...</span>
                  ) : (
                    <>
                      <Rocket className="h-4 w-4" />
                      <span>Enter Builder Dashboard</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        <div className="mt-6 flex items-center justify-center gap-6 font-sans text-[11px] text-tsl-grey">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-tsl-blue" />
            Editable anytime
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-tsl-blue" />
            Free for African builders
          </span>
        </div>
      </div>
    </main>
  );
};

export default OnboardingClient;
