"use client"

import { ArrowRight, Lock } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { COMMITMENT_LABELS, COMPETITION, GOAL_LABELS, ROLE_LABELS } from "@/lib/teamfit/labels"
import { COMMITMENTS, GOALS, ROLES, type Role, type StudentProfile } from "@/lib/teamfit/types"
import { hasErrors, validateProfile, type ProfileErrors } from "@/lib/teamfit/validation"
import { AvailabilityEditor } from "./availability-editor"
import { FieldError, SectionCard, selectClassName } from "./form-primitives"
import { OptionGroup } from "./option-group"
import { SkillsInput } from "./skills-input"

export function ProfileStep({
  profile,
  onChange,
  onSubmit,
}: {
  profile: StudentProfile
  onChange: (profile: StudentProfile) => void
  onSubmit: () => void
}) {
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [submitted, setSubmitted] = useState(false)

  const update = (patch: Partial<StudentProfile>) => {
    const next = { ...profile, ...patch }
    onChange(next)
    if (submitted) setErrors(validateProfile(next))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const result = validateProfile(profile)
    setErrors(result)
    if (!hasErrors(result)) {
      onSubmit()
      return
    }
    const form = e.currentTarget as HTMLFormElement
    requestAnimationFrame(() => {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance">Hồ sơ sinh viên</h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Student profile — AI dùng thông tin này để tìm đồng đội bổ trợ cho bạn.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <SectionCard title="Thông tin cơ bản" subtitle="Basics">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Cuộc thi · Competition</span>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed bg-muted px-3 py-2">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span className="size-2 rounded-full bg-coral" aria-hidden="true" />
                {COMPETITION.name}
              </span>
              <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                <Lock className="size-3" aria-hidden="true" />
                {COMPETITION.id}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="full-name">Họ và tên · Full name</Label>
              <span className="font-mono text-[11px] text-muted-foreground">id: {profile.id}</span>
            </div>
            <Input
              id="full-name"
              value={profile.name}
              maxLength={80}
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "full-name-error" : undefined}
              onChange={(e) => update({ name: e.target.value })}
            />
            <FieldError id="full-name-error" message={errors.name} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="role">Vai trò mong muốn · Desired role</Label>
            <select
              id="role"
              className={selectClassName}
              value={profile.desiredRole}
              onChange={(e) => update({ desiredRole: e.target.value as Role })}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r].vi} ({r})
                </option>
              ))}
            </select>
          </div>

          <OptionGroup
            legend="Mức độ cam kết · Commitment"
            name="commitment"
            value={profile.commitment}
            options={[...COMMITMENTS].reverse().map((c) => ({ value: c, label: COMMITMENT_LABELS[c].vi, hint: c }))}
            onChange={(commitment) => update({ commitment })}
          />

          <OptionGroup
            legend="Mục tiêu · Goal"
            name="goal"
            value={profile.goal}
            options={[...GOALS].reverse().map((g) => ({ value: g, label: GOAL_LABELS[g].vi, hint: g }))}
            onChange={(goal) => update({ goal })}
          />
        </SectionCard>

        <div className="flex flex-col gap-5">
          <SectionCard title="Kỹ năng" subtitle="Skills">
            <SkillsInput skills={profile.skills} onChange={(skills) => update({ skills })} error={errors.skills} />
          </SectionCard>

          <SectionCard title="Thời gian rảnh" subtitle="Availability · Asia/Ho_Chi_Minh">
            <AvailabilityEditor
              slots={profile.availability}
              onChange={(availability) => update({ availability })}
              errors={errors.slots}
              listError={errors.availability}
            />
          </SectionCard>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 flex flex-col-reverse items-stretch justify-between gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur sm:flex-row sm:items-center">
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {submitted && hasErrors(errors) ? (
            <span className="font-medium text-destructive">Vui lòng sửa các lỗi được đánh dấu trước khi tiếp tục.</span>
          ) : (
            "Dữ liệu được giữ nguyên khi bạn quay lại bước này."
          )}
        </p>
        <Button type="submit" size="lg" className="bg-coral text-coral-foreground hover:bg-coral/90">
          Tìm đồng đội với AI
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </form>
  )
}
