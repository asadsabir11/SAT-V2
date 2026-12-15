import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getPunjab10thQuizResults, getPunjab10thQuizById } from "@/lib/punjab10thQuiz";
import { requireProgramAccess } from "@/lib/teacherAccess";
import { subjectLabelToSlug } from "@/lib/punjab10thSessions";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const quiz = await getPunjab10thQuizById(id);
  if (!quiz) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "punjab-10th", subjectLabelToSlug(quiz.subject) ?? quiz.subject);
  if (denied) return denied;
  const attempts = await getPunjab10thQuizResults(id);
  return NextResponse.json({ attempts });
}
