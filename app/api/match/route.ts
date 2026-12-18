import { NextResponse } from "next/server"
import { buildMatch } from "@/lib/teamfit/engine"
import type { MatchRequest } from "@/lib/teamfit/types"

export async function POST(req: Request) {
  if (req.headers.get("x-simulate-error") === "1") {
    return NextResponse.json({ error: "Giả lập lỗi từ /api/match" }, { status: 500 })
  }
  const body = (await req.json()) as MatchRequest
  const data = buildMatch(body.student)
  return NextResponse.json(data)
}
