export type StudentRole =
  | "frontend"
  | "backend"
  | "ai-data"
  | "design"
  | "product";

export type CommitmentLevel = "low" | "medium" | "high";

export type StudentGoal = "learn" | "build" | "win";

export interface AvailabilitySlot {
  day: number;
  start: string;
  end: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  role: StudentRole;
  skills: string[];
  availability: AvailabilitySlot[];
  commitment: CommitmentLevel;
  goal: StudentGoal;
}

export interface Competition {
  id: string;
  name: string;
  description: string;
  requiredSkills: string[];
  teamSizeConstraints: {
    min: number;
    max: number;
  };
  submissionRequirements: string[];
  informationStatus: "synthetic-demo";
  verifiedCompetitionInformation: false;
}

export interface MatchRequest {
  competitionId: string;
  studentProfile: StudentProfile;
}

export interface RecommendedStudent {
  id: string;
  name: string;
  role: StudentRole;
  skills: string[];
  compatibilityScore: number;
  strengths: string[];
  risks: string[];
  matchingExplanation: string;
}

export interface MatchResponse {
  competitionId: string;
  recommendedStudents: RecommendedStudent[];
}

export interface CharterRequest {
  competitionId: string;
  currentStudentProfile: StudentProfile;
  selectedStudentIds: string[];
}

export interface CharterResponse {
  competitionId: string;
  teamObjective: string;
  memberRoles: {
    studentId: string;
    role: StudentRole;
  }[];
  responsibilities: {
    studentId: string;
    tasks: string[];
  }[];
  suggestedMeetingTime: {
    day: number;
    start: string;
    end: string;
    timezone: "Asia/Ho_Chi_Minh";
  } | null;
  first48HourChecklist: string[];
  risks: string[];
  recommendations: string[];
}

export interface ApiErrorResponse {
  error: {
    code: "INVALID_REQUEST" | "COMPETITION_NOT_FOUND" | "INTERNAL_ERROR";
    message: string;
    details: {
      field: string;
      message: string;
    }[];
  };
}
