import {
  COMMITMENTS,
  GOALS,
  ROLES,
  type AvailabilitySlot,
  type Day,
  type StudentProfile,
} from "./types"

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}

export function isValidTime(value: unknown): value is string {
  return typeof value === "string" && TIME_RE.test(value)
}

export type ProfileErrors = Partial<Record<"name" | "skills" | "availability", string>> & {
  slots?: Record<number, string>
}

/** Shared client + server profile validation. Returns an empty object when valid. */
export function validateProfile(profile: StudentProfile): ProfileErrors {
  const errors: ProfileErrors = {}
  const name = profile.name.trim()
  if (!name) errors.name = "Vui lòng nhập họ tên."
  else if (name.length > 80) errors.name = "Họ tên tối đa 80 ký tự."

  if (profile.skills.length === 0) errors.skills = "Thêm ít nhất 1 kỹ năng."
  else if (profile.skills.length > 15) errors.skills = "Tối đa 15 kỹ năng."

  if (profile.availability.length === 0) {
    errors.availability = "Thêm ít nhất 1 khung giờ rảnh."
  }

  const slotErrors: Record<number, string> = {}
  profile.availability.forEach((slot, i) => {
    if (!isValidTime(slot.start) || !isValidTime(slot.end)) {
      slotErrors[i] = "Giờ không hợp lệ (HH:mm)."
    } else if (toMinutes(slot.start) >= toMinutes(slot.end)) {
      slotErrors[i] = "Giờ bắt đầu phải sớm hơn giờ kết thúc."
    }
  })
  if (Object.keys(slotErrors).length) errors.slots = slotErrors

  return errors
}

export function hasErrors(errors: ProfileErrors) {
  return Object.keys(errors).length > 0
}

function isDay(value: unknown): value is Day {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 7
}

/** Strict runtime parsing of an untrusted profile payload (only allowlisted fields are kept). */
export function parseProfile(input: unknown): { profile?: StudentProfile; errors: string[] } {
  const errors: string[] = []
  if (!input || typeof input !== "object") return { errors: ["student is required"] }
  const raw = input as Record<string, unknown>

  const id = typeof raw.id === "string" ? raw.id.trim() : ""
  const name = typeof raw.name === "string" ? raw.name.trim() : ""
  const competitionId = typeof raw.competitionId === "string" ? raw.competitionId : ""
  if (!id || id.length > 40) errors.push("id is invalid")
  if (!name || name.length > 80) errors.push("name is invalid")
  if (!competitionId) errors.push("competitionId is required")

  if (!ROLES.includes(raw.desiredRole as never)) errors.push("desiredRole is invalid")
  if (!COMMITMENTS.includes(raw.commitment as never)) errors.push("commitment is invalid")
  if (!GOALS.includes(raw.goal as never)) errors.push("goal is invalid")

  const skills = Array.isArray(raw.skills)
    ? raw.skills.filter((s): s is string => typeof s === "string").map((s) => s.trim().toLowerCase())
    : []
  if (skills.length === 0 || skills.length > 15 || skills.some((s) => !s || s.length > 30)) {
    errors.push("skills must contain 1-15 items of up to 30 characters")
  }

  const availability: AvailabilitySlot[] = []
  if (!Array.isArray(raw.availability) || raw.availability.length === 0 || raw.availability.length > 21) {
    errors.push("availability must contain 1-21 slots")
  } else {
    raw.availability.forEach((s: unknown, i) => {
      const slot = (s ?? {}) as Record<string, unknown>
      if (!isDay(slot.day) || !isValidTime(slot.start) || !isValidTime(slot.end)) {
        errors.push(`availability[${i}] is invalid`)
      } else if (toMinutes(slot.start) >= toMinutes(slot.end)) {
        errors.push(`availability[${i}] start must be before end`)
      } else {
        availability.push({ day: slot.day, start: slot.start, end: slot.end })
      }
    })
  }

  if (errors.length) return { errors }
  return {
    errors,
    profile: {
      id,
      name,
      competitionId,
      desiredRole: raw.desiredRole as StudentProfile["desiredRole"],
      commitment: raw.commitment as StudentProfile["commitment"],
      goal: raw.goal as StudentProfile["goal"],
      skills: Array.from(new Set(skills)),
      availability,
    },
  }
}
