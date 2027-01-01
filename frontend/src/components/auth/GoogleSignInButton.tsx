"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { getApiErrorMessage, getFieldErrors } from "@/lib/api/client";
import { startGoogleOAuthApi } from "@/lib/api/auth";

type GoogleSignInButtonProps = {
  mode: "login" | "signup";
  nextPath: string;
  disabled?: boolean;
  disabledMessage?: string;
  onError: (message: string, details?: string[]) => void;
  onLoadingChange?: (loading: boolean) => void;
};

type ButtonPhase = "idle" | "requesting" | "redirecting";

const REDIRECT_DELAY_MS = 2000;
const BUTTON_BASE_CLASS =
  "group flex min-h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-tsl-surface-border px-4 py-3 font-sans text-sm font-medium text-tsl-white transition-colors duration-200 hover:border-tsl-blue/60 hover:bg-tsl-blue/10 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70";

const GoogleIcon = ({ className = "w-4 h-4" }: { className?: string }) => {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
};

const GOOGLE_ERROR_FALLBACK =
  "Unable to reach the server. Please check your connection and try again.";

const googleErrorMessage = (error: unknown): string => {
  return getApiErrorMessage(error, GOOGLE_ERROR_FALLBACK);
};

const googleErrorDetails = (error: unknown): string[] => {
  return getFieldErrors(error).google ?? [];
};

// Google auth is a server redirect flow: this button only asks our API for
// the Google authorization URL, shows a short redirect state, then leaves the
// page. Keeping Google's script out of the browser avoids account chip UI and
// keeps the OAuth client secret on the backend.
const GoogleSignInButton = ({
  mode,
  nextPath,
  disabled = false,
  disabledMessage,
  onError,
  onLoadingChange,
}: GoogleSignInButtonProps) => {
  const [phase, setPhase] = useState<ButtonPhase>("idle");
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbacksRef = useRef({ onError, onLoadingChange });

  useEffect(() => {
    callbacksRef.current = { onError, onLoadingChange };
  }, [onError, onLoadingChange]);

  useEffect(() => {
    return () => {
      // Leaving the page before the delay fires must not navigate later from
      // an unmounted auth page.
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleClick = async () => {
    if (phase !== "idle") return;

    if (disabled) {
      if (disabledMessage) callbacksRef.current.onError(disabledMessage);
      return;
    }

    setPhase("requesting");
    callbacksRef.current.onLoadingChange?.(true);

    try {
      const redirectUri = await startGoogleOAuthApi(nextPath);
      setPhase("redirecting");

      // Keep the redirecting state visible briefly so the button does not
      // appear to do nothing before the browser leaves the page.
      redirectTimerRef.current = setTimeout(() => {
        window.location.assign(redirectUri);
      }, REDIRECT_DELAY_MS);
    } catch (error) {
      callbacksRef.current.onError(
        googleErrorMessage(error),
        googleErrorDetails(error),
      );
      setPhase("idle");
      callbacksRef.current.onLoadingChange?.(false);
    }
  };

  const label = mode === "signup" ? "Sign up with Google" : "Sign in with Google";
  const loading = phase !== "idle";
  const buttonLabel =
    phase === "redirecting"
      ? "Redirecting you to Google..."
      : phase === "requesting"
        ? "Preparing Google sign-in..."
        : label;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      aria-busy={loading}
      className={BUTTON_BASE_CLASS}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <GoogleIcon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
      )}
      <span>{buttonLabel}</span>
    </button>
  );
};

export default GoogleSignInButton;
