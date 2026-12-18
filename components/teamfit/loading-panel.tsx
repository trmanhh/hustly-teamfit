import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

const COPY = {
  match: {
    endpoint: "POST /api/match",
    title: "AI đang phân tích hồ sơ của bạn…",
    steps: ["Đối chiếu vai trò & kỹ năng", "So khớp lịch rảnh", "Tính điểm tương thích"],
  },
  charter: {
    endpoint: "POST /api/charter",
    title: "Đang soạn Team Charter…",
    steps: ["Phân vai & trách nhiệm", "Tìm giờ họp chung", "Lập checklist 48 giờ đầu"],
  },
} as const

export function LoadingPanel({ kind, onCancel }: { kind: keyof typeof COPY; onCancel: () => void }) {
  const copy = COPY[kind]
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="flex flex-col items-center gap-5 rounded-2xl border bg-card px-6 py-14 text-center"
    >
      <div className="relative flex size-16 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-teal/20" aria-hidden="true" />
        <Loader2 className="size-9 animate-spin text-coral" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-balance">{copy.title}</h2>
        <code className="font-mono text-xs text-muted-foreground">{copy.endpoint}</code>
      </div>
      <ul className="flex flex-wrap justify-center gap-2">
        {copy.steps.map((s, i) => (
          <li
            key={s}
            className="animate-pulse rounded-full bg-muted px-3 py-1 text-xs text-slate-ink"
            style={{ animationDelay: `${i * 250}ms` }}
          >
            {s}
          </li>
        ))}
      </ul>
      <Button variant="ghost" size="sm" onClick={onCancel}>
        Hủy
      </Button>
    </section>
  )
}
