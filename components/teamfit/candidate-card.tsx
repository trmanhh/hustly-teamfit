import { Check, CircleAlert, CircleCheck, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { COMMITMENT_LABELS, GOAL_LABELS } from "@/lib/teamfit/labels"
import type { Commitment, Goal, RecommendedStudent } from "@/lib/teamfit/types"
import { cn } from "@/lib/utils"
import { RoleBadge } from "./role-badge"
import { ScoreRing } from "./score-ring"

type LabelEntry = { vi?: string; en?: string }
type CandidateCardStudent = Omit<RecommendedStudent, "commitment" | "goal"> & {
  commitment?: Commitment
  goal?: Goal
}

function normalizeKey(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
}

function resolveLabel(map: Record<string, LabelEntry | undefined>, rawValue: unknown): string | undefined {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === "") {
    return undefined
  }

  const normalized = normalizeKey(rawValue)
  const direct = map[String(rawValue ?? "")]?.vi
  if (direct) return direct

  const matchedEntry = Object.entries(map).find(([key]) => normalizeKey(key) === normalized)?.[1]
  if (matchedEntry?.vi) return matchedEntry.vi

  return undefined
}

export function CandidateCard({
  candidate,
  selected,
  onToggle,
}: {
  candidate: CandidateCardStudent
  selected: boolean
  onToggle: () => void
}) {
  const headingId = `candidate-${candidate.id}`
  const commitmentLabel = resolveLabel(
    COMMITMENT_LABELS as Record<string, LabelEntry | undefined>,
    candidate.commitment,
  )
  const goalLabel = resolveLabel(GOAL_LABELS as Record<string, LabelEntry | undefined>, candidate.goal)
  const profileLabels = [
    commitmentLabel ? `Cam kết ${commitmentLabel.toLowerCase()}` : null,
    goalLabel,
  ].filter((label): label is string => Boolean(label))

  return (
    <article
      aria-labelledby={headingId}
      className={cn(
        "flex h-full flex-col gap-4 rounded-2xl border-2 bg-card p-4 transition-colors",
        selected ? "border-teal" : "border-transparent shadow-sm ring-1 ring-border",
      )}
    >
      <header className="flex items-start gap-3">
        <ScoreRing score={candidate.compatibilityScore} />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h3 id={headingId} className="truncate text-base font-semibold">
            {candidate.name}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <RoleBadge role={candidate.role} />
            {profileLabels.length > 0 && (
              <span className="text-[11px] text-muted-foreground">{profileLabels.join(" · ")}</span>
            )}
          </div>
        </div>
      </header>

      <p className="text-sm leading-relaxed text-slate-ink text-pretty">{candidate.matchingExplanation}</p>

      <ul className="flex flex-wrap gap-1.5" aria-label="Kỹ năng">
        {candidate.skills.map((s) => (
          <li key={s} className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-slate-ink">
            {s}
          </li>
        ))}
      </ul>

      <div className="grid gap-3 border-t pt-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <h4 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Điểm mạnh</h4>
          <ul className="flex flex-col gap-1.5">
            {candidate.strengths.map((s) => (
              <li key={s} className="flex gap-1.5 text-xs leading-relaxed">
                <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-1.5">
          <h4 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Rủi ro</h4>
          <ul className="flex flex-col gap-1.5">
            {candidate.risks.map((r) => (
              <li key={r} className="flex gap-1.5 text-xs leading-relaxed">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden="true" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Button
        variant={selected ? "default" : "outline"}
        aria-pressed={selected}
        onClick={onToggle}
        className={cn("mt-auto w-full", selected && "bg-teal text-teal-foreground hover:bg-teal/90")}
      >
        {selected ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
        {selected ? "Đã chọn" : "Chọn đồng đội"}
      </Button>
    </article>
  )
}
