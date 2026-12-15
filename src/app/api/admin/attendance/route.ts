import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAttendanceForSession, upsertAttendance } from "@/lib/parent-system";
import { getSessionById, getAllSessions, sessionSubjectSlug } from "@/lib/sessions";
import { filterByAccess, requireProgramAccess, type TeacherProgram } from "@/lib/teacherAccess";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessionId = new URL(req.url).searchParams.get("sessionId");
  if (!sessionId) return NextResponse.json({ error: "sessionId required" }, { status: 400 });

  const liveSession = await getSessionById(sessionId);
  if (!liveSession) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, liveSession.program as TeacherProgram, sessionSubjectSlug(liveSession));
  if (denied) return denied;

  const attendance = await getAttendanceForSession(sessionId);
  return NextResponse.json({ attendance });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { sessionId, records } = await req.json() as {
    sessionId: string;
    records: { studentId: string; status: "present" | "late" | "absent" }[];
  };

  if (!sessionId || !Array.isArray(records)) {
    return NextResponse.json({ error: "sessionId and records required" }, { status: 400 });
  }

  const liveSession = await getSessionById(sessionId);
  if (!liveSession) return NextResponse.json({ error: "Session not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, liveSession.program as TeacherProgram, sessionSubjectSlug(liveSession));
  if (denied) return denied;

  await Promise.all(records.map(r => upsertAttendance(r.studentId, sessionId, r.status)));
  return NextResponse.json({ ok: true });
}

// List live sessions for the selector, optionally scoped to one program
export async function OPTIONS(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const program = new URL(req.url).searchParams.get("program");
  const all = await getAllSessions();
  const scoped = program ? all.filter((s) => s.program === program) : all;
  const sessions = await filterByAccess(session, scoped, (s) => s.program as TeacherProgram, sessionSubjectSlug);
  return NextResponse.json({ sessions: sessions.slice(0, 50).map((s) => ({ id: s.id, title: s.title, scheduled_at: s.scheduled_at })) });
}
