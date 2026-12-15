import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  createAssignment, listAssignments, deleteAssignment, getAssignmentById,
  getAllStudentsHomework, upsertHomework, HOMEWORK_PROGRAMS, type HomeworkProgram
} from "@/lib/parent-system";
import { sql } from "@/lib/db";
import { requireProgramAccess, type TeacherProgram } from "@/lib/teacherAccess";

function parseProgram(value: string | null): HomeworkProgram | null {
  return HOMEWORK_PROGRAMS.includes(value as HomeworkProgram) ? (value as HomeworkProgram) : null;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const program = parseProgram(new URL(req.url).searchParams.get("program"));
  if (!program) return NextResponse.json({ error: "A valid program (sat, amna-shamima, or a-level) is required" }, { status: 400 });
  const denied = await requireProgramAccess(session, program as TeacherProgram);
  if (denied) return denied;

  const weekNo = new URL(req.url).searchParams.get("week");
  const [assignments, students] = await Promise.all([
    listAssignments(program, weekNo ? Number(weekNo) : undefined),
    sql`SELECT id, name FROM users WHERE role = 'student' AND program = ${program} ORDER BY name`,
  ]);

  const submissions = weekNo
    ? await getAllStudentsHomework(Number(weekNo), program)
    : [];

  return NextResponse.json({ assignments, students, submissions });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  // Create assignment
  if (body.action === "create") {
    const { weekNo, title, dueAt } = body;
    const program = parseProgram(body.program);
    if (!weekNo || !title || !program) return NextResponse.json({ error: "weekNo, title, and a valid program are required" }, { status: 400 });
    const denied = await requireProgramAccess(session, program as TeacherProgram);
    if (denied) return denied;
    const id = await createAssignment(Number(weekNo), title, program, dueAt);
    return NextResponse.json({ ok: true, id });
  }

  // Mark submission
  if (body.action === "mark") {
    const { studentId, assignmentId, status } = body;
    if (!studentId || !assignmentId || !status) return NextResponse.json({ error: "studentId, assignmentId, status required" }, { status: 400 });
    const assignment = await getAssignmentById(assignmentId);
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    const denied = await requireProgramAccess(session, (assignment as { program: HomeworkProgram }).program as TeacherProgram);
    if (denied) return denied;
    await upsertHomework(studentId, assignmentId, status);
    return NextResponse.json({ ok: true });
  }

  // Delete assignment
  if (body.action === "delete") {
    const assignment = await getAssignmentById(body.id);
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    const denied = await requireProgramAccess(session, (assignment as { program: HomeworkProgram }).program as TeacherProgram);
    if (denied) return denied;
    await deleteAssignment(body.id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
