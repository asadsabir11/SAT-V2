import { sql } from "@/lib/db";

// Deliberately NOT reusing sessions.ts's exported functions — that file's
// Session.subject is typed as OLevelLectureCategory, a strict 6-value enum
// used broadly across O-Level lecture/quiz/access gating, and widening it
// to also cover Punjab 10th's subject set (Urdu, Chemistry, Biology,
// Tarjuma-tul-Quran, etc. — mostly not O-Level subjects) would touch a lot
// of O-Level-specific code for no reason. Instead this writes directly to
// the same underlying live_sessions table (program='punjab-10th'), which
// already has no DB-level constraint tying subject to any fixed set — so
// this is fully isolated at the TypeScript/module level while still
// sharing the table, which is what lets the existing, already-generic
// session_attendance / getAttendanceForSession (parent-system.ts) work
// here completely unmodified.

export type Punjab10thStudyGroup = "Biology" | "Computer Science" | "Both";

export const PUNJAB_10TH_SUBJECTS = ["English", "Urdu", "Maths", "Physics", "Chemistry", "Biology", "Computer Science", "Islamiat", "Tarjuma-tul-Quran or Ethics"] as const;

// Which subjects a student actually studies, based on their registered
// group — used to render permanent subject cards on the portal (always
// shown, whether or not a class has been scheduled for that subject yet).
const BIOLOGY_GROUP_SUBJECTS = ["English", "Urdu", "Maths", "Physics", "Chemistry", "Biology", "Islamiat", "Tarjuma-tul-Quran or Ethics"];
const CS_GROUP_SUBJECTS = ["English", "Urdu", "Maths", "Physics", "Chemistry", "Computer Science", "Islamiat", "Tarjuma-tul-Quran or Ethics"];

export function subjectsForStudyGroup(group: string): string[] {
  return group === "Computer Science" ? CS_GROUP_SUBJECTS : BIOLOGY_GROUP_SUBJECTS;
}

// URL-safe slugs for the student-facing portal routes. The DB/admin layer
// keeps using the plain display-name string as `subject` (unchanged —
// existing sessions like "Urdu" were created that way and still match) —
// this mapping only exists so a route like .../portal/[subject] never has
// to put "Tarjuma-tul-Quran or Ethics" (with a literal space) in a URL.
export interface Punjab10thSubjectEntry { slug: string; label: string; }
const SUBJECT_SLUGS: Punjab10thSubjectEntry[] = [
  { slug: "english", label: "English" },
  { slug: "urdu", label: "Urdu" },
  { slug: "maths", label: "Maths" },
  { slug: "physics", label: "Physics" },
  { slug: "chemistry", label: "Chemistry" },
  { slug: "biology", label: "Biology" },
  { slug: "computer-science", label: "Computer Science" },
  { slug: "islamiat", label: "Islamiat" },
  { slug: "tarjuma-tul-quran-or-ethics", label: "Tarjuma-tul-Quran or Ethics" },
];

export function subjectSlugToLabel(slug: string): string | undefined {
  return SUBJECT_SLUGS.find((s) => s.slug === slug)?.label;
}

// Sessions store the display label (e.g. "Maths"), unlike lectures/assignments
// which store the slug — this converts back for teacher-access checks, which
// are keyed by slug everywhere (see teacherAccess.ts's PROGRAM_CATALOG).
export function subjectLabelToSlug(label: string): string | undefined {
  return SUBJECT_SLUGS.find((s) => s.label === label)?.slug;
}

export function subjectEntriesForStudyGroup(group: string): Punjab10thSubjectEntry[] {
  const labels = subjectsForStudyGroup(group);
  return SUBJECT_SLUGS.filter((s) => labels.includes(s.label));
}

export interface Punjab10thSession {
  id: string;
  subject: string;
  study_group: Punjab10thStudyGroup;
  title: string;
  meeting_link: string;
  scheduled_at: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

let ready = false;
async function ensureColumn() {
  if (ready) return;
  // study_group is nullable and only ever set on program='punjab-10th' rows
  // — SAT/O-Level rows in this same table are untouched (NULL).
  await sql`ALTER TABLE live_sessions ADD COLUMN IF NOT EXISTS study_group TEXT`;
  ready = true;
}

export async function getAllPunjab10thSessions(): Promise<Punjab10thSession[]> {
  await ensureColumn();
  const rows = await sql`
    SELECT id, subject, study_group, title, meeting_link, scheduled_at, is_active, created_by, created_at
    FROM live_sessions WHERE program = 'punjab-10th' ORDER BY scheduled_at DESC
  `;
  return rows as Punjab10thSession[];
}

export async function getPunjab10thSessionById(id: string): Promise<Punjab10thSession | null> {
  await ensureColumn();
  const rows = await sql`
    SELECT id, subject, study_group, title, meeting_link, scheduled_at, is_active, created_by, created_at
    FROM live_sessions WHERE id = ${id} AND program = 'punjab-10th'
  `;
  return (rows[0] as Punjab10thSession) ?? null;
}

// Used by the student-facing portal — active sessions for the student's
// registered group, plus any "Both" sessions (shared-subject classes like
// English/Urdu/Maths that both groups attend together).
export async function getActivePunjab10thSessionsForGroup(group: string): Promise<Punjab10thSession[]> {
  await ensureColumn();
  const rows = await sql`
    SELECT id, subject, study_group, title, meeting_link, scheduled_at, is_active, created_by, created_at
    FROM live_sessions
    WHERE program = 'punjab-10th' AND is_active = true AND (study_group = ${group} OR study_group = 'Both')
    ORDER BY scheduled_at ASC
  `;
  return rows as Punjab10thSession[];
}

// Powers the dedicated per-subject portal page — a student clicks their
// "Urdu" card and lands on a page scoped to just that subject.
export async function getActivePunjab10thSessionsForSubjectAndGroup(subject: string, group: string): Promise<Punjab10thSession[]> {
  await ensureColumn();
  const rows = await sql`
    SELECT id, subject, study_group, title, meeting_link, scheduled_at, is_active, created_by, created_at
    FROM live_sessions
    WHERE program = 'punjab-10th' AND is_active = true AND subject = ${subject} AND (study_group = ${group} OR study_group = 'Both')
    ORDER BY scheduled_at ASC
  `;
  return rows as Punjab10thSession[];
}

export async function createPunjab10thSession(data: {
  subject: string; study_group: Punjab10thStudyGroup; title: string; meeting_link: string; scheduled_at: string; is_active: boolean; created_by: string;
}): Promise<string> {
  await ensureColumn();
  const id = crypto.randomUUID();
  await sql`
    INSERT INTO live_sessions (id, title, description, meeting_link, platform, scheduled_at, is_active, program, subject, study_group, created_by)
    VALUES (${id}, ${data.title}, '', ${data.meeting_link}, 'zoom', ${data.scheduled_at}, ${data.is_active}, 'punjab-10th', ${data.subject}, ${data.study_group}, ${data.created_by})
  `;
  return id;
}

export async function updatePunjab10thSession(id: string, data: Partial<Pick<Punjab10thSession, "subject" | "study_group" | "title" | "meeting_link" | "scheduled_at" | "is_active">>) {
  await ensureColumn();
  await sql`
    UPDATE live_sessions SET
      subject = COALESCE(${data.subject ?? null}, subject),
      study_group = COALESCE(${data.study_group ?? null}, study_group),
      title = COALESCE(${data.title ?? null}, title),
      meeting_link = COALESCE(${data.meeting_link ?? null}, meeting_link),
      scheduled_at = COALESCE(${data.scheduled_at ?? null}, scheduled_at),
      is_active = COALESCE(${data.is_active ?? null}, is_active)
    WHERE id = ${id} AND program = 'punjab-10th'
  `;
}

export async function deletePunjab10thSession(id: string) {
  await ensureColumn();
  await sql`DELETE FROM live_sessions WHERE id = ${id} AND program = 'punjab-10th'`;
}
