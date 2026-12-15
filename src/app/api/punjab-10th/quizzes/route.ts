import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAllPunjab10thQuizzes, getPublishedPunjab10thQuizzesBySubject, createPunjab10thQuiz } from "@/lib/punjab10thQuiz";
import { PUNJAB_10TH_SUBJECTS } from "@/lib/punjab10thSessions";
import { getPunjab10thAccessLevel } from "@/lib/punjab10thAccess";
import { subjectLabelToSlug } from "@/lib/punjab10thSessions";
import { filterByAccess, requireProgramAccess } from "@/lib/teacherAccess";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subjectParam = req.nextUrl.searchParams.get("subject");

  if (session.role === "founder" || session.role === "teacher") {
    const all = await getAllPunjab10thQuizzes();
    const quizzes = await filterByAccess(session, all, () => "punjab-10th", (q) => subjectLabelToSlug(q.subject) ?? q.subject);
    return NextResponse.json({ quizzes });
  }

  if (session.role !== "student" || session.program !== "punjab-10th") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!subjectParam || !(PUNJAB_10TH_SUBJECTS as readonly string[]).includes(subjectParam)) {
    return NextResponse.json({ error: "subject is required" }, { status: 400 });
  }

  // Flat access, not per-subject — the whole account is unlocked or not,
  // matching the flat PKR 10,000/mo pricing (see punjab10thAccess.ts).
  const access = await getPunjab10thAccessLevel(session.email);
  if (access !== "unlocked") {
    return NextResponse.json({ quizzes: [], access });
  }
  const quizzes = await getPublishedPunjab10thQuizzesBySubject(subjectParam);
  return NextResponse.json({ quizzes, access });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { subject, title, description } = await req.json();
  if (!title || !subject || !(PUNJAB_10TH_SUBJECTS as readonly string[]).includes(subject)) {
    return NextResponse.json({ error: "subject and title are required" }, { status: 400 });
  }
  const denied = await requireProgramAccess(session, "punjab-10th", subjectLabelToSlug(subject) ?? subject);
  if (denied) return denied;
  const id = await createPunjab10thQuiz(subject, title, description ?? "", session.email);
  return NextResponse.json({ id });
}
