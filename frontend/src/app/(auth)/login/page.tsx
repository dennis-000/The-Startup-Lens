"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import AuthSplitLayout from "@/components/auth/AuthSplitLayout";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import {
  getApiErrorMessage,
  getFieldErrors,
  warmBackend,
} from "@/lib/api/client";
import {
  getCurrentUserApi,
  loginWithEmailApi,
  notifyAuthStateChanged,
} from "@/lib/api/auth";

// Dashboard sends signed-out visitors here with redirect_uri=dash. Resolve
// that short alias, and only trust same-site relative paths from the query.
function resolvePostLoginPath(): string {
  if (typeof window === "undefined") return "/dashboard";

  const redirectUri = new URLSearchParams(window.location.search).get(
    "redirect_uri"
  );
  if (!redirectUri) return "/dashboard";
  if (redirectUri === "dash" || redirectUri === "/dashboard") {
    return "/dashboard";
  }
  if (redirectUri.startsWith("/") && !redirectUri.startsWith("//")) {
    return redirectUri;
  }
  return "/dashboard";
}

const GOOGLE_LOGIN_ERROR_MESSAGES: Record<string, string> = {
  google_sign_in_expired: "Google sign-in expired. Please try again.",
  google_access_denied: "Google sign-in was cancelled or denied.",
  google_sign_in_unavailable:
    "Google sign-in is temporarily unavailable. Please try again.",
  google_auth_failed: "Google sign-in could not be completed. Please try again.",
  google_email_unverified: "Your Google email is not verified.",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [slow, setSlow] = useState(false);
  const resetSent = false;

  // A signed-in builder should never land on the login form again; send them
  // to the dashboard or the route that originally asked them to sign in.
  useEffect(() => {
    let active = true;

    (async () => {
      const user = await getCurrentUserApi();
      if (!active || !user) return;
      router.replace(resolvePostLoginPath());
    })();

    return () => {
      active = false;
    };
  }, [router]);

  // The backend callback redirects failures here with error codes. Read them
  // once on mount, show the friendly message, and remove the query params so a
  // refresh does not replay the old error.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errorCode = params.get("error");
    if (!errorCode) return;

    setError(
      GOOGLE_LOGIN_ERROR_MESSAGES[errorCode] ??
        "Google sign-in could not be completed. Please try again.",
    );

    params.delete("error");
    params.delete("google_error");
    const query = params.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, []);

  useEffect(() => { void warmBackend(); }, []);
  useEffect(() => {
    if (!loading && !googleLoading) { setSlow(false); return; }
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, [loading, googleLoading]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || googleLoading) return;
    setError(null);
    setErrorDetails([]);
    setFieldErrors({});
    setLoading(true);

    try {
      await loginWithEmailApi({
        email: email.trim(),
        password,
      });
      notifyAuthStateChanged();
      router.push(resolvePostLoginPath());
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

  const handleForgotPassword = async () => {
    setError(
      "Password reset by email is not available yet. If you signed up with Google, use Google sign-in. Otherwise contact thestartuplens1@gmail.com from your account email and we will help you recover access."
    );
  };

  return (
    <AuthSplitLayout mode="login">
      <div className="space-y-6">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-tsl-white">
            Welcome <span className="lens-serif lens-highlight">back</span>
          </h2>
          <p className="text-xs sm:text-sm text-tsl-grey font-sans">
            Sign in to your builder profile and dashboard.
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

        {resetSent && (
          <div role="status" className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/40 flex items-start space-x-2.5 text-xs text-emerald-300 font-sans">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            <span>Password reset link sent to your email. Check your inbox!</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="text-[11px] font-sans tracking-[0.01em] text-tsl-white-soft font-semibold block">
              Email address
            </label>
            <input
              id="login-email"
              autoComplete="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@startup.africa"
              className="w-full bg-tsl-black-soft hover:border-tsl-blue/50 border border-tsl-grey/40 focus:bg-tsl-black-soft min-h-11 rounded-xl px-4 py-3 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 transition-all font-sans"
            />
            {fieldErrors.email?.map((message, index) => (
              <p key={`${message}-${index}`} className="text-xs text-red-400 font-sans">
                {message}
              </p>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="text-[11px] font-sans tracking-[0.01em] text-tsl-white-soft font-semibold block">
                Password
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-[11px] font-sans text-tsl-blue hover:underline transition-colors"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <input
                id="login-password"
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-tsl-black-soft hover:border-tsl-blue/50 border border-tsl-grey/40 focus:bg-tsl-black-soft min-h-11 rounded-xl px-4 py-3 pr-12 text-base sm:text-sm text-tsl-white placeholder:text-tsl-grey focus:outline-none focus:border-tsl-blue focus:ring-2 focus:ring-tsl-blue/40 transition-all font-sans"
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

          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-5 w-5 rounded border-tsl-grey/50 bg-tsl-black-soft text-tsl-blue focus:ring-tsl-blue focus:ring-offset-0 cursor-pointer accent-[#38BDF8]"
            />
            <label htmlFor="remember" className="text-xs text-tsl-white-soft font-sans cursor-pointer select-none">
              Remember this device for 30 days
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
                <span>{slow ? "Waking secure server…" : "Signing in…"}</span>
              </span>
            ) : (
              <span className="relative z-10 flex items-center justify-center space-x-2">
                <span>Sign in to the Lens</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
              </span>
            )}
          </button>
        </form>

        <div className="relative flex items-center justify-center my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-tsl-surface-border" />
          </div>
          <span className="relative bg-tsl-surface px-3 text-[10px] font-sans tracking-[0.01em] text-tsl-grey">
            OR
          </span>
        </div>

        <GoogleSignInButton
          mode="login"
          nextPath={resolvePostLoginPath()}
          disabled={loading}
          onLoadingChange={setGoogleLoading}
          onError={handleGoogleError}
        />

        <div className="text-center pt-2">
          <span className="text-xs text-tsl-grey font-sans">Need an account? </span>
          <Link
            href="/signup"
            className="text-xs font-sans tracking-[0.01em] text-tsl-blue hover:text-tsl-white font-semibold transition-colors ml-1"
          >
            Join The Lens →
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
