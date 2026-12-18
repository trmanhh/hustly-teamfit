import { z } from "zod";
import type { ApiErrorResponse } from "../types";

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export function validationDetails(error: z.ZodError): ApiErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : "body",
    message: issue.message,
  }));
}

export function invalidRequest(
  details: ApiErrorDetail[],
): Response {
  const body: ApiErrorResponse = {
    error: {
      code: "INVALID_REQUEST",
      message: "Request body is invalid.",
      details,
    },
  };

  return Response.json(body, { status: 400 });
}

export function competitionNotFound(): Response {
  const body: ApiErrorResponse = {
    error: {
      code: "COMPETITION_NOT_FOUND",
      message: "Competition was not found.",
      details: [],
    },
  };

  return Response.json(body, { status: 404 });
}

export function internalError(): Response {
  const body: ApiErrorResponse = {
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected server error occurred.",
      details: [],
    },
  };

  return Response.json(body, { status: 500 });
}
