"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { getApiErrorMessage, getFieldErrors } from "@/lib/api/client";
import { createConnectionApi } from "@/lib/api/builders";

interface ConnectButtonProps {
  username: string;
  name: string;
  signedIn: boolean;
}

// The signed-in flag comes from the server layout so the button does not call
// /auth/me on every profile view. Connection actions still run client-side so
// the button can switch to its sent state without a full reload.
const ConnectButton = ({ username, name, signedIn }: ConnectButtonProps) => {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const handleConnect = async () => {
    setBusy(true);
    setError(null);
    setErrorDetails([]);

    try {
      await createConnectionApi({
        toUsername: username,
        message:
          "Hello — I found your profile on The Startup Lens and would like to connect.",
      });
      setSent(true);
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "Could not send that intro. Try again from your dashboard.",
        ),
      );
      setErrorDetails(Object.values(getFieldErrors(err)).flat());
    } finally {
      setBusy(false);
    }
  };

  if (!signedIn) {
    return (
      <Link href="/signup" className="lens-btn lens-btn-primary group shrink-0">
        Join to connect with {name.split(" ")[0]}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    );
  }

  return (
    <span className="shrink-0">
      <button
        type="button"
        disabled={busy || sent}
        onClick={handleConnect}
        className="lens-btn lens-btn-primary group disabled:opacity-60"
      >
        {sent ? (
          <>
            Intro sent <Check className="h-3.5 w-3.5" />
          </>
        ) : (
          <>
            {busy ? "Sending…" : `Connect with ${name.split(" ")[0]}`}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </>
        )}
      </button>
      {error && (
        <span role="alert" className="mt-2 block text-sm text-red-300">
          {error}
          {errorDetails.length > 0 && (
            <span className="mt-1 block text-xs text-red-200">
              {errorDetails.join(" ")}
            </span>
          )}
        </span>
      )}
    </span>
  );
};

export default ConnectButton;
