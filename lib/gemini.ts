import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

export type GeminiErrorCode =
  | "GEMINI_CONFIGURATION_ERROR"
  | "GEMINI_QUOTA_ERROR"
  | "GEMINI_TIMEOUT_ERROR"
  | "GEMINI_RESPONSE_ERROR"
  | "GEMINI_TRANSIENT_ERROR"
  | "GEMINI_SERVICE_ERROR";

export class GeminiError extends Error {
  readonly code: GeminiErrorCode;

  constructor(code: GeminiErrorCode, message: string) {
    super(message);
    this.name = "GeminiError";
    this.code = code;
  }
}

interface GeminiRequest {
  systemInstruction: string;
  prompt: string;
  schema: z.ZodType;
  timeoutMs?: number;
}

interface ErrorLike {
  status?: number;
  statusCode?: number;
  code?: number | string;
  name?: string;
  message?: string;
}

const DEFAULT_MODEL = "gemini-3.1-flash-lite";
const DEFAULT_FALLBACK_MODELS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
];
const DEFAULT_TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS_PER_MODEL = 3;

let geminiClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

function getApiKey(): string {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    ""
  ).trim();

  if (!apiKey) {
    throw new GeminiError(
      "GEMINI_CONFIGURATION_ERROR",
      "Gemini API key is not configured.",
    );
  }

  return apiKey;
}

function getModelCandidates(): string[] {
  const primary = (process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL).trim();
  const configuredFallbacks = (process.env.GEMINI_FALLBACK_MODELS || "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  const chain = [
    primary,
    ...(configuredFallbacks.length > 0
      ? configuredFallbacks
      : DEFAULT_FALLBACK_MODELS),
  ];

  return Array.from(new Set(chain));
}

function getClient(apiKey: string): GoogleGenAI {
  if (!geminiClient || cachedApiKey !== apiKey) {
    geminiClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }

  return geminiClient;
}

function getErrorStatus(error: ErrorLike): number | undefined {
  if (typeof error.status === "number") return error.status;
  if (typeof error.statusCode === "number") return error.statusCode;
  if (typeof error.code === "number") return error.code;
  return undefined;
}

function classifyGeminiError(error: unknown): GeminiError {
  if (error instanceof GeminiError) {
    return error;
  }

  const errorLike = (error ?? {}) as ErrorLike;
  const status = getErrorStatus(errorLike);
  const code =
    typeof errorLike.code === "string" ? errorLike.code.toUpperCase() : "";
  const message = errorLike.message || "Gemini request failed.";

  if (status === 401 || status === 403) {
    return new GeminiError(
      "GEMINI_CONFIGURATION_ERROR",
      `Gemini authentication failed: ${message}`,
    );
  }

  if (status === 400 && /api_key_invalid|api key not valid/i.test(message)) {
    return new GeminiError(
      "GEMINI_CONFIGURATION_ERROR",
      `Gemini authentication failed: ${message}`,
    );
  }

  if (status === 404) {
    return new GeminiError(
      "GEMINI_CONFIGURATION_ERROR",
      `Gemini model not found or unavailable: ${message}`,
    );
  }

  if (status === 429) {
    return new GeminiError(
      "GEMINI_QUOTA_ERROR",
      `Gemini quota or rate limit exceeded: ${message}`,
    );
  }

  if (
    errorLike.name === "AbortError" ||
    code === "ABORT_ERR" ||
    code === "ETIMEDOUT" ||
    code === "UND_ERR_CONNECT_TIMEOUT"
  ) {
    return new GeminiError(
      "GEMINI_TIMEOUT_ERROR",
      `Gemini request timed out: ${message}`,
    );
  }

  if (
    status === 408 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    code === "ECONNRESET" ||
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND"
  ) {
    return new GeminiError(
      "GEMINI_TRANSIENT_ERROR",
      `Gemini service temporarily unavailable: ${message}`,
    );
  }

  return new GeminiError("GEMINI_SERVICE_ERROR", message);
}

function buildJsonSchema(schema: z.ZodType): Record<string, unknown> | undefined {
  try {
    const jsonSchema = z.toJSONSchema(schema);
    if (jsonSchema && typeof jsonSchema === "object") {
      return jsonSchema as Record<string, unknown>;
    }
  } catch (schemaError) {
    console.warn("[gemini] z.toJSONSchema fallback to prompt-only JSON:", schemaError);
  }
  return undefined;
}

export function parseGeminiJson<T>(
  text: string | undefined,
  schema: z.ZodType<T>,
): T {
  if (!text) {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini returned no generated text.",
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini returned invalid JSON.",
    );
  }

  const validation = schema.safeParse(parsed);
  if (!validation.success) {
    console.error("[gemini] Zod validation issues:", validation.error.issues);
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini returned output that failed validation.",
    );
  }

  return validation.data;
}

async function waitForRetry(attempt: number): Promise<void> {
  const baseMs = 500 * 2 ** (attempt - 1);
  const jitterMs = Math.floor(Math.random() * 250);
  await new Promise((resolve) => setTimeout(resolve, Math.min(baseMs + jitterMs, 4_000)));
}

export async function generateJson<T>(
  request: GeminiRequest & { schema: z.ZodType<T> },
): Promise<T> {
  const apiKey = getApiKey();
  const client = getClient(apiKey);
  const models = getModelCandidates();
  const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const responseJsonSchema = buildJsonSchema(request.schema);

  let lastRetryableError: GeminiError | null = null;

  for (let modelIndex = 0; modelIndex < models.length; modelIndex += 1) {
    const model = models[modelIndex];

    for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await client.models.generateContent({
          model,
          contents: request.prompt,
          config: {
            systemInstruction: request.systemInstruction,
            temperature: 0,
            candidateCount: 1,
            maxOutputTokens: 4096,
            responseMimeType: "application/json",
            ...(responseJsonSchema ? { responseJsonSchema } : {}),
            abortSignal: controller.signal,
          },
        });

        return parseGeminiJson(response.text, request.schema);
      } catch (error) {
        const geminiError = classifyGeminiError(error);
        console.error("[gemini error]", {
          model,
          attempt,
          code: geminiError.code,
          message: geminiError.message,
          raw: error,
        });

        const isRetryable =
          geminiError.code === "GEMINI_TRANSIENT_ERROR" ||
          geminiError.code === "GEMINI_TIMEOUT_ERROR";

        if (isRetryable) {
          lastRetryableError = geminiError;
          if (attempt < MAX_ATTEMPTS_PER_MODEL) {
            await waitForRetry(attempt);
            continue;
          }
          break;
        }

        if (
          geminiError.code === "GEMINI_QUOTA_ERROR" &&
          modelIndex < models.length - 1
        ) {
          lastRetryableError = geminiError;
          break;
        }

        if (
          geminiError.code === "GEMINI_CONFIGURATION_ERROR" &&
          /not found|unavailable/i.test(geminiError.message) &&
          modelIndex < models.length - 1
        ) {
          break;
        }

        throw geminiError;
      } finally {
        clearTimeout(timeout);
      }
    }
  }

  throw (
    lastRetryableError ??
    new GeminiError("GEMINI_SERVICE_ERROR", "Gemini request failed.")
  );
}
