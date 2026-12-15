import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAnnouncements, createAnnouncement } from "@/lib/announcements";
import { getUserProgram } from "@/lib/users";
import { createNotification } from "@/lib/notifications";
import { getAccessChecker, requireProgramAccess, type TeacherProgram } from "@/lib/teacherAccess";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Students only see their own program's announcements (plus legacy/general
  // ones with no program set). Founders see everything, unfiltered; teachers
  // managing the admin page see legacy/general posts plus their own granted
  // programs' posts.
  if (session.role === "student") {
    const program = session.program ?? await getUserProgram(session.email);
    const announcements = await getAnnouncements(program);
    return NextResponse.json({ announcements });
  }

  const all = await getAnnouncements();
  const checker = await getAccessChecker(session);
  const announcements = checker.isFounder ? all : all.filter((a) => a.program === null || checker.allowed(a.program as TeacherProgram));
  return NextResponse.json({ announcements });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { title, body, program } = await req.json();
  if (!title?.trim() || !body?.trim()) {
    return NextResponse.json({ error: "Title and body are required" }, { status: 400 });
  }
  if (program !== "sat" && program !== "o-level" && program !== "amna-shamima" && program !== "punjab-9th" && program !== "punjab-10th" && program !== "a-level") {
    return NextResponse.json({ error: "A valid program (SAT, O Level, 9th Class, 10th Class, A Level, or Amna Shamima) is required" }, { status: 400 });
  }
  const denied = await requireProgramAccess(session, program as TeacherProgram);
  if (denied) return denied;
  const id = await createAnnouncement({ title: title.trim(), body: body.trim(), created_by: session.email, program });
  await createNotification({
    type: "announcement",
    title: title.trim(),
    body: body.trim(),
    program,
  }).catch(console.error);
  return NextResponse.json({ id });
}
