"use client"

import { useRef, useState } from "react"
import { postCharter, postMatch } from "@/lib/teamfit/api-client"
import { DEFAULT_USER } from "@/lib/teamfit/labels"
import type { CharterResponse, MatchResponse, StudentProfile } from "@/lib/teamfit/types"
import { AppHeader } from "./app-header"
import { CharterStep } from "./charter-step"
import { ErrorBanner } from "./error-banner"
import { LoadingPanel } from "./loading-panel"
import { MatchStep } from "./match-step"
import { ProfileStep } from "./profile-step"
import { StepIndicator, type WizardStep } from "./step-indicator"

const INITIAL_PROFILE: StudentProfile = {
  id: DEFAULT_USER.id,
  name: DEFAULT_USER.name,
  competitionId: DEFAULT_USER.competitionId,
  desiredRole: "frontend",
  skills: ["react", "typescript", "ui-ux"],
  commitment: "high",
  goal: "win",
  availability: [
    { day: 6, start: "19:00", end: "22:00" },
    { day: 7, start: "09:00", end: "12:00" },
  ],
}

type Pending = null | "match" | "charter"
type WizardError = { message: string; kind: "match" | "charter" } | null

export function TeamFitWizard() {
  const [step, setStep] = useState<WizardStep>(1)
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE)
  const [match, setMatch] = useState<MatchResponse | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [charter, setCharter] = useState<CharterResponse | null>(null)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [pending, setPending] = useState<Pending>(null)
  const [error, setError] = useState<WizardError>(null)
  const [simulateError, setSimulateError] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const startRequest = () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setError(null)
    return controller
  }

  const buildNormalizedProfile = (): StudentProfile =>
    ({
      ...profile,
      role: profile.desiredRole,
    }) as StudentProfile

  const runMatch = async () => {
    const controller = startRequest()
    setPending("match")
    try {
      const normalizedProfile = buildNormalizedProfile()
      const competitionId = profile.competitionId || "hackathon-2026"

      const result = await postMatch(
        {
          competitionId,
          studentProfile: normalizedProfile,
        } as Parameters<typeof postMatch>[0],
        simulateError,
        controller.signal,
      )

      const recommended = Array.isArray(result?.recommendedStudents)
        ? result.recommendedStudents
        : []
      const validIds = new Set(recommended.map((s) => s.id))

      setMatch({ ...result, recommendedStudents: recommended })
      setSelectedIds((ids) => ids.filter((id) => validIds.has(id)))
      setStep(2)
    } catch (e) {
      if (controller.signal.aborted) return
      setError({ message: (e as Error).message || "Không thể khớp đồng đội.", kind: "match" })
    } finally {
      if (abortRef.current === controller) {
        setPending(null)
      }
    }
  }

  const runCharter = async () => {
    const controller = startRequest()
    setPending("charter")
    try {
      const normalizedProfile = buildNormalizedProfile()
      const competitionId = profile.competitionId || "hackathon-2026"

      const result = await postCharter(
        {
          competitionId,
          currentStudentProfile: normalizedProfile,
          selectedStudentIds: selectedIds,
        } as unknown as Parameters<typeof postCharter>[0],
        simulateError,
        controller.signal,
      )

      const studentNames = new Map(
        [
          [profile.id, profile.name],
          ...(match?.recommendedStudents ?? []).map((student) => [student.id, student.name] as const),
        ],
      )
      const memberRoles = result.memberRoles.map((member) => ({
        studentId: member.studentId,
        name: studentNames.get(member.studentId) ?? member.studentId,
        role: member.role,
        isCurrentUser: member.studentId === profile.id,
      }))
      const responsibilities = result.responsibilities.map((responsibility) => {
        const member = memberRoles.find((item) => item.studentId === responsibility.studentId)
        if (!member) {
          throw new Error("Charter response membership is incomplete.")
        }
        return {
          studentId: responsibility.studentId,
          name: member.name,
          role: member.role,
          tasks: responsibility.tasks,
        }
      })

      setChecked({})
      setCharter({
        competitionId: result.competitionId,
        teamObjective: result.teamObjective,
        memberRoles,
        responsibilities,
        suggestedMeeting: result.suggestedMeetingTime,
        first48HoursChecklist: result.first48HourChecklist.map((label, index) => ({
          id: `ai-task-${index}`,
          label,
        })),
        risks: result.risks,
        recommendations: result.recommendations,
      })
      setStep(3)
    } catch (e) {
      if (controller.signal.aborted) return
      setError({ message: (e as Error).message || "Không thể tạo Team Charter.", kind: "charter" })
    } finally {
      if (abortRef.current === controller) {
        setPending(null)
      }
    }
  }

  const cancelPending = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setPending(null)
  }

  const goTo = (next: WizardStep) => {
    setError(null)
    setStep(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const toggleSelected = (id: string) => {
    if (id === profile.id) return
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]))
    setCharter(null)
    setChecked({})
  }

  const updateProfile = (next: StudentProfile) => {
    setProfile(next)
    setMatch(null)
    setCharter(null)
    setChecked({})
  }

  const retry = () => {
    if (error?.kind === "match") void runMatch()
    else if (error?.kind === "charter") void runCharter()
  }

  const restart = () => {
    setMatch(null)
    setSelectedIds([])
    setCharter(null)
    setChecked({})
    goTo(1)
  }

  return (
    <div className="min-h-dvh">
      <AppHeader simulateError={simulateError} onSimulateErrorChange={setSimulateError} />

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 md:py-8">
        <StepIndicator
          current={step}
          canVisit={(s) => s === 1 || (s === 2 && !!match) || (s === 3 && !!charter)}
          onNavigate={(s) => !pending && goTo(s)}
        />

        {simulateError && (
          <p className="rounded-lg border border-dashed border-coral/50 bg-card px-3 py-2 text-xs text-muted-foreground print:hidden">
            <span className="font-semibold text-coral">Chế độ giả lập lỗi đang bật.</span> Mọi request tới{" "}
            <code className="font-mono">/api/match</code> và <code className="font-mono">/api/charter</code> sẽ trả về
            lỗi.
          </p>
        )}

        {error && <ErrorBanner message={error.message} onRetry={retry} onDismiss={() => setError(null)} />}

        {pending ? (
          <LoadingPanel kind={pending} onCancel={cancelPending} />
        ) : step === 1 ? (
          <ProfileStep profile={profile} onChange={updateProfile} onSubmit={runMatch} />
        ) : step === 2 && match ? (
          <MatchStep
            candidates={match.recommendedStudents}
            selectedIds={selectedIds}
            onToggle={toggleSelected}
            onBack={() => goTo(1)}
            onSubmit={runCharter}
          />
        ) : step === 3 && charter ? (
          <CharterStep
            charter={charter}
            checked={checked}
            onToggleCheck={(id) => setChecked((c) => ({ ...c, [id]: !c[id] }))}
            onBack={() => goTo(2)}
            onRestart={restart}
          />
        ) : null}
      </main>
    </div>
  )
}
