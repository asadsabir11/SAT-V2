import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getBankQuestions, addBankQuestion } from "@/lib/questionBank";
import { filterByAccess, requireProgramAccess } from "@/lib/teacherAccess";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const all = await getBankQuestions();
  const questions = await filterByAccess(session, all, (q) => q.program, (q) => q.section);
  return NextResponse.json({ questions });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const { section, topic, passage, text, options, correct, explanation, program } = body;
  if (!section || !topic || !text || !options || correct === undefined) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const prog = program === "o-level" ? "o-level" : "sat";
  const denied = await requireProgramAccess(session, prog, section);
  if (denied) return denied;
  const id = await addBankQuestion({
    program: prog,
    section, topic, passage: passage ?? "", text, options, correct,
    explanation: explanation ?? "", created_by: session.email,
  });
  return NextResponse.json({ id });
}
