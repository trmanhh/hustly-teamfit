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
}

const DEFAULT_MODEL = "gemini-3.1-flash-lite";
const DEFAULT_TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 2;
let geminiClient: GoogleGenAI | null = null;

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new GeminiError(
      "GEMINI_CONFIGURATION_ERROR",
      "Gemini API key is not configured.",
    );
  }

  return apiKey;
}

function getModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

function getClient(apiKey: string): GoogleGenAI {
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey });
  }

  return geminiClient;
}

function getErrorStatus(error: ErrorLike): number | undefined {
  if (typeof error.status === "number") {
    return error.status;
  }

  if (typeof error.statusCode === "number") {
    return error.statusCode;
  }

  if (typeof error.code === "number") {
    return error.code;
  }

  return undefined;
}

function classifyGeminiError(error: unknown): GeminiError {
  if (error instanceof GeminiError) {
    return error;
  }

  const errorLike = error as ErrorLike;
  const status = getErrorStatus(errorLike);
  const code =
    typeof errorLike.code === "string" ? errorLike.code.toUpperCase() : "";

  if (status === 401 || status === 403) {
    return new GeminiError(
      "GEMINI_CONFIGURATION_ERROR",
      "Gemini authentication failed.",
    );
  }

  if (status === 429) {
    return new GeminiError(
      "GEMINI_QUOTA_ERROR",
      "Gemini quota or rate limit was exceeded.",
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
      "Gemini request timed out.",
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
      "Gemini service was temporarily unavailable.",
    );
  }

  return new GeminiError(
    "GEMINI_SERVICE_ERROR",
    "Gemini request failed.",
  );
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
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini returned output that failed validation.",
    );
  }

  return validation.data;
}

async function waitForRetry(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 250));
}

export async function generateJson<T>(
  request: GeminiRequest & { schema: z.ZodType<T> },
): Promise<T> {
  const apiKey = getApiKey();
  const client = getClient(apiKey);
  const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await client.models.generateContent({
        model: getModel(),
        contents: request.prompt,
        config: {
          systemInstruction: request.systemInstruction,
          temperature: 0,
          candidateCount: 1,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
          responseJsonSchema: z.toJSONSchema(request.schema),
          abortSignal: controller.signal,
        },
      });

      return parseGeminiJson(response.text, request.schema);
    } catch (error) {
      const geminiError = classifyGeminiError(error);

      if (
        geminiError.code === "GEMINI_TRANSIENT_ERROR" ||
        geminiError.code === "GEMINI_TIMEOUT_ERROR"
      ) {
        if (attempt < MAX_ATTEMPTS) {
          await waitForRetry();
          continue;
        }
      }

      throw geminiError;
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new GeminiError(
    "GEMINI_SERVICE_ERROR",
    "Gemini request failed.",
  );
}
