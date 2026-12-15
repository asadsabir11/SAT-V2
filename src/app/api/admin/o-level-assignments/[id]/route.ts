import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAssignmentById, updateAssignment, publishAssignment, unpublishAssignment, deleteAssignment } from "@/lib/oLevelAssignments";
import { OLEVEL_LECTURE_CATEGORIES } from "@/lib/lectures";
import { createNotification } from "@/lib/notifications";
import { requireProgramAccess } from "@/lib/teacherAccess";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const assignment = await getAssignmentById(id);
  if (!assignment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "o-level", assignment.category);
  if (denied) return denied;
  return NextResponse.json({ assignment });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getAssignmentById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const deniedExisting = await requireProgramAccess(session, "o-level", existing.category);
  if (deniedExisting) return deniedExisting;
  const body = await req.json();
  if (typeof body.category === "string" && body.category !== existing.category) {
    const deniedNew = await requireProgramAccess(session, "o-level", body.category);
    if (deniedNew) return deniedNew;
  }

  if (body.action === "publish") {
    await publishAssignment(id);
    const assignment = await getAssignmentById(id);
    if (assignment) {
      const due = assignment.due_at ? new Date(assignment.due_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : null;
      await createNotification({
        type: "assignment",
        title: `New assignment: ${assignment.title}`,
        body: due ? `Due ${due}` : null,
        link: `/o-level/assignments/${id}`,
        program: "o-level",
        subject: assignment.category,
      }).catch(console.error);
    }
    return NextResponse.json({ ok: true });
  }
  if (body.action === "unpublish") {
    await unpublishAssignment(id);
    return NextResponse.json({ ok: true });
  }
  if (typeof body.title === "string") {
    if (!OLEVEL_LECTURE_CATEGORIES.includes(body.category)) {
      return NextResponse.json({ error: "A valid subject is required" }, { status: 400 });
    }
    await updateAssignment(id, {
      title: body.title,
      description: body.description ?? "",
      category: body.category,
      due_at: body.due_at || null,
      max_marks: typeof body.max_marks === "number" && body.max_marks > 0 ? body.max_marks : null,
    });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const existing = await getAssignmentById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "o-level", existing.category);
  if (denied) return denied;
  await deleteAssignment(id);
  return NextResponse.json({ ok: true });
}
