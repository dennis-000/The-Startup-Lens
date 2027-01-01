import { apiFetch, ApiError } from "./client";

const AUTH_TIMEOUT_MS = 30000;

export interface PublicUser {
  id: string;
  email: string;
  displayName: string;
  provider: "email" | "google";
  role: "builder" | "admin";
  createdAt: string;
}

export async function signupWithEmailApi(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<PublicUser> {
  try {
    const data = await apiFetch<{ user: PublicUser }>("/auth/signup", {
      method: "POST", body: JSON.stringify(input),
      timeoutMs: AUTH_TIMEOUT_MS, retries: 1,
    });
    return data.user;
  } catch (error) {
    // A retry after a cold-start timeout can find the account the first
    // attempt actually created. Verify ownership with the same password
    // instead of stranding the user on "email already exists".
    if (error instanceof ApiError && error.code === "EMAIL_ALREADY_IN_USE") {
      try { return await loginWithEmailApi({ email: input.email, password: input.password }); }
      catch { throw error; }
    }
    throw error;
  }
}

export async function loginWithEmailApi(input: {
  email: string;
  password: string;
}): Promise<PublicUser> {
  const data = await apiFetch<{ user: PublicUser }>("/auth/login", {
    method: "POST", body: JSON.stringify(input),
    timeoutMs: AUTH_TIMEOUT_MS, retries: 1,
  });
  return data.user;
}

export async function startGoogleOAuthApi(nextPath: string): Promise<string> {
  const params = new URLSearchParams({ next: nextPath });
  const data = await apiFetch<{ redirect_uri: string }>(
    `/auth/google/start?${params.toString()}`,
    { method: "GET", timeoutMs: AUTH_TIMEOUT_MS, retries: 1 },
  );
  return data.redirect_uri;
}

export async function getCurrentUserApi(): Promise<PublicUser | null> {
  try {
    const data = await apiFetch<{ user: PublicUser }>("/auth/me", {
      method: "GET", timeoutMs: 8000,
    });
    return data.user;
  } catch {
    return null;
  }
}

export async function logoutApi(): Promise<void> {
  await apiFetch<{ loggedOut?: boolean }>("/auth/logout", {
    method: "POST",
  });
}

export async function deleteAccountApi(): Promise<void> {
  await apiFetch<{ deleted: boolean }>("/auth/me", { method: "DELETE" });
}

export const AUTH_STATE_CHANGED_EVENT = "tsl:auth-state-changed";

// The navbar lives in the root layout, so it does not remount when a page
// signs in or out. Pages emit this event after auth changes so the navbar
// refreshes its account links without waiting for a hard page reload.
export function notifyAuthStateChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_STATE_CHANGED_EVENT));
}
