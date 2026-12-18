import { Badge } from "@/components/ui/badge"
import { ROLE_LABELS } from "@/lib/teamfit/labels"
import type { Role } from "@/lib/teamfit/types"

type RoleLabelEntry = { vi?: string; en?: string }

function normalizeRoleKey(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
}

function resolveRoleLabel(role: unknown): string {
  const labelsMap = ROLE_LABELS as Record<string, RoleLabelEntry | undefined>
  const raw = String(role ?? "").trim()
  if (!raw) return "Chưa rõ vai trò"

  const direct = labelsMap[raw]?.vi
  if (direct) return direct

  const normalized = normalizeRoleKey(raw)
  const matched = Object.entries(labelsMap).find(
    ([key]) => normalizeRoleKey(key) === normalized,
  )?.[1]?.vi

  return matched ?? raw
}

export function RoleBadge({ role }: { role: Role | string | undefined }) {
  const title = resolveRoleLabel(role)
  const displayRole = String(role ?? "").trim() || "role"

  return (
    <Badge variant="secondary" className="gap-1 font-mono" title={title}>
      <span className="size-1.5 rounded-full bg-teal" aria-hidden="true" />
      {displayRole}
    </Badge>
  )
}
