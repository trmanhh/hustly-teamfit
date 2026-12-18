"use client"

import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DAY_LABELS } from "@/lib/teamfit/labels"
import type { AvailabilitySlot, Day } from "@/lib/teamfit/types"
import { FieldError, selectClassName } from "./form-primitives"

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const

export function AvailabilityEditor({
  slots,
  onChange,
  errors,
  listError,
}: {
  slots: AvailabilitySlot[]
  onChange: (slots: AvailabilitySlot[]) => void
  errors?: Record<number, string>
  listError?: string
}) {
  const updateSlot = (index: number, patch: Partial<AvailabilitySlot>) =>
    onChange(slots.map((s, i) => (i === index ? { ...s, ...patch } : s)))

  return (
    <div className="flex flex-col gap-3">
      {slots.length > 0 && (
        <div className="hidden grid-cols-[1.2fr_1fr_1fr_auto] gap-2 px-0.5 text-[11px] font-medium text-muted-foreground sm:grid">
          <span>Ngày · Day</span>
          <span>Bắt đầu · Start</span>
          <span>Kết thúc · End</span>
          <span className="w-8" />
        </div>
      )}

      <ul className="flex flex-col gap-2">
        {slots.map((slot, i) => {
          const error = errors?.[i]
          const errorId = `slot-${i}-error`
          return (
            <li key={i} className="flex flex-col gap-1">
              <div className="grid grid-cols-[1fr_1fr_auto] gap-2 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
                <select
                  aria-label={`Ngày của khung giờ ${i + 1}`}
                  className={`${selectClassName} col-span-2 sm:col-span-1`}
                  value={slot.day}
                  onChange={(e) => updateSlot(i, { day: Number(e.target.value) as Day })}
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {DAY_LABELS[d]}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onChange(slots.filter((_, idx) => idx !== i))}
                  aria-label={`Xóa khung giờ ${i + 1}`}
                  className="text-muted-foreground hover:text-destructive sm:order-last"
                >
                  <Trash2 aria-hidden="true" />
                </Button>
                <Input
                  type="time"
                  aria-label={`Giờ bắt đầu khung ${i + 1}`}
                  value={slot.start}
                  aria-invalid={!!error}
                  aria-describedby={error ? errorId : undefined}
                  onChange={(e) => updateSlot(i, { start: e.target.value })}
                  className="font-mono"
                />
                <Input
                  type="time"
                  aria-label={`Giờ kết thúc khung ${i + 1}`}
                  value={slot.end}
                  aria-invalid={!!error}
                  aria-describedby={error ? errorId : undefined}
                  onChange={(e) => updateSlot(i, { end: e.target.value })}
                  className="col-span-1 font-mono"
                />
              </div>
              <FieldError id={errorId} message={error} />
            </li>
          )
        })}
      </ul>

      <FieldError id="availability-error" message={listError} />

      <Button
        type="button"
        variant="outline"
        className="w-full border-dashed"
        disabled={slots.length >= 21}
        onClick={() => onChange([...slots, { day: 1, start: "19:00", end: "21:00" }])}
      >
        <Plus aria-hidden="true" />
        Thêm khung giờ
      </Button>
    </div>
  )
}
