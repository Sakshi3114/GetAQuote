import type {
  Category,
  FieldErrors,
  NewRequest,
  QuoteRequest,
  Quote,
} from "@quotes/shared";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
).replace(/\/$/, "");

/** An error whose message is safe to show to the user. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new ApiError(
      "We can't reach the server. Check your connection and try again.",
    );
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    throw new ApiError(
      body?.error?.message ??
        "Something went wrong on our side. Please try again.",
      body?.error?.fields,
    );
  }
  return body as T;
}

export function listRequests(category: Category | null, signal: AbortSignal) {
  const query = category ? `?${new URLSearchParams({ category })}` : "";
  return call<QuoteRequest[]>(`/api/requests${query}`, { signal });
}

export function createRequest(request: NewRequest) {
  return call<QuoteRequest>("/api/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
}

export function listQuotes(requestId: number, signal: AbortSignal) {
  return call<Quote[]>(`/api/requests/${requestId}/quotes`, { signal });
}
