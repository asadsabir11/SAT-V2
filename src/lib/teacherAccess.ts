import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import type { SessionUser } from "@/lib/auth";
import { PROGRAM_CATALOG, type TeacherProgram, type AccessGrant } from "@/lib/programCatalog";

export { PROGRAM_CATALOG, type TeacherProgram, type AccessGrant };

let ready = false;
async function ensureTable() {
  if (ready) return;
  await sql`
    CREATE TABLE IF NOT EXISTS teacher_access (
      id TEXT PRIMARY KEY,
      teacher_user_id TEXT NOT NULL,
      program TEXT NOT NULL,
      subject TEXT
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS teacher_access_teacher_idx ON teacher_access (teacher_user_id)`;
  ready = true;
}

const VALID_PROGRAMS = new Set(PROGRAM_CATALOG.map((p) => p.program));

/** Drops anything that isn't a real program, or a subject that doesn't belong to it — so a malformed request can't write junk grants. */
function sanitizeGrants(grants: unknown): AccessGrant[] {
  if (!Array.isArray(grants)) return [];
  const out: AccessGrant[] = [];
  for (const g of grants) {
    if (!g || typeof g !== "object") continue;
    const program = (g as { program?: unknown }).program;
    const subject = (g as { subject?: unknown }).subject;
    if (typeof program !== "string" || !VALID_PROGRAMS.has(program as TeacherProgram)) continue;
    const entry = PROGRAM_CATALOG.find((p) => p.program === program)!;
    if (subject === null || subject === undefined) {
      out.push({ program: program as TeacherProgram, subject: null });
    } else if (typeof subject === "string" && entry.subjects.some((s) => s.slug === subject)) {
      out.push({ program: program as TeacherProgram, subject });
    }
  }
  return out;
}

export async function getTeacherGrants(teacherUserId: string): Promise<AccessGrant[]> {
  await ensureTable();
  const rows = await sql`SELECT program, subject FROM teacher_access WHERE teacher_user_id = ${teacherUserId}`;
  return rows as AccessGrant[];
}

/** Fully replaces a teacher's grants — admin's checkbox save is always "this is the complete new set", not an incremental add. */
export async function replaceTeacherGrants(teacherUserId: string, grants: unknown): Promise<AccessGrant[]> {
  await ensureTable();
  const clean = sanitizeGrants(grants);
  await sql`DELETE FROM teacher_access WHERE teacher_user_id = ${teacherUserId}`;
  for (const g of clean) {
    await sql`INSERT INTO teacher_access (id, teacher_user_id, program, subject) VALUES (${crypto.randomUUID()}, ${teacherUserId}, ${g.program}, ${g.subject})`;
  }
  return clean;
}

export interface AccessChecker {
  isFounder: boolean;
  /**
   * Founders always pass. A teacher passes if they hold a whole-program grant
   * (subject: null) for `program`, or — when a specific `subject` is given —
   * a grant for that exact subject. Omitting `subject` just asks "does this
   * teacher have any access to this program at all" (dashboard section
   * visibility; subject-less programs like SAT/Amna Shamima only ever use
   * this form, since they can't hold per-subject grants).
   */
  allowed: (program: TeacherProgram, subject?: string | null) => boolean;
}

/** One grants lookup per request, reused for every allowed() check in that request — build this once at the top of a route handler. */
export async function getAccessChecker(session: SessionUser): Promise<AccessChecker> {
  if (session.role === "founder") return { isFounder: true, allowed: () => true };
  const grants = session.role === "teacher" ? await getTeacherGrants(session.id) : [];
  return {
    isFounder: false,
    allowed: (program, subject) => {
      const programGrants = grants.filter((g) => g.program === program);
      if (programGrants.length === 0) return false;
      if (programGrants.some((g) => g.subject === null)) return true;
      if (!subject) return true;
      return programGrants.some((g) => g.subject === subject);
    },
  };
}

/** Convenience one-shot version of getAccessChecker + allowed(), for routes that only need a single check. */
export async function teacherHasAccess(session: SessionUser, program: TeacherProgram, subject?: string | null): Promise<boolean> {
  const checker = await getAccessChecker(session);
  return checker.allowed(program, subject);
}

/** Returns a 403 NextResponse if the session can't touch this program/subject, otherwise null. Use right after the existing founder/teacher role check in each admin route. */
export async function requireProgramAccess(session: SessionUser, program: TeacherProgram, subject?: string | null): Promise<NextResponse | null> {
  const ok = await teacherHasAccess(session, program, subject);
  if (!ok) {
    return NextResponse.json({ error: "You don't have access to this program/subject" }, { status: 403 });
  }
  return null;
}

/** For list/GET endpoints: narrows a teacher's view down to only the program/subject combination they're granted, instead of flat-out blocking the whole list. Founders get everything back unfiltered. Works for both single-program lists (pass a fixed program) and mixed lists (programOf per item, e.g. /api/lectures spans all 5 programs). */
export async function filterByAccess<T>(session: SessionUser, items: T[], programOf: (item: T) => TeacherProgram, subjectOf: (item: T) => string | null | undefined): Promise<T[]> {
  const checker = await getAccessChecker(session);
  if (checker.isFounder) return items;
  return items.filter((item) => checker.allowed(programOf(item), subjectOf(item) ?? null));
}

/** Which programs a teacher has at least some access to — drives which top-level sections show on the /admin dashboard. Founders implicitly get all of them (caller should just skip calling this for founders). */
export async function accessibleProgramsFor(teacherUserId: string): Promise<Set<TeacherProgram>> {
  const grants = await getTeacherGrants(teacherUserId);
  return new Set(grants.map((g) => g.program));
}
