import { z } from "zod";
import type {
  RecommendedStudent,
  StudentProfile,
} from "../types";
import { generateJson, GeminiError } from "./gemini";
import type {
  MatchingRecommendation,
} from "./matching";
import { buildMatchingAnalysisPrompt } from "./prompts";

const aiMatchingOutputSchema = z.object({
  recommendations: z.array(
    z.object({
      candidateId: z.string(),
      strengths: z
        .array(z.string())
        .describe("Natural, concise Vietnamese strengths."),
      risks: z
        .array(z.string())
        .describe("Natural, concise Vietnamese collaboration risks."),
      matchingExplanation: z
        .string()
        .trim()
        .min(1)
        .describe("Natural, concise Vietnamese matching explanation."),
    }),
  ),
});

export function validateAiMatchingOutput(
  output: z.infer<typeof aiMatchingOutputSchema>,
  deterministicRecommendations: MatchingRecommendation[],
): void {
  const expectedIds = deterministicRecommendations.map(
    (recommendation) => recommendation.id,
  );
  const actualIds = output.recommendations.map(
    (recommendation) => recommendation.candidateId,
  );

  if (
    actualIds.length !== expectedIds.length ||
    actualIds.some((id, index) => id !== expectedIds[index])
  ) {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini candidate IDs did not match deterministic recommendations.",
    );
  }
}

export function applyAiMatchingOutput(
  output: z.infer<typeof aiMatchingOutputSchema>,
  deterministicRecommendations: MatchingRecommendation[],
): RecommendedStudent[] {
  validateAiMatchingOutput(output, deterministicRecommendations);

  return deterministicRecommendations.map((recommendation, index) => {
    const generated = output.recommendations[index];

    return {
      id: recommendation.id,
      name: recommendation.name,
      role: recommendation.role,
      skills: [...recommendation.skills],
      compatibilityScore: recommendation.compatibilityScore,
      strengths: generated.strengths,
      risks: generated.risks,
      matchingExplanation: generated.matchingExplanation,
    };
  });
}

export async function generateAiMatching(
  currentStudent: StudentProfile,
  competition: Parameters<typeof buildMatchingAnalysisPrompt>[1],
  deterministicRecommendations: MatchingRecommendation[],
): Promise<RecommendedStudent[]> {
  if (deterministicRecommendations.length === 0) {
    return [];
  }

  const prompt = buildMatchingAnalysisPrompt(
    currentStudent,
    competition,
    deterministicRecommendations,
  );
  const output = await generateJson({
    ...prompt,
    schema: aiMatchingOutputSchema,
  });

  return applyAiMatchingOutput(output, deterministicRecommendations);
}
