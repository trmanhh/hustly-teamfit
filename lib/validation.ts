import { z } from "zod";

export const studentRoleSchema = z.enum([
  "frontend",
  "backend",
  "ai-data",
  "design",
  "product",
]);

export const commitmentLevelSchema = z.enum(["low", "medium", "high"]);

export const studentGoalSchema = z.enum(["learn", "build", "win"]);

export const studentIdSchema = z
  .string()
  .regex(/^stu-\d{3}$/, "Student ID must use the stu-xxx format.");

const timeSchema = z
  .string()
  .regex(
    /^(?:[01]\d|2[0-3]):[0-5]\d$/,
    "Time must use the 24-hour HH:mm format.",
  );

export const availabilitySlotSchema = z
  .object({
    day: z
      .number()
      .int("Availability day must be an integer.")
      .min(1, "Availability day must be between 1 and 7.")
      .max(7, "Availability day must be between 1 and 7."),
    start: timeSchema,
    end: timeSchema,
  })
  .superRefine((slot, context) => {
    if (slot.start >= slot.end) {
      context.addIssue({
        code: "custom",
        path: ["end"],
        message: "Availability end time must be later than start time.",
      });
    }
  });

export const studentProfileSchema = z.object({
  id: studentIdSchema,
  name: z.string().trim().min(1, "Student name must not be empty."),
  role: studentRoleSchema,
  skills: z.array(z.string()),
  availability: z.array(availabilitySlotSchema),
  commitment: commitmentLevelSchema,
  goal: studentGoalSchema,
});

export const matchRequestSchema = z.object({
  competitionId: z
    .string()
    .trim()
    .min(1, "Competition ID must not be empty."),
  studentProfile: studentProfileSchema,
});

const selectedStudentIdsSchema = z
  .array(studentIdSchema)
  .min(1, "Select at least one teammate.")
  .max(2, "Select no more than two teammates.")
  .superRefine((studentIds, context) => {
    const seenIds = new Set<string>();

    for (const [index, studentId] of studentIds.entries()) {
      if (seenIds.has(studentId)) {
        context.addIssue({
          code: "custom",
          path: [index],
          message: "Selected student IDs must be unique.",
        });
      }
      seenIds.add(studentId);
    }
  });

export const charterRequestSchema = z
  .object({
    competitionId: z
      .string()
      .trim()
      .min(1, "Competition ID must not be empty."),
    currentStudentProfile: studentProfileSchema,
    selectedStudentIds: selectedStudentIdsSchema,
  })
  .superRefine((request, context) => {
    for (const [index, studentId] of request.selectedStudentIds.entries()) {
      if (studentId === request.currentStudentProfile.id) {
        context.addIssue({
          code: "custom",
          path: ["selectedStudentIds", index],
          message: "The current student cannot be selected as a teammate.",
        });
      }
    }
  });
