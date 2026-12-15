import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getPunjab9thQuizResults, getPunjab9thQuizById } from "@/lib/punjab9thQuiz";
import { requireProgramAccess } from "@/lib/teacherAccess";
import { subjectLabelToSlug } from "@/lib/punjab9thSessions";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const quiz = await getPunjab9thQuizById(id);
  if (!quiz) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "punjab-9th", subjectLabelToSlug(quiz.subject) ?? quiz.subject);
  if (denied) return denied;
  const attempts = await getPunjab9thQuizResults(id);
  return NextResponse.json({ attempts });
}
