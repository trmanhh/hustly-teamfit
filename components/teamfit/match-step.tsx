import { ArrowRight, ChevronLeft, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { RecommendedStudent } from "@/lib/teamfit/types"
import { CandidateCard } from "./candidate-card"

export function MatchStep({
  candidates,
  selectedIds,
  onToggle,
  onBack,
  onSubmit,
}: {
  candidates: RecommendedStudent[]
  selectedIds: string[]
  onToggle: (id: string) => void
  onBack: () => void
  onSubmit: () => void
}) {
  const count = selectedIds.length
  const tooMany = count > 5

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
          <ChevronLeft aria-hidden="true" />
          Quay lại hồ sơ
        </Button>
        <span
          className="flex items-center gap-2 rounded-full bg-navy px-3 py-1 text-xs font-medium text-primary-foreground"
          aria-live="polite"
        >
          <Users className="size-3.5 text-teal" aria-hidden="true" />
          Đã chọn <span className="font-mono">{count}</span> đồng đội
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance">Gợi ý đồng đội</h1>
        <p className="text-sm text-muted-foreground text-pretty">
          AI matching — {candidates.length} ứng viên được xếp hạng theo độ tương thích với hồ sơ của bạn.
        </p>
      </div>

      {candidates.length === 0 ? (
        <p className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          Chưa có ứng viên phù hợp. Hãy điều chỉnh hồ sơ và thử lại.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {candidates.map((c) => (
            <li key={c.id}>
              <CandidateCard candidate={c} selected={selectedIds.includes(c.id)} onToggle={() => onToggle(c.id)} />
            </li>
          ))}
        </ul>
      )}

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse items-stretch justify-between gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur sm:flex-row sm:items-center">
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {tooMany ? (
            <span className="font-medium text-destructive">Tối đa 5 đồng đội cho một team.</span>
          ) : count === 0 ? (
            "Chọn ít nhất 1 đồng đội để tạo Team Charter."
          ) : (
            `Team gồm ${count + 1} thành viên (bao gồm bạn).`
          )}
        </p>
        <Button
          size="lg"
          disabled={count === 0 || tooMany}
          onClick={onSubmit}
          className="bg-coral text-coral-foreground hover:bg-coral/90"
        >
          Tạo Team Charter
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
