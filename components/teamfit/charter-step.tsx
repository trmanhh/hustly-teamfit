import {
  CalendarClock,
  ChevronLeft,
  CircleAlert,
  CircleCheckBig,
  Lightbulb,
  Printer,
  RotateCcw,
  Target,
  TriangleAlert,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DAY_LABELS, ROLE_LABELS } from "@/lib/teamfit/labels"
import type { CharterResponse } from "@/lib/teamfit/types"
import { cn } from "@/lib/utils"
import { SectionCard } from "./form-primitives"
import { RoleBadge } from "./role-badge"

export function CharterStep({
  charter,
  checked,
  onToggleCheck,
  onBack,
  onRestart,
}: {
  charter: CharterResponse
  checked: Record<string, boolean>
  onToggleCheck: (id: string) => void
  onBack: () => void
  onRestart: () => void
}) {
  const memberRoles = Array.isArray(charter?.memberRoles) ? charter.memberRoles : []
  const responsibilities = Array.isArray(charter?.responsibilities) ? charter.responsibilities : []
  const checklist = Array.isArray(charter?.first48HoursChecklist) ? charter.first48HoursChecklist : []
  const risks = Array.isArray(charter?.risks) ? charter.risks : []
  const recommendations = Array.isArray(charter?.recommendations) ? charter.recommendations : []

  const doneCount = checklist.filter((item, idx) => Boolean(checked[item.id ?? `item-${idx}`])).length
  const total = checklist.length
  const meeting = charter?.suggestedMeeting
  const meetingDayLabel =
    meeting?.day !== undefined
      ? (DAY_LABELS as Record<string | number, string | undefined>)[meeting.day] ?? String(meeting.day)
      : ""

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2">
          <ChevronLeft aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <span className="flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
          <CircleCheckBig className="size-3.5" aria-hidden="true" />
          Team Charter đã sẵn sàng
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance">Team Charter & Kế hoạch</h1>
        <p className="text-sm text-muted-foreground">Team charter — {memberRoles.length} thành viên</p>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl bg-navy p-5 text-primary-foreground md:p-6">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal">
          <Target className="size-4" aria-hidden="true" />
          Mục tiêu chung · Team objective
        </span>
        <p className="text-lg font-semibold leading-relaxed text-pretty md:text-xl">
          {charter?.teamObjective ?? "Chưa có mục tiêu chung."}
        </p>
        <ul className="flex flex-wrap gap-2 pt-1" aria-label="Thành viên">
          {memberRoles.map((m, idx) => (
            <li
              key={m.studentId ?? `${m.name}-${idx}`}
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1 text-xs",
                m.isCurrentUser ? "bg-coral text-coral-foreground" : "bg-slate-ink",
              )}
            >
              <span className="font-medium">{m.isCurrentUser ? `Bạn - ${m.name}` : m.name}</span>
              <span className="font-mono opacity-80">{m.role}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-5 md:grid-cols-[1fr_20rem]">
        <SectionCard title="Vai trò & trách nhiệm" subtitle="Roles & responsibilities">
          <ul className="grid gap-3 sm:grid-cols-2">
            {responsibilities.map((r, idx) => {
              const isYou = memberRoles.find((m) => m.studentId === r.studentId)?.isCurrentUser
              const roleLabel =
                (ROLE_LABELS as Record<string, { vi?: string } | undefined>)[r.role]?.vi ?? String(r.role ?? "")
              const tasks = Array.isArray(r.tasks) ? r.tasks : []
              return (
                <li key={r.studentId ?? `${r.name}-${idx}`} className="flex flex-col gap-2 rounded-xl border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">
                      {isYou ? `Bạn - ${r.name}` : r.name}
                    </span>
                    <RoleBadge role={r.role} />
                  </div>
                  {roleLabel && <span className="text-[11px] text-muted-foreground">{roleLabel}</span>}
                  <ul className="flex flex-col gap-1">
                    {tasks.map((t, tIdx) => (
                      <li key={`${t}-${tIdx}`} className="flex gap-2 text-xs leading-relaxed text-slate-ink">
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-coral" aria-hidden="true" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
        </SectionCard>

        <div className="flex flex-col gap-5">
          <SectionCard title="Giờ họp đề xuất" subtitle="Suggested meeting">
            {meeting ? (
              <div className="flex items-center gap-3 rounded-xl bg-accent p-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-teal text-teal-foreground">
                  <CalendarClock className="size-5" aria-hidden="true" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold">{meetingDayLabel}</span>
                  <span className="font-mono text-base font-semibold">
                    {meeting.start} – {meeting.end}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">{meeting.timezone}</span>
                </div>
              </div>
            ) : (
              <div role="status" className="flex gap-2.5 rounded-xl border border-warning/30 bg-warning-surface p-3">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-semibold text-warning">Không tìm thấy khung giờ rảnh chung</p>
                  <p className="text-xs leading-relaxed text-slate-ink">Đề xuất thảo luận bất đồng bộ.</p>
                </div>
              </div>
            )}
          </SectionCard>

          <SectionCard title="Checklist 48 giờ đầu" subtitle={`${doneCount}/${total}`}>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={doneCount}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-label="Tiến độ checklist"
            >
              <div
                className="h-full rounded-full bg-coral transition-[width] duration-300"
                style={{ width: `${total ? (doneCount / total) * 100 : 0}%` }}
              />
            </div>
            {checklist.length === 0 ? (
              <p role="status" className="text-sm text-muted-foreground">
                Không có nhiệm vụ checklist được tạo.
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {checklist.map((item, idx) => {
                  const itemKey = item.id ?? `item-${idx}`
                  const id = `check-${itemKey}`
                  const isDone = Boolean(checked[itemKey])
                  return (
                    <li key={id}>
                      <label
                        htmlFor={id}
                        className="flex cursor-pointer items-start gap-2.5 rounded-lg p-2 transition-colors hover:bg-muted"
                      >
                        <Checkbox
                          id={id}
                          checked={isDone}
                          onCheckedChange={() => onToggleCheck(itemKey)}
                          className="mt-0.5 data-checked:border-coral data-checked:bg-coral"
                        />
                        <span className="flex flex-col">
                          <span className={cn("text-sm leading-snug", isDone && "text-muted-foreground line-through")}>
                            {item.label}
                          </span>
                          {item.owner && <span className="text-[11px] text-muted-foreground">{item.owner}</span>}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <SectionCard title="Rủi ro" subtitle="Risks">
          <ul className="flex flex-col gap-2">
            {risks.map((r, idx) => (
              <li key={`${r}-${idx}`} className="flex gap-2 text-sm leading-relaxed">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                {r}
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Khuyến nghị" subtitle="Recommendations">
          <ul className="flex flex-col gap-2">
            {recommendations.map((r, idx) => (
              <li key={`${r}-${idx}`} className="flex gap-2 text-sm leading-relaxed">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
                {r}
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end print:hidden">
        <Button variant="outline" size="lg" onClick={onRestart}>
          <RotateCcw aria-hidden="true" />
          Bắt đầu lại
        </Button>
        <Button size="lg" onClick={() => window.print()} className="bg-coral text-coral-foreground hover:bg-coral/90">
          <Printer aria-hidden="true" />
          In / Xuất PDF
        </Button>
      </div>
    </div>
  )
}
