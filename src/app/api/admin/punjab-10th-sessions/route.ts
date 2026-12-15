import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAllPunjab10thSessions, createPunjab10thSession, subjectLabelToSlug, type Punjab10thStudyGroup } from "@/lib/punjab10thSessions";
import { filterByAccess, requireProgramAccess } from "@/lib/teacherAccess";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const all = await getAllPunjab10thSessions();
  const sessions = await filterByAccess(session, all, () => "punjab-10th", (s) => subjectLabelToSlug(s.subject) ?? s.subject);
  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const { subject, studyGroup, title, meetingLink, scheduledAt, isActive } = body;
  if (!subject?.trim() || !studyGroup || !title?.trim() || !meetingLink?.trim() || !scheduledAt) {
    return NextResponse.json({ error: "subject, studyGroup, title, meetingLink and scheduledAt are required" }, { status: 400 });
  }
  if (!["Biology", "Computer Science", "Both"].includes(studyGroup)) {
    return NextResponse.json({ error: "Invalid studyGroup" }, { status: 400 });
  }
  const denied = await requireProgramAccess(session, "punjab-10th", subjectLabelToSlug(subject.trim()) ?? subject.trim());
  if (denied) return denied;

  const id = await createPunjab10thSession({
    subject: subject.trim(),
    study_group: studyGroup as Punjab10thStudyGroup,
    title: title.trim(),
    meeting_link: meetingLink.trim(),
    scheduled_at: scheduledAt,
    is_active: isActive !== false,
    created_by: session.email,
  });
  return NextResponse.json({ ok: true, id });
}
