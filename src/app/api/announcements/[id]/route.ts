import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteAnnouncement, getAnnouncementById } from "@/lib/announcements";
import { requireProgramAccess, type TeacherProgram } from "@/lib/teacherAccess";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getAnnouncementById(id);
  if (existing?.program) {
    const denied = await requireProgramAccess(session, existing.program as TeacherProgram);
    if (denied) return denied;
  }
  await deleteAnnouncement(id);
  return NextResponse.json({ ok: true });
}
