import { generateAiCharter } from "../../../lib/ai-charter";
import { GeminiError } from "../../../lib/gemini";
import {
  competitionNotFound,
  internalError,
  invalidRequest,
  validationDetails,
} from "../../../lib/api-response";
import { charterRequestSchema, studentProfileSchema } from "../../../lib/validation";
import competitionData from "../../../data/competitions.json";
import studentData from "../../../data/students.json";
import type {
  Competition,
  StudentProfile,
} from "../../../types";

const competitions = competitionData as Competition[];
const students = studentProfileSchema.array().parse(studentData);
const studentsById = new Map(
  students.map((student) => [student.id, student]),
);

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

  const validation = charterRequestSchema.safeParse(body);

  if (!validation.success) {
    return invalidRequest(validationDetails(validation.error));
  }

  const competition = competitions.find(
    (item) => item.id === validation.data.competitionId,
  );

  if (!competition) {
    return competitionNotFound();
  }

  const selectedStudents: StudentProfile[] = [];

  for (const studentId of validation.data.selectedStudentIds) {
    const selectedStudent = studentsById.get(studentId);

    if (!selectedStudent) {
      return invalidRequest([
        {
          field: "selectedStudentIds",
          message: `Unknown student ID: ${studentId}.`,
        },
      ]);
    }

    selectedStudents.push(selectedStudent);
  }

  const teamSize = selectedStudents.length + 1;

  if (
    teamSize < competition.teamSizeConstraints.min ||
    teamSize > competition.teamSizeConstraints.max
  ) {
    return invalidRequest([
      {
        field: "selectedStudentIds",
        message: `Team size must be between ${competition.teamSizeConstraints.min} and ${competition.teamSizeConstraints.max}.`,
      },
    ]);
  }

  try {
    const charter = await generateAiCharter(
      validation.data.currentStudentProfile,
      selectedStudents,
      competition,
    );

    return Response.json(charter);
  } catch (error) {
    console.error(
      "Charter endpoint failed:",
      error instanceof GeminiError ? error.code : "UnexpectedError",
    );
    return internalError();
  }
}
