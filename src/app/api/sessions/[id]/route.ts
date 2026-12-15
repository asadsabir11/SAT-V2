import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateSession, deleteSession, getSessionById } from "@/lib/sessions";
import { requireProgramAccess, type TeacherProgram } from "@/lib/teacherAccess";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getSessionById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, existing.program as TeacherProgram, existing.subject);
  if (denied) return denied;
  const body = await req.json();
  await updateSession(id, body);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getSessionById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, existing.program as TeacherProgram, existing.subject);
  if (denied) return denied;
  await deleteSession(id);
  return NextResponse.json({ ok: true });
}
