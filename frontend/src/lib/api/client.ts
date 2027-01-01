const DEFAULT_API_URL = "http://localhost:4000/api";

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");
}

export interface ApiErrorPayload {
  status: "error";
  http_status: number;
  message: string;
  code: string;
  errors?: Record<string, string[]>;
  request_id?: string;
}

export interface ApiSuccessPayload<T> {
  status: "success";
  http_status: number;
  message: string;
  data: T;
  code: string;
  request_id?: string;
  meta?: { total?: number; limit?: number; page?: number };
}

export class ApiError extends Error {
  status: number;
  code: string;
  errors?: Record<string, string[]>;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.status = payload.http_status;
    this.code = payload.code;
    this.errors = payload.errors;
  }
}

// The envelope's message is the top-level alert text. Field errors stay
// separate so forms can render errors.email, errors.password, and so on beside
// their matching inputs.
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!(error instanceof ApiError)) return fallback;
  const message = error.message.trim();
  return message || fallback;
};

export const getFieldErrors = (error: unknown): Record<string, string[]> => {
  if (!(error instanceof ApiError)) return {};
  return error.errors ?? {};
};

export type ApiFetchOptions = RequestInit & {
  timeoutMs?: number;
  retries?: number;
};

const RETRYABLE_STATUS = new Set([502, 503, 504]);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function transportError(code: string, message: string): ApiError {
  return new ApiError({ status: "error", http_status: 0, message, code });
}

export async function apiFetch<T>(
  path: string,
  init: ApiFetchOptions = {}
): Promise<T> {
  const { timeoutMs = 15000, retries = 0, ...requestInit } = init;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${getApiBaseUrl()}${normalizedPath}`;
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    requestInit.signal?.addEventListener("abort", onExternalAbort, { once: true });
    try {
      const headers = new Headers(requestInit.headers);
      if (requestInit.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      const response = await fetch(url, {
        ...requestInit,
        headers,
        credentials: "include",
        cache: requestInit.cache ?? "no-store",
        signal: controller.signal,
      });
      const payload = (await response.json().catch(() => null)) as
        | ApiSuccessPayload<T> | ApiErrorPayload | null;
      if (!response.ok || !payload || payload.status === "error") {
        const error = new ApiError(
          payload && payload.status === "error" ? payload : {
            status: "error", http_status: response.status,
            message: RETRYABLE_STATUS.has(response.status)
              ? "The server is waking up. Please try again in a moment."
              : response.statusText || "Request failed",
            code: RETRYABLE_STATUS.has(response.status) ? "SERVER_WAKING" : "REQUEST_FAILED",
          });
        if (RETRYABLE_STATUS.has(response.status) && attempt < retries) {
          lastError = error; await sleep(1500 * (attempt + 1)); continue;
        }
        throw error;
      }
      return payload.data;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      const timedOut = controller.signal.aborted && !requestInit.signal?.aborted;
      lastError = timedOut
        ? transportError("TIMEOUT", "This is taking longer than usual — the secure server may be waking up. Please try again.")
        : transportError("NETWORK_ERROR", "Unable to reach the server. Please check your connection and try again.");
      if (attempt < retries && !requestInit.signal?.aborted) {
        await sleep(1500 * (attempt + 1)); continue;
      }
      throw lastError;
    } finally {
      clearTimeout(timer);
      requestInit.signal?.removeEventListener("abort", onExternalAbort);
    }
  }
  throw lastError ?? transportError("NETWORK_ERROR", "Unable to reach the server.");
}

let warmPromise: Promise<void> | null = null;
/** Wake the free-tier backend before the user submits an auth form. */
export function warmBackend(): Promise<void> {
  if (warmPromise) return warmPromise;
  warmPromise = fetch(`${getApiBaseUrl()}/health`, { cache: "no-store" })
    .then(() => undefined).catch(() => undefined)
    .finally(() => { setTimeout(() => { warmPromise = null; }, 60000); });
  return warmPromise;
}
