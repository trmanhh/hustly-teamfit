import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

export type WizardStep = 1 | 2 | 3

const STEPS: { id: WizardStep; vi: string; en: string }[] = [
  { id: 1, vi: "Hồ sơ sinh viên", en: "Student Profile" },
  { id: 2, vi: "Gợi ý đồng đội", en: "AI Matching" },
  { id: 3, vi: "Team Charter", en: "Team Plan" },
]

export function StepIndicator({
  current,
  canVisit,
  onNavigate,
}: {
  current: WizardStep
  canVisit: (step: WizardStep) => boolean
  onNavigate: (step: WizardStep) => void
}) {
  return (
    <nav aria-label="Tiến trình" className="print:hidden">
      <ol className="grid grid-cols-3 gap-2">
        {STEPS.map((s) => {
          const done = s.id < current
          const active = s.id === current
          const enabled = canVisit(s.id) && !active
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!enabled}
                onClick={() => onNavigate(s.id)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl border bg-card p-2.5 text-left transition-colors",
                  active ? "border-navy shadow-sm" : "border-border",
                  enabled && "hover:border-teal",
                  !enabled && !active && "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold",
                    active && "bg-coral text-coral-foreground",
                    done && "bg-teal text-teal-foreground",
                    !active && !done && "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-4" aria-hidden="true" /> : s.id}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className={cn("truncate text-sm font-semibold", !active && "text-muted-foreground")}>{s.vi}</span>
                  <span className="hidden truncate text-[11px] text-muted-foreground sm:block">{s.en}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
