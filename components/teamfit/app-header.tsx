import Image from "next/image"
import { Switch } from "@/components/ui/switch"
import { COMPETITION } from "@/lib/teamfit/labels"

export function AppHeader({
  simulateError,
  onSimulateErrorChange,
}: {
  simulateError: boolean
  onSimulateErrorChange: (value: boolean) => void
}) {
  return (
    <header className="bg-navy text-primary-foreground">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative size-9 overflow-hidden rounded-lg">
            <Image
              src="/icon.jpg"
              alt=""
              fill
              sizes="36px"
              className="object-cover"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight">
              hustly<span className="text-teal">space</span> · TeamFit AI
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-primary-foreground/60">
              {COMPETITION.name}
            </span>
          </div>
        </div>

        <label className="flex items-center gap-2 rounded-full bg-slate-ink px-3 py-1.5 text-xs print:hidden">
          <span className="flex flex-col leading-tight">
            <span className="font-medium">Giả lập lỗi API</span>
            <span className="text-[10px] text-primary-foreground/60">Simulate API error</span>
          </span>
          <Switch
            checked={simulateError}
            onCheckedChange={onSimulateErrorChange}
            aria-label="Giả lập lỗi API"
            className="data-checked:bg-coral"
          />
        </label>
      </div>
    </header>
  )
}
