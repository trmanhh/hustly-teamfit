import type { ApiError, CharterRequest, CharterResponse, MatchRequest, MatchResponse } from "./types"

async function post<TReq, TRes>(url: string, body: TReq, simulateError: boolean, signal?: AbortSignal): Promise<TRes> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(simulateError ? { "x-simulate-error": "1" } : {}),
    },
    body: JSON.stringify(body),
    signal,
  })
  const data = (await res.json().catch(() => ({ error: "Phản hồi không hợp lệ từ máy chủ." }))) as TRes | ApiError
  if (!res.ok) {
    const err = data as ApiError
    throw new Error(err.details?.length ? `${err.error} (${err.details.join("; ")})` : err.error)
  }
  return data as TRes
}

export const postMatch = (body: MatchRequest, simulateError: boolean, signal?: AbortSignal) =>
  post<MatchRequest, MatchResponse>("/api/match", body, simulateError, signal)

export const postCharter = (body: CharterRequest, simulateError: boolean, signal?: AbortSignal) =>
  post<CharterRequest, CharterResponse>("/api/charter", body, simulateError, signal)
