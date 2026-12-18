export const ROLES = ["frontend", "backend", "ai-data", "design", "product"] as const
export const COMMITMENTS = ["low", "medium", "high"] as const
export const GOALS = ["learn", "build", "win"] as const

export type Role = (typeof ROLES)[number]
export type Commitment = (typeof COMMITMENTS)[number]
export type Goal = (typeof GOALS)[number]
/** 1 = Monday ... 7 = Sunday */
export type Day = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface AvailabilitySlot {
  day: Day
  /** HH:mm */
  start: string
  /** HH:mm */
  end: string
}

export interface StudentProfile {
  id: string
  name: string
  competitionId: string
  desiredRole: Role
  skills: string[]
  commitment: Commitment
  goal: Goal
  availability: AvailabilitySlot[]
}

/* POST /api/match */
export interface MatchRequest {
  competitionId: string
  studentProfile: StudentProfile
}

export interface RecommendedStudent {
  id: string
  name: string
  role: Role
  skills: string[]
  commitment: Commitment
  goal: Goal
  availability: AvailabilitySlot[]
  compatibilityScore: number
  matchingExplanation: string
  strengths: string[]
  risks: string[]
}

export interface MatchResponse {
  competitionId: string
  studentId?: string
  recommendedStudents: RecommendedStudent[]
}

/* POST /api/charter */
export interface CharterRequest {
  competitionId: string
  currentStudentProfile: StudentProfile
  selectedStudentIds: string[]
}

export interface MemberRole {
  studentId: string
  name: string
  role: Role
  isCurrentUser: boolean
}

export interface Responsibility {
  studentId: string
  name: string
  role: Role
  tasks: string[]
}

export interface SuggestedMeeting {
  day: Day
  start: string
  end: string
  timezone: "Asia/Ho_Chi_Minh"
}

export interface ChecklistItem {
  id: string
  label: string
  owner?: string
}

export interface CharterResponse {
  competitionId: string
  teamObjective: string
  memberRoles: MemberRole[]
  responsibilities: Responsibility[]
  suggestedMeeting: SuggestedMeeting | null
  first48HoursChecklist: ChecklistItem[]
  risks: string[]
  recommendations: string[]
}

export interface ApiMemberRole {
  studentId: string
  role: Role
}

export interface ApiResponsibility {
  studentId: string
  tasks: string[]
}

export interface ApiCharterResponse {
  competitionId: string
  teamObjective: string
  memberRoles: ApiMemberRole[]
  responsibilities: ApiResponsibility[]
  suggestedMeetingTime: SuggestedMeeting | null
  first48HourChecklist: string[]
  risks: string[]
  recommendations: string[]
}

export interface ApiError {
  error: string
  details?: string[]
}
