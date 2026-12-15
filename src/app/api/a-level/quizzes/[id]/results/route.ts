import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getALevelQuizResults, getALevelQuizById } from "@/lib/aLevelQuiz";
import { requireProgramAccess } from "@/lib/teacherAccess";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const quiz = await getALevelQuizById(id);
  if (!quiz) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "a-level", quiz.subject);
  if (denied) return denied;
  const attempts = await getALevelQuizResults(id);
  return NextResponse.json({ attempts });
}
