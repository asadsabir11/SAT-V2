import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateBankQuestion, deleteBankQuestion, getBankQuestionById } from "@/lib/questionBank";
import { requireProgramAccess } from "@/lib/teacherAccess";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getBankQuestionById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const deniedExisting = await requireProgramAccess(session, existing.program, existing.section);
  if (deniedExisting) return deniedExisting;
  const body = await req.json();
  if (!body.section || !body.topic || !body.text || !body.options || body.correct === undefined) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const prog = body.program === "o-level" ? "o-level" : "sat";
  const deniedNew = await requireProgramAccess(session, prog, body.section);
  if (deniedNew) return deniedNew;
  await updateBankQuestion(id, { ...body, program: prog });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getBankQuestionById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, existing.program, existing.section);
  if (denied) return denied;
  await deleteBankQuestion(id);
  return NextResponse.json({ ok: true });
}
