import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getPaperById, updatePaper, publishPaper, unpublishPaper, deletePaper } from "@/lib/past-papers";
import { getOLevelSubjectAccess } from "@/lib/olevelAccess";
import { requireProgramAccess } from "@/lib/teacherAccess";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const paper = await getPaperById(id);
  if (!paper) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if ((session.role === "founder" || session.role === "teacher")) {
    const denied = await requireProgramAccess(session, "o-level", paper.subject);
    if (denied) return denied;
    return NextResponse.json({ paper });
  }
  if (session.role !== "student" || !paper.is_published) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const access = await getOLevelSubjectAccess(session.email, paper.subject);
  if (access !== "unlocked") {
    return NextResponse.json({ error: "Access denied. Unlock this subject to view this paper." }, { status: 403 });
  }
  return NextResponse.json({ paper });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getPaperById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "o-level", existing.subject);
  if (denied) return denied;
  const body = await req.json();
  if (body.action === "publish") { await publishPaper(id); return NextResponse.json({ ok: true }); }
  if (body.action === "unpublish") { await unpublishPaper(id); return NextResponse.json({ ok: true }); }
  await updatePaper(id, body);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getPaperById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "o-level", existing.subject);
  if (denied) return denied;
  await deletePaper(id);
  return NextResponse.json({ ok: true });
}
