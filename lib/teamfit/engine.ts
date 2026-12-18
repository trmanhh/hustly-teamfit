import { DAY_LABELS, GOAL_LABELS, ROLE_LABELS } from "./labels"
import type {
  AvailabilitySlot,
  CharterResponse,
  Commitment,
  MatchResponse,
  RecommendedStudent,
  Role,
  StudentProfile,
  SuggestedMeeting,
} from "./types"
import { toMinutes } from "./validation"

/** Synthetic candidate pool for hackathon-2026 (excludes stu-001). */
export const CANDIDATE_POOL: Omit<
  RecommendedStudent,
  "compatibilityScore" | "matchingExplanation" | "strengths" | "risks"
>[] = [
  {
    id: "stu-014",
    name: "Tran Minh Khoa",
    role: "backend",
    skills: ["node.js", "postgresql", "rest-api", "docker"],
    commitment: "high",
    goal: "win",
    availability: [
      { day: 6, start: "18:00", end: "23:00" },
      { day: 7, start: "08:00", end: "11:00" },
    ],
  },
  {
    id: "stu-027",
    name: "Le Thu Ha",
    role: "ai-data",
    skills: ["python", "llm", "pandas", "prompt-engineering"],
    commitment: "high",
    goal: "build",
    availability: [
      { day: 6, start: "20:00", end: "22:30" },
      { day: 3, start: "19:00", end: "21:00" },
    ],
  },
  {
    id: "stu-033",
    name: "Pham Gia Bao",
    role: "product",
    skills: ["user-research", "pitching", "notion", "agile"],
    commitment: "medium",
    goal: "win",
    availability: [{ day: 7, start: "09:30", end: "12:00" }],
  },
  {
    id: "stu-041",
    name: "Vo Ngoc Lan",
    role: "design",
    skills: ["figma", "ui-ux", "prototyping", "design-system"],
    commitment: "medium",
    goal: "learn",
    availability: [
      { day: 6, start: "14:00", end: "17:00" },
      { day: 7, start: "10:00", end: "12:30" },
    ],
  },
  {
    id: "stu-052",
    name: "Hoang Duc Tri",
    role: "backend",
    skills: ["go", "grpc", "redis", "kubernetes"],
    commitment: "low",
    goal: "learn",
    availability: [
      { day: 2, start: "07:00", end: "09:00" },
      { day: 4, start: "07:00", end: "09:00" },
    ],
  },
  {
    id: "stu-066",
    name: "Dang Khanh Linh",
    role: "frontend",
    skills: ["react", "next.js", "tailwind", "typescript"],
    commitment: "high",
    goal: "win",
    availability: [{ day: 6, start: "19:00", end: "21:00" }],
  },
]

const COMMITMENT_LEVEL: Record<Commitment, number> = { low: 1, medium: 2, high: 3 }

function overlapMinutes(a: AvailabilitySlot[], b: AvailabilitySlot[]) {
  let total = 0
  for (const x of a) {
    for (const y of b) {
      if (x.day !== y.day) continue
      const start = Math.max(toMinutes(x.start), toMinutes(y.start))
      const end = Math.min(toMinutes(x.end), toMinutes(y.end))
      if (end > start) total += end - start
    }
  }
  return total
}

function scoreCandidate(
  student: StudentProfile,
  candidate: (typeof CANDIDATE_POOL)[number],
): RecommendedStudent {
  const strengths: string[] = []
  const risks: string[] = []
  let score = 40

  const differentRole = candidate.role !== student.desiredRole
  if (differentRole) {
    score += 22
    strengths.push(`Bổ sung vai trò ${ROLE_LABELS[candidate.role].vi} còn thiếu trong team`)
  } else {
    score -= 6
    risks.push(`Trùng vai trò ${ROLE_LABELS[candidate.role].vi} — cần chia rõ phạm vi`)
  }

  const commitmentGap = Math.abs(COMMITMENT_LEVEL[candidate.commitment] - COMMITMENT_LEVEL[student.commitment])
  if (commitmentGap === 0) {
    score += 14
    strengths.push("Mức độ cam kết tương đồng")
  } else if (commitmentGap === 1) {
    score += 6
  } else {
    score -= 8
    risks.push("Chênh lệch lớn về mức độ cam kết thời gian")
  }

  if (candidate.goal === student.goal) {
    score += 10
    strengths.push(`Cùng mục tiêu: ${GOAL_LABELS[candidate.goal].vi}`)
  } else if (candidate.goal === "learn" && student.goal === "win") {
    risks.push("Mục tiêu khác nhau: học hỏi vs. giành giải")
  }

  const overlap = overlapMinutes(student.availability, candidate.availability)
  if (overlap >= 120) {
    score += 14
    strengths.push(`Trùng ${Math.round(overlap / 60)} giờ rảnh mỗi tuần`)
  } else if (overlap >= 30) {
    score += 6
    risks.push(`Chỉ trùng ${overlap} phút rảnh mỗi tuần`)
  } else {
    score -= 10
    risks.push("Không có khung giờ rảnh chung")
  }

  const sharedSkills = candidate.skills.filter((s) => student.skills.includes(s))
  const newSkills = candidate.skills.filter((s) => !student.skills.includes(s))
  if (newSkills.length >= 3) {
    score += 4
    strengths.push(`Mang thêm kỹ năng: ${newSkills.slice(0, 3).join(", ")}`)
  }
  if (sharedSkills.length >= 2) risks.push("Kỹ năng chồng lấn nhiều, có thể dư thừa nguồn lực")

  const compatibilityScore = Math.max(35, Math.min(97, score))

  const explanation = differentRole
    ? `${candidate.name} đảm nhận ${ROLE_LABELS[candidate.role].vi}, bổ trợ trực tiếp cho vai trò ${ROLE_LABELS[student.desiredRole].vi} của bạn${overlap >= 120 ? " và có lịch rảnh trùng khớp tốt" : ""}.`
    : `${candidate.name} cùng vai trò ${ROLE_LABELS[candidate.role].vi} — phù hợp nếu team cần tăng tốc phần này, nhưng thiếu tính bổ trợ.`

  return {
    ...candidate,
    compatibilityScore,
    matchingExplanation: explanation,
    strengths: strengths.length ? strengths : ["Có thể học hỏi lẫn nhau"],
    risks: risks.length ? risks : ["Chưa phát hiện rủi ro đáng kể"],
  }
}

export function buildMatch(student: StudentProfile): MatchResponse {
  return {
    competitionId: student.competitionId,
    studentId: student.id,
    recommendedStudents: CANDIDATE_POOL.filter((c) => c.id !== student.id)
      .map((c) => scoreCandidate(student, c))
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore),
  }
}

/** Earliest window (≥ 30 min) where every member is free. Returns null when none exists. */
export function findCommonMeeting(slotsPerMember: AvailabilitySlot[][]): SuggestedMeeting | null {
  const MIN_DURATION = 30
  for (let day = 1; day <= 7; day++) {
    let windows = (slotsPerMember[0] ?? [])
      .filter((s) => s.day === day)
      .map((s) => [toMinutes(s.start), toMinutes(s.end)] as const)

    for (const member of slotsPerMember.slice(1)) {
      const theirs = member.filter((s) => s.day === day).map((s) => [toMinutes(s.start), toMinutes(s.end)] as const)
      const next: (readonly [number, number])[] = []
      for (const [a1, a2] of windows) {
        for (const [b1, b2] of theirs) {
          const start = Math.max(a1, b1)
          const end = Math.min(a2, b2)
          if (end > start) next.push([start, end])
        }
      }
      windows = next
    }

    const best = windows.filter(([s, e]) => e - s >= MIN_DURATION).sort((a, b) => a[0] - b[0])[0]
    if (best) {
      const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
      return {
        day: day as SuggestedMeeting["day"],
        start: fmt(best[0]),
        end: fmt(Math.min(best[1], best[0] + 90)),
        timezone: "Asia/Ho_Chi_Minh",
      }
    }
  }
  return null
}

const ROLE_TASKS: Record<Role, string[]> = {
  frontend: ["Dựng khung giao diện & routing", "Xây dựng component chính cho luồng demo", "Kết nối API và xử lý trạng thái loading/lỗi"],
  backend: ["Thiết kế schema dữ liệu & API contract", "Triển khai endpoint cốt lõi", "Thiết lập môi trường deploy & logging"],
  "ai-data": ["Chuẩn bị dữ liệu mẫu & tiêu chí đánh giá", "Xây dựng prompt/pipeline AI", "Đo chất lượng output và tinh chỉnh"],
  design: ["Phác thảo user flow & wireframe", "Thiết kế UI high-fidelity cho màn hình demo", "Chuẩn bị asset cho slide pitching"],
  product: ["Chốt problem statement & persona", "Quản lý task board và tiến độ", "Viết kịch bản demo & pitch deck"],
}

export function buildCharter(student: StudentProfile, selected: RecommendedStudent[]): CharterResponse {
  const members = [
    { studentId: student.id, name: student.name, role: student.desiredRole, isCurrentUser: true },
    ...selected.map((s) => ({ studentId: s.id, name: s.name, role: s.role, isCurrentUser: false })),
  ]
  const roles = new Set(members.map((m) => m.role))
  const missingRoles = (Object.keys(ROLE_TASKS) as Role[]).filter((r) => !roles.has(r))

  const meeting = findCommonMeeting([student.availability, ...selected.map((s) => s.availability)])

  const owner = (role: Role) => members.find((m) => m.role === role)?.name
  const productOwner = owner("product") ?? student.name

  const risks: string[] = []
  if (!meeting) risks.push("Không có khung giờ rảnh chung cho toàn đội — dễ chậm phản hồi.")
  if (missingRoles.includes("backend")) risks.push("Thiếu người phụ trách Backend — cân nhắc dùng BaaS (Supabase, Neon).")
  if (missingRoles.includes("design")) risks.push("Thiếu Designer — trải nghiệm demo có thể kém thuyết phục.")
  const lowCommit = selected.filter((s) => s.commitment === "low")
  if (lowCommit.length) risks.push(`${lowCommit.map((s) => s.name).join(", ")} có mức cam kết thấp — giao task ít phụ thuộc.`)
  if (members.length > 5) risks.push("Team đông hơn 5 người — chi phí phối hợp tăng.")
  if (!risks.length) risks.push("Chưa phát hiện rủi ro lớn — theo dõi tiến độ hằng ngày.")

  const recommendations = [
    meeting
      ? `Họp kickoff vào ${DAY_LABELS[meeting.day]} ${meeting.start}–${meeting.end} (giờ Việt Nam).`
      : "Dùng kênh chat chung + cập nhật bất đồng bộ mỗi 12 giờ.",
    "Chốt phạm vi MVP trước khi viết dòng code đầu tiên.",
    "Mỗi thành viên báo cáo tiến độ ngắn gọn cuối mỗi ngày.",
  ]

  return {
    competitionId: student.competitionId,
    teamObjective: `Xây dựng nguyên mẫu hoàn chỉnh, demo được end-to-end trong khuôn khổ HACK@HUSTLY 2026, với mục tiêu chung: ${GOAL_LABELS[student.goal].vi.toLowerCase()}.`,
    memberRoles: members,
    responsibilities: members.map((m) => ({ studentId: m.studentId, name: m.name, role: m.role, tasks: ROLE_TASKS[m.role] })),
    suggestedMeeting: meeting,
    first48HoursChecklist: [
      { id: "problem", label: "Thống nhất bài toán & người dùng mục tiêu", owner: productOwner },
      { id: "mvp", label: "Thống nhất MVP scope (tối đa 3 tính năng)", owner: productOwner },
      { id: "board", label: "Tạo task board chung (Notion/Trello)", owner: productOwner },
      { id: "repo", label: "Khởi tạo repo & quy ước nhánh Git", owner: owner("backend") ?? owner("frontend") ?? student.name },
      { id: "wireframe", label: "Hoàn thành wireframe luồng demo chính", owner: owner("design") ?? owner("frontend") ?? student.name },
      { id: "sync", label: meeting ? "Tổ chức buổi kickoff đầu tiên" : "Gửi cập nhật bất đồng bộ đầu tiên", owner: student.name },
    ],
    risks,
    recommendations,
  }
}
