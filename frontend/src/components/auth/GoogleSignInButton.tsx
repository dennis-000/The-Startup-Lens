"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { Loader2 } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import {
  loginWithGoogleApi,
  notifyAuthStateChanged,
  type PublicUser,
} from "@/lib/api/auth";

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode: "popup";
    auto_select: false;
    cancel_on_tap_outside: true;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type: "standard";
      theme: "filled_black";
      size: "large";
      text: "signin_with" | "signup_with";
      shape: "pill";
      logo_alignment: "left";
      width: number;
    },
  ) => void;
};

declare global {
  interface Window {
    google?: {
      accounts: {
        id: GoogleAccountsId;
      };
    };
  }
}

type GoogleSignInButtonProps = {
  mode: "login" | "signup";
  disabled?: boolean;
  disabledMessage?: string;
  onAuthenticated: (user: PublicUser) => void;
  onError: (message: string) => void;
  onLoadingChange?: (loading: boolean) => void;
};

function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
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
}

function googleErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === "GOOGLE_AUTH_NOT_CONFIGURED") {
      return "Google sign-in is not configured on the server yet. Please use email for now.";
    }
    if (error.code === "GOOGLE_EMAIL_NOT_VERIFIED") {
      return "Your Google account email is not verified. Verify it with Google, then try again.";
    }
    if (error.code === "INVALID_GOOGLE_TOKEN") {
      return "Google could not verify that sign-in. Please try again.";
    }
    if (error.code === "GOOGLE_AUTH_UNAVAILABLE") {
      return "Google sign-in is temporarily unavailable. Please try again shortly.";
    }
    return error.message;
  }

  return "Unable to reach the backend server. Please check the API connection and try again.";
}

export default function GoogleSignInButton({
  mode,
  disabled = false,
  disabledMessage,
  onAuthenticated,
  onError,
  onLoadingChange,
}: GoogleSignInButtonProps) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();
  const buttonRef = useRef<HTMLDivElement>(null);
  const authenticatingRef = useRef(false);
  const callbacksRef = useRef({ onAuthenticated, onError, onLoadingChange });
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);
  const [scriptAttempt, setScriptAttempt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    callbacksRef.current = { onAuthenticated, onError, onLoadingChange };
  }, [onAuthenticated, onError, onLoadingChange]);

  // If Google's script never arrives (slow network / blocked), fail visibly
  // with a retry instead of an eternal "Loading Google…".
  useEffect(() => {
    if (scriptReady || scriptFailed || disabled || !clientId) return;
    const t = setTimeout(() => setScriptFailed(true), 15000);
    return () => clearTimeout(t);
  }, [scriptReady, scriptFailed, disabled, clientId, scriptAttempt]);

  const setAuthLoading = useCallback((nextLoading: boolean) => {
    setLoading(nextLoading);
    callbacksRef.current.onLoadingChange?.(nextLoading);
  }, []);

  const handleCredential = useCallback(
    async (response: GoogleCredentialResponse) => {
      if (authenticatingRef.current) return;

      if (!response.credential) {
        callbacksRef.current.onError(
          "Google did not return a sign-in credential. Please try again.",
        );
        return;
      }

      authenticatingRef.current = true;
      setWaiting(false);
      setAuthLoading(true);

      try {
        const user = await loginWithGoogleApi(response.credential);
        notifyAuthStateChanged();
        callbacksRef.current.onAuthenticated(user);
      } catch (error) {
        callbacksRef.current.onError(googleErrorMessage(error));
      } finally {
        authenticatingRef.current = false;
        setAuthLoading(false);
      }
    },
    [setAuthLoading],
  );

  useEffect(() => {
    if (!clientId || disabled || !scriptReady || !buttonRef.current) return;

    const google = window.google;
    if (!google) return;

    const container = buttonRef.current;
    container.replaceChildren();

    google.accounts.id.initialize({
      client_id: clientId,
      callback: handleCredential,
      ux_mode: "popup",
      auto_select: false,
      cancel_on_tap_outside: true,
    });
    google.accounts.id.renderButton(container, {
      type: "standard",
      theme: "filled_black",
      size: "large",
      text: mode === "signup" ? "signup_with" : "signin_with",
      shape: "pill",
      logo_alignment: "left",
      // Google caps its rendered button at 400px. Centering that button keeps
      // the official account picker while matching the auth card layout.
      width: Math.min(container.clientWidth || 400, 400),
    });
  }, [clientId, disabled, handleCredential, mode, scriptReady]);

  const label = mode === "signup" ? "Sign up with Google" : "Sign in with Google";

  if (!clientId || disabled || scriptFailed) {
    return (
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          if (!clientId) {
            onError(
              "Google sign-in is not configured yet. Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to the frontend and GOOGLE_CLIENT_ID to the backend.",
            );
          } else if (scriptFailed) {
            setScriptFailed(false);
            setScriptReady(false);
            setScriptAttempt((attempt) => attempt + 1);
          } else if (disabledMessage) {
            onError(disabledMessage);
          }
        }}
        className="group flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-tsl-surface-border px-4 py-3 font-sans text-sm font-medium text-tsl-white transition-colors duration-200 hover:border-tsl-blue/60 hover:bg-tsl-blue/10 active:scale-[0.99] disabled:opacity-60"
      >
        <GoogleIcon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <>
      <Script
        key={scriptAttempt}
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => setScriptFailed(true)}
      />
      <div className="relative flex min-h-11 w-full items-center justify-center">
        <div
          ref={buttonRef}
          aria-label={label}
          onClick={() => {
            // GIS gives no callback when the popup is closed. If focus
            // returns and no credential arrives shortly after, reset.
            setWaiting(true);
            const onFocus = () => {
              setTimeout(() => {
                if (!authenticatingRef.current) setWaiting(false);
              }, 1200);
              window.removeEventListener("focus", onFocus);
            };
            window.addEventListener("focus", onFocus);
            setTimeout(() => { setWaiting(false); window.removeEventListener("focus", onFocus); }, 120000);
          }}
          className={loading ? "pointer-events-none opacity-60" : undefined}
        />
        {!scriptReady && !loading && (
          <span className="pointer-events-none absolute inline-flex items-center gap-2 font-sans text-sm text-tsl-grey">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading Google…
          </span>
        )}
        {(loading || waiting) && (
          <span
            role="status"
            className="pointer-events-none absolute inline-flex items-center gap-2 rounded-full bg-tsl-surface px-3 py-1 font-sans text-xs text-tsl-white"
          >
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            {waiting && !loading ? "Waiting for Google…" : "Connecting Google…"}
          </span>
        )}
      </div>
    </>
  );
}
