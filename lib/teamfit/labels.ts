import type { Commitment, Day, Goal, Role } from "./types"

export const COMPETITION = {
  id: "hackathon-2026",
  name: "HACK HUSTLY 2026",
} as const

export const DEFAULT_USER = {
  id: "stu-001",
  name: "Nguyen An",
  competitionId: COMPETITION.id,
} as const

export const ROLE_LABELS: Record<Role, { vi: string; en: string }> = {
  frontend: { vi: "Giao diện", en: "Frontend" },
  backend: { vi: "Máy chủ", en: "Backend" },
  "ai-data": { vi: "AI & Dữ liệu", en: "AI / Data" },
  design: { vi: "Thiết kế UI/UX", en: "Design" },
  product: { vi: "Quản lý sản phẩm", en: "Product" },
}

export const COMMITMENT_LABELS: Record<Commitment, { vi: string; en: string }> = {
  high: { vi: "Cao", en: "High" },
  medium: { vi: "Trung bình", en: "Medium" },
  low: { vi: "Thấp", en: "Low" },
}

export const GOAL_LABELS: Record<Goal, { vi: string; en: string }> = {
  win: { vi: "Giành giải thưởng", en: "Win" },
  build: { vi: "Xây dựng sản phẩm", en: "Build" },
  learn: { vi: "Học hỏi", en: "Learn" },
}

export const DAY_LABELS: Record<Day, string> = {
  1: "Thứ 2",
  2: "Thứ 3",
  3: "Thứ 4",
  4: "Thứ 5",
  5: "Thứ 6",
  6: "Thứ 7",
  7: "Chủ Nhật",
}
