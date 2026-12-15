import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getQuizResults, getQuizById } from "@/lib/olevel-quiz";
import { requireProgramAccess } from "@/lib/teacherAccess";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const quiz = await getQuizById(id);
  if (!quiz) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "o-level", quiz.subject);
  if (denied) return denied;
  const attempts = await getQuizResults(id);
  return NextResponse.json({ attempts });
}
