import { z } from "zod";
import {
  calculateCommonAvailability,
  timeToMinutes,
  VIETNAM_TIMEZONE,
} from "./availability";
import { generateJson, GeminiError } from "./gemini";
import { buildCharterPrompt } from "./prompts";
import {
  availabilitySlotSchema,
  studentIdSchema,
  studentRoleSchema,
} from "./validation";
import type {
  CharterResponse,
  Competition,
  StudentProfile,
} from "../types";

const meetingTimeSchema = availabilitySlotSchema.extend({
  timezone: z.literal(VIETNAM_TIMEZONE),
});

export const charterResponseSchema = z.object({
  competitionId: z.string(),
  teamObjective: z
    .string()
    .trim()
    .min(1)
    .describe("Natural, concise Vietnamese team objective."),
  memberRoles: z.array(
    z.object({
      studentId: studentIdSchema,
      role: studentRoleSchema,
    }),
  ),
  responsibilities: z.array(
    z.object({
      studentId: studentIdSchema,
      tasks: z
        .array(z.string().trim().min(1))
        .describe("Natural, concise Vietnamese responsibility tasks."),
    }),
  ),
  suggestedMeetingTime: meetingTimeSchema.nullable(),
  first48HourChecklist: z
    .array(z.string().trim().min(1))
    .describe("Natural, concise Vietnamese first-48-hour tasks."),
  risks: z
    .array(z.string().trim().min(1))
    .describe("Natural, concise Vietnamese team risks."),
  recommendations: z
    .array(z.string().trim().min(1))
    .describe("Natural, concise Vietnamese actionable recommendations."),
});

export function validateMeetingTime(
  meetingTime: z.infer<typeof meetingTimeSchema> | null,
  commonAvailability: z.infer<typeof availabilitySlotSchema>[],
): void {
  if (commonAvailability.length === 0) {
    if (meetingTime !== null) {
      throw new GeminiError(
        "GEMINI_RESPONSE_ERROR",
        "Gemini invented a meeting time without common availability.",
      );
    }
    return;
  }

  if (meetingTime === null) {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini omitted a meeting time despite common availability.",
    );
  }

  const startMinutes = timeToMinutes(meetingTime.start);
  const endMinutes = timeToMinutes(meetingTime.end);

  const isContained = commonAvailability.some((slot) => {
    const slotStart = timeToMinutes(slot.start);
    const slotEnd = timeToMinutes(slot.end);

    return (
      slot.day === meetingTime.day &&
      startMinutes >= slotStart &&
      endMinutes <= slotEnd
    );
  });

  if (!isContained) {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini meeting time was outside common availability.",
    );
  }
}

export function validateTeamMembership(
  output: z.infer<typeof charterResponseSchema>,
  profiles: StudentProfile[],
): void {
  const expectedProfiles = new Map(
    profiles.map((profile) => [profile.id, profile]),
  );

  if (
    output.memberRoles.length !== expectedProfiles.size ||
    output.responsibilities.length !== expectedProfiles.size
  ) {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini charter did not include every team member exactly once.",
    );
  }

  const roleIds = new Set<string>();
  const responsibilityIds = new Set<string>();

  for (const memberRole of output.memberRoles) {
    const profile = expectedProfiles.get(memberRole.studentId);

    if (!profile || roleIds.has(memberRole.studentId)) {
      throw new GeminiError(
        "GEMINI_RESPONSE_ERROR",
        "Gemini charter contained an invalid or duplicate member ID.",
      );
    }

    if (profile.role !== memberRole.role) {
      throw new GeminiError(
        "GEMINI_RESPONSE_ERROR",
        "Gemini charter assigned an invalid role.",
      );
    }

    roleIds.add(memberRole.studentId);
  }

  for (const responsibility of output.responsibilities) {
    const profile = expectedProfiles.get(responsibility.studentId);

    if (!profile || responsibilityIds.has(responsibility.studentId)) {
      throw new GeminiError(
        "GEMINI_RESPONSE_ERROR",
        "Gemini charter contained an invalid or duplicate responsibility.",
      );
    }

    responsibilityIds.add(responsibility.studentId);
  }

  if (
    roleIds.size !== expectedProfiles.size ||
    responsibilityIds.size !== expectedProfiles.size
  ) {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini charter membership was incomplete.",
    );
  }
}

export async function generateAiCharter(
  currentStudent: StudentProfile,
  selectedStudents: StudentProfile[],
  competition: Competition,
): Promise<CharterResponse> {
  const selectedIds = selectedStudents.map((student) => student.id);
  const uniqueSelectedIds = new Set(selectedIds);

  if (
    selectedStudents.length === 0 ||
    uniqueSelectedIds.size !== selectedStudents.length ||
    selectedIds.includes(currentStudent.id)
  ) {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Invalid charter team membership.",
    );
  }

  const profiles = [currentStudent, ...selectedStudents];
  const commonAvailability = calculateCommonAvailability(profiles);
  const prompt = buildCharterPrompt(
    currentStudent,
    selectedStudents,
    competition,
    commonAvailability,
  );
  const output = await generateJson({
    ...prompt,
    schema: charterResponseSchema,
  });

  if (output.competitionId !== competition.id) {
    throw new GeminiError(
      "GEMINI_RESPONSE_ERROR",
      "Gemini charter competition ID did not match the request.",
    );
  }

  validateTeamMembership(output, profiles);
  validateMeetingTime(output.suggestedMeetingTime, commonAvailability);

  return output;
}
