import type { ApiCharterResponse, CharterRequest, MatchRequest, MatchResponse } from "./types"

type BackendErrorPayload =
  | string
  | {
      code?: string
      message?: string
      details?: Array<string | { field?: string; message?: string }>
    }

interface ApiErrorResponse {
  error?: BackendErrorPayload
  details?: Array<string | { field?: string; message?: string }>
}

function formatApiError(data: ApiErrorResponse, status: number): string {
  const rawError = data?.error
  const rawDetails =
    (typeof rawError === "object" && rawError?.details) || data?.details || []

  const detailText = rawDetails
    .map((item) => {
      if (typeof item === "string") return item
      if (item && typeof item === "object") {
        return item.field ? `${item.field}: ${item.message ?? ""}` : item.message ?? ""
      }
      return ""
    })
    .filter(Boolean)
    .join("; ")

  if (typeof rawError === "string" && rawError.trim()) {
    return detailText ? `${rawError} (${detailText})` : rawError
  }

  if (rawError && typeof rawError === "object") {
    const base = rawError.message || rawError.code || `HTTP ${status}`
    return detailText ? `${base} (${detailText})` : base
  }

  return `HTTP ${status}`
}

async function post<TReq, TRes>(
  url: string,
  body: TReq,
  simulateError: boolean,
  signal?: AbortSignal,
): Promise<TRes> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(simulateError ? { "x-simulate-error": "1" } : {}),
    },
    body: JSON.stringify(body),
    signal,
  })

  const data = (await res
    .json()
    .catch(() => ({ error: "Phản hồi không hợp lệ từ máy chủ." }))) as TRes & ApiErrorResponse

  if (!res.ok) {
    throw new Error(formatApiError(data, res.status))
  }

  return data as TRes
}

export const postMatch = (body: MatchRequest, simulateError: boolean, signal?: AbortSignal) =>
  post<MatchRequest, MatchResponse>("/api/match", body, simulateError, signal)

export const postCharter = (body: CharterRequest, simulateError: boolean, signal?: AbortSignal) =>
  post<CharterRequest, ApiCharterResponse>("/api/charter", body, simulateError, signal)
