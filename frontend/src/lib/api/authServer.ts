import { cookies } from "next/headers";
import { getApiBaseUrl, type ApiSuccessPayload } from "./client";
import type { PublicUser } from "./auth";
import type { BackendBuilder } from "./builders";

export interface ServerViewer {
  user: PublicUser;
  builder: BackendBuilder | null;
}

const readCookieHeader = async (): Promise<string> => {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");
};

const serverAuthGet = async <T>(
  path: string,
  cookieHeader: string,
): Promise<T | null> => {
  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      headers: { Cookie: cookieHeader },
      cache: "no-store",
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as ApiSuccessPayload<T>;
    return payload.status === "success" ? payload.data : null;
  } catch {
    return null;
  }
};

// Auth cookies are httpOnly, so server rendering must read the incoming request
// cookies and forward them to the API instead of relying on browser fetch.
export const getServerCurrentUser = async (): Promise<PublicUser | null> => {
  const cookieHeader = await readCookieHeader();
  if (!cookieHeader) return null;

  const data = await serverAuthGet<{ user: PublicUser }>(
    "/auth/me",
    cookieHeader,
  );
  return data?.user ?? null;
};

export const getServerViewer = async (): Promise<ServerViewer | null> => {
  const cookieHeader = await readCookieHeader();
  if (!cookieHeader) return null;

  const userData = await serverAuthGet<{ user: PublicUser }>(
    "/auth/me",
    cookieHeader,
  );
  if (!userData?.user) return null;

  const builderData = await serverAuthGet<{ builder: BackendBuilder }>(
    "/builders/me",
    cookieHeader,
  );

  return {
    user: userData.user,
    builder: builderData?.builder ?? null,
  };
};
