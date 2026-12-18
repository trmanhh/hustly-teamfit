import { Badge } from "@/components/ui/badge"
import { ROLE_LABELS } from "@/lib/teamfit/labels"
import type { Role } from "@/lib/teamfit/types"

export function RoleBadge({ role }: { role: Role }) {
  return (
    <Badge variant="secondary" className="gap-1 font-mono" title={ROLE_LABELS[role].vi}>
      <span className="size-1.5 rounded-full bg-teal" aria-hidden="true" />
      {role}
    </Badge>
  )
}
