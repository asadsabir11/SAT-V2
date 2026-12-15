import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAssignmentById, getSubmissionById, gradeSubmission } from "@/lib/punjab10thAssignments";
import { createNotification } from "@/lib/notifications";
import { sql } from "@/lib/db";
import { requireProgramAccess } from "@/lib/teacherAccess";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string; subId: string }> }) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, subId } = await params;
  const assignment = await getAssignmentById(id);
  if (!assignment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "punjab-10th", assignment.category);
  if (denied) return denied;
  const { marks, feedback } = await req.json();
  if (typeof marks !== "number" || marks < 0) {
    return NextResponse.json({ error: "A valid marks value is required" }, { status: 400 });
  }

  await gradeSubmission(subId, marks, feedback?.trim() || null, session.email);

  const submission = await getSubmissionById(subId);
  if (assignment && submission) {
    const userRows = await sql`SELECT id FROM users WHERE email = ${submission.student_email} LIMIT 1`;
    const studentUserId = (userRows[0] as { id: string } | undefined)?.id ?? null;
    await createNotification({
      type: "assignment",
      title: `Your assignment "${assignment.title}" was graded`,
      body: `${marks}${assignment.max_marks ? `/${assignment.max_marks}` : ""}${feedback?.trim() ? ` — ${feedback.trim()}` : ""}`,
      link: `/punjab-board-10th-class/portal/${assignment.category}/assignments/${id}`,
      program: "punjab-10th",
      subject: assignment.category,
      studentUserId,
    }).catch(console.error);
  }

  return NextResponse.json({ ok: true });
}
