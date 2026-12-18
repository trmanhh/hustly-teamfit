import { generateAiMatching } from "../../../lib/ai-matching";
import {
  competitionNotFound,
  internalError,
  invalidRequest,
  validationDetails,
} from "../../../lib/api-response";
import { matchStudents } from "../../../lib/matching";
import { GeminiError } from "../../../lib/gemini";
import { matchRequestSchema, studentProfileSchema } from "../../../lib/validation";
import competitionData from "../../../data/competitions.json";
import studentData from "../../../data/students.json";
import type {
  Competition,
  MatchResponse,
} from "../../../types";

const competitions = competitionData as Competition[];
const candidates = studentProfileSchema.array().parse(studentData);

export async function POST(request: Request): Promise<Response> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidRequest([
      {
        field: "body",
        message: "Request body must contain valid JSON.",
      },
    ]);
  }

  const validation = matchRequestSchema.safeParse(body);

  if (!validation.success) {
    return invalidRequest(validationDetails(validation.error));
  }

  const competition = competitions.find(
    (item) => item.id === validation.data.competitionId,
  );

  if (!competition) {
    return competitionNotFound();
  }

  try {
    const currentStudent = validation.data.studentProfile;
    const eligibleCandidates = candidates.filter(
      (candidate) => candidate.id !== currentStudent.id,
    );

    if (eligibleCandidates.length === 0) {
      const response: MatchResponse = {
        competitionId: competition.id,
        recommendedStudents: [],
      };

      return Response.json(response);
    }

    const deterministicRecommendations = matchStudents(
      currentStudent,
      eligibleCandidates,
      competition,
      { limit: 5 },
    );
    const recommendedStudents = await generateAiMatching(
      currentStudent,
      competition,
      deterministicRecommendations,
    );
    const response: MatchResponse = {
      competitionId: competition.id,
      recommendedStudents,
    };

    return Response.json(response);
  } catch (error) {
    console.error(
      "Match endpoint failed:",
      error instanceof GeminiError ? error.code : "UnexpectedError",
    );
    return internalError();
  }
}
