import { NextResponse } from "next/server"
import { buildCharter, buildMatch } from "@/lib/teamfit/engine"
import type { CharterRequest } from "@/lib/teamfit/types"

export async function POST(req: Request) {
  if (req.headers.get("x-simulate-error") === "1") {
    return NextResponse.json({ error: "Giả lập lỗi từ /api/charter" }, { status: 500 })
  }
  const body = (await req.json()) as CharterRequest
  const { recommendedStudents } = buildMatch(body.student)
  const selected = recommendedStudents.filter((s) => body.selectedStudentIds.includes(s.id))
  const data = buildCharter(body.student, selected)
  return NextResponse.json(data)
}
