import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { updateALevelSession, deleteALevelSession } from "@/lib/aLevelSessions";
import { requireProgramAccess } from "@/lib/teacherAccess";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const denied = await requireProgramAccess(session, "a-level");
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json();
  await updateALevelSession(id, body);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const denied = await requireProgramAccess(session, "a-level");
  if (denied) return denied;
  const { id } = await params;
  await deleteALevelSession(id);
  return NextResponse.json({ ok: true });
}
