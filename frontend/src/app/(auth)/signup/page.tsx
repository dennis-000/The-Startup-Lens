"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import AuthSplitLayout from "@/components/auth/AuthSplitLayout";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import {
  getApiErrorMessage,
  getFieldErrors,
  warmBackend,
} from "@/lib/api/client";
import {
  getCurrentUserApi,
  notifyAuthStateChanged,
  signupWithEmailApi,
} from "@/lib/api/auth";

const SECTORS = [
  "Fintech",
  "AI / Machine Learning",
  "Climate & CleanTech",
  "Hardware & IoT",
  "Logistics & Supply Chain",
  "HealthTech",
  "Student / Scrappy Project",
  "Other Technology",
];

export default function SignUpPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [sector, setSector] = useState(SECTORS[0]);
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [slow, setSlow] = useState(false);

  // Signed-in users cannot create a second account, so send them straight to
  // the dashboard workspace instead of showing the signup form.
  useEffect(() => {
    let active = true;

    (async () => {
      const user = await getCurrentUserApi();
      if (!active || !user) return;
      router.replace("/dashboard");
    })();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => { void warmBackend(); }, []);
  useEffect(() => {
    if (!loading && !googleLoading) { setSlow(false); return; }
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, [loading, googleLoading]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    setError(null);
    setErrorDetails([]);
    setFieldErrors({});

    if (!agreed) {
      setError("Please agree to the Terms of Service & Privacy Policy to continue.");
      return;
    }

    if (password.length < 10) {
      setError("Please check the highlighted fields.");
      setFieldErrors({ password: ["Password must be at least 10 characters long."] });
      return;
    }

    setLoading(true);

    try {
      const displayName = `${firstName} ${lastName}`.trim() || email.split("@")[0];
      await signupWithEmailApi({
        email: email.trim(),
        password,
        displayName,
      });
      notifyAuthStateChanged();
      try { window.sessionStorage.setItem("tsl-signup-sector", sector); } catch { /* private mode */ }
      router.push("/onboarding");
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(
          err,
          "Unable to reach the server. Please check your connection and try again.",
        ),
      );
      setFieldErrors(getFieldErrors(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = (message: string, details: string[] = []) => {
    setError(message);
    setErrorDetails(details);
    setFieldErrors({});
  };

  return (
    <AuthSplitLayout mode="signup">
      <div className="space-y-5">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-tsl-white">
            Create your <span className="lens-serif lens-highlight">account</span>
          </h2>
          <p className="text-xs sm:text-sm text-tsl-grey font-sans">
            Join the founding cohort documenting Ghana&apos;s builders first.
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-xl bg-red-500/10 border border-red-400/40 flex items-start space-x-2.5 text-xs text-red-300 font-sans">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <div>
              <span>{error}</span>
              {errorDetails.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-red-200">
                  {errorDetails.map((detail, index) => (
                    <li key={`${detail}-${index}`}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {slow && (loading || googleLoading) && (
          <p role="status" className="rounded-xl border border-sky-400/30 bg-sky-500/10 p-3.5 text-xs text-sky-200 font-sans">
            Waking the secure server… the first try can take up to a minute. Please keep this page open.
          </p>
        )}

        <form onSubmit={handleSignup} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="signup-first-name" className="text-[11px] font-sans tracking-[0.01em] text-tsl-white-soft font-semibold block">
                First name
              </label>
              <input
                id="signup-first-name"
                autoComplete="given-name"
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Kwame"
                className="w-full bg-tsl-black-soft hover:border-tsl-blue/50 border border-tsl-grey/40 focus:bg-tsl-black-soft min-h-11 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 transition-all font-sans"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="signup-last-name" className="text-[11px] font-sans tracking-[0.01em] text-tsl-white-soft font-semibold block">
                Last name
              </label>
              <input
                id="signup-last-name"
                autoComplete="family-name"
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Mensah"
                className="w-full bg-tsl-black-soft hover:border-tsl-blue/50 border border-tsl-grey/40 focus:bg-tsl-black-soft min-h-11 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 transition-all font-sans"
              />
            </div>
          </div>
          {fieldErrors.displayName?.map((message, index) => (
            <p key={`${message}-${index}`} className="text-xs text-red-400 font-sans">
              {message}
            </p>
          ))}

          <div className="space-y-1">
            <label htmlFor="signup-email" className="text-[11px] font-sans tracking-[0.01em] text-tsl-white-soft font-semibold block">
              Email address
            </label>
            <input
              id="signup-email"
              autoComplete="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@startup.africa"
              className="w-full bg-tsl-black-soft hover:border-tsl-blue/50 border border-tsl-grey/40 focus:bg-tsl-black-soft min-h-11 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 transition-all font-sans"
            />
            {fieldErrors.email?.map((message, index) => (
              <p key={`${message}-${index}`} className="text-xs text-red-400 font-sans">
                {message}
              </p>
            ))}
          </div>

          <div className="space-y-1">
            <label htmlFor="signup-sector" className="text-[11px] font-sans tracking-[0.01em] text-tsl-white-soft font-semibold block">
              WHAT ARE YOU BUILDING?
            </label>
            <select
              id="signup-sector"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="w-full bg-tsl-black-soft border border-tsl-grey/40 min-h-11 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-tsl-white focus:bg-tsl-black-soft focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 transition-all font-sans cursor-pointer"
            >
              {SECTORS.map((s) => (
                <option key={s} value={s} className="bg-tsl-surface text-tsl-white">
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="signup-password" className="text-[11px] font-sans tracking-[0.01em] text-tsl-white-soft font-semibold block">
              Password (min 10 chars)
            </label>
            <div className="relative">
              <input
                id="signup-password"
                autoComplete="new-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-tsl-black-soft hover:border-tsl-blue/50 border border-tsl-grey/40 focus:bg-tsl-black-soft min-h-11 rounded-xl px-3.5 py-2.5 pr-12 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 transition-all font-sans"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-tsl-grey hover:text-tsl-blue transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password?.map((message, index) => (
              <p key={`${message}-${index}`} className="text-xs text-red-400 font-sans">
                {message}
              </p>
            ))}
          </div>

          <div className="flex items-start space-x-2 pt-1">
            <input
              type="checkbox"
              id="terms"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-5 w-5 rounded border-tsl-grey/50 bg-tsl-black-soft text-tsl-blue focus:ring-tsl-blue focus:ring-offset-0 cursor-pointer accent-[#38BDF8]"
            />
            <label htmlFor="terms" className="text-xs text-tsl-white-soft font-sans leading-snug cursor-pointer select-none">
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-tsl-blue hover:underline">
                Terms of Service
              </Link>{" "}
              &amp;{" "}
              <Link href="/privacy" target="_blank" className="text-tsl-blue hover:underline">
                Privacy Policy
              </Link>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="group relative mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#BFE6FA] px-6 py-3.5 font-sans text-sm font-semibold text-[#12202F] transition-colors duration-300 hover:bg-white active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >

            {loading ? (
              <span className="relative z-10 flex items-center justify-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>{slow ? "Waking secure server…" : "Creating profile…"}</span>
              </span>
            ) : (
              <span className="relative z-10 flex items-center justify-center space-x-2">
                <span>Create builder profile</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
              </span>
            )}
          </button>
        </form>

        <div className="relative flex items-center justify-center my-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-tsl-surface-border" />
          </div>
          <span className="relative bg-tsl-surface px-3 text-[10px] font-sans tracking-[0.01em] text-tsl-grey">
            OR
          </span>
        </div>

        <GoogleSignInButton
          mode="signup"
          nextPath="/onboarding"
          disabled={loading || !agreed}
          disabledMessage={
            agreed
              ? undefined
              : "Please agree to the Terms of Service & Privacy Policy before signing up with Google."
          }
          onLoadingChange={setGoogleLoading}
          onError={handleGoogleError}
        />

        <div className="text-center pt-1">
          <span className="text-xs text-tsl-grey font-sans">Already building? </span>
          <Link
            href="/login"
            className="text-xs font-sans tracking-[0.01em] text-tsl-blue hover:text-tsl-white font-semibold transition-colors ml-1"
          >
            Sign In →
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
