import { RotateCw, TriangleAlert, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ErrorBanner({
  message,
  onRetry,
  onDismiss,
}: {
  message: string
  onRetry: () => void
  onDismiss: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center"
    >
      <TriangleAlert className="size-5 shrink-0 text-destructive" aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-sm font-semibold text-destructive">Yêu cầu thất bại · Request failed</p>
        <p className="text-sm text-slate-ink">{message}</p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          Thử lại
        </Button>
        <Button size="icon-sm" variant="ghost" onClick={onDismiss} aria-label="Đóng thông báo lỗi">
          <X aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
