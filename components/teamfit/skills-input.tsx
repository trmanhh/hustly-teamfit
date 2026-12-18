"use client"

import { Plus, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FieldError } from "./form-primitives"

const MAX_SKILLS = 15

export function SkillsInput({
  skills,
  onChange,
  error,
}: {
  skills: string[]
  onChange: (skills: string[]) => void
  error?: string
}) {
  const [draft, setDraft] = useState("")
  const [localError, setLocalError] = useState<string>()

  const add = () => {
    const value = draft.trim().toLowerCase().replace(/\s+/g, "-")
    if (!value) return
    if (value.length > 30) return setLocalError("Mỗi kỹ năng tối đa 30 ký tự.")
    if (skills.includes(value)) return setLocalError("Kỹ năng đã tồn tại.")
    if (skills.length >= MAX_SKILLS) return setLocalError(`Tối đa ${MAX_SKILLS} kỹ năng.`)
    onChange([...skills, value])
    setDraft("")
    setLocalError(undefined)
  }

  const message = localError ?? error

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="skill-input">Thêm kỹ năng · Add skill</Label>
        <div className="flex gap-2">
          <Input
            id="skill-input"
            placeholder="vd: next.js, figma…"
            value={draft}
            maxLength={30}
            aria-invalid={!!message}
            aria-describedby={message ? "skills-error" : undefined}
            onChange={(e) => {
              setDraft(e.target.value)
              setLocalError(undefined)
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== ",") return
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              e.preventDefault()
              add()
            }}
          />
          <Button type="button" variant="outline" onClick={add} disabled={!draft.trim()}>
            <Plus aria-hidden="true" />
            Thêm
          </Button>
        </div>
        <FieldError id="skills-error" message={message} />
      </div>

      {skills.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Danh sách kỹ năng">
          {skills.map((skill) => (
            <li
              key={skill}
              className="flex items-center gap-1 rounded-full border border-teal/40 bg-accent py-1 pr-1 pl-3 font-mono text-xs"
            >
              {skill}
              <button
                type="button"
                onClick={() => onChange(skills.filter((s) => s !== skill))}
                className="flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-navy hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                aria-label={`Xóa kỹ năng ${skill}`}
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-muted-foreground">Chưa có kỹ năng nào.</p>
      )}
      <p className="text-[11px] text-muted-foreground">
        {skills.length}/{MAX_SKILLS} · Nhấn Enter để thêm nhanh
      </p>
    </div>
  )
}
