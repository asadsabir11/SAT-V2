import { sql } from "@/lib/db";
import { getAITutorUsage, getStrengthsAndFocus } from "@/lib/analytics";
import { getSubjectPerformanceForStudent } from "@/lib/olevel-quiz";
import { getOLevelAccessMap } from "@/lib/olevelAccess";
import { getSubject } from "@/lib/academy/data";
import { getPunjab9thSubjectPerformanceForStudent } from "@/lib/punjab9thQuiz";
import { getPunjab9thAccessLevel } from "@/lib/punjab9thAccess";
import { subjectsForStudyGroup } from "@/lib/punjab9thSessions";
import { getPunjab10thSubjectPerformanceForStudent } from "@/lib/punjab10thQuiz";
import { getPunjab10thAccessLevel } from "@/lib/punjab10thAccess";
import { subjectsForStudyGroup as subjectsForStudyGroup10th } from "@/lib/punjab10thSessions";
import { findByField } from "@/lib/storage";


let ready = false;
export async function ensureParentTables() {
  if (ready) return;

  await sql`
    CREATE TABLE IF NOT EXISTS parent_student_links (
      id            TEXT PRIMARY KEY,
      parent_user_id TEXT NOT NULL,
      student_id    TEXT NOT NULL,
      relationship  TEXT DEFAULT 'parent',
      created_at    TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (parent_user_id, student_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS assignments (
      id         TEXT PRIMARY KEY,
      week_no    INTEGER NOT NULL,
      title      TEXT NOT NULL,
      due_at     TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  // Predates multi-program support — every existing row was created back
  // when this tracker only served SAT students, so that's the safe default
  // for rows written before this column existed.
  await sql`ALTER TABLE assignments ADD COLUMN IF NOT EXISTS program TEXT NOT NULL DEFAULT 'sat'`;

  await sql`
    CREATE TABLE IF NOT EXISTS homework_submissions (
      id            TEXT PRIMARY KEY,
      student_id    TEXT NOT NULL,
      assignment_id TEXT NOT NULL,
      status        TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned','done','missed')),
      completed_at  TIMESTAMPTZ,
      UNIQUE (student_id, assignment_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS session_attendance (
      id         TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      status     TEXT NOT NULL DEFAULT 'absent' CHECK (status IN ('present','late','absent')),
      marked_at  TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (student_id, session_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS parent_reports (
      id           TEXT PRIMARY KEY,
      student_id   TEXT NOT NULL,
      week_no      INTEGER NOT NULL,
      period_start DATE NOT NULL,
      period_end   DATE NOT NULL,
      metrics_json JSONB NOT NULL,
      narrative    TEXT,
      coach_note   TEXT,
      parent_action TEXT,
      status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','sent')),
      sent_at      TIMESTAMPTZ,
      created_at   TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  ready = true;
}

// ─── Parent-Student Links ─────────────────────────────────────────────────────

export async function linkParentToStudent(parentUserId: string, studentId: string) {
  await ensureParentTables();
  await sql`
    INSERT INTO parent_student_links (id, parent_user_id, student_id)
    VALUES (${crypto.randomUUID()}, ${parentUserId}, ${studentId})
    ON CONFLICT (parent_user_id, student_id) DO NOTHING
  `;
}

export async function getStudentForParent(parentUserId: string) {
  await ensureParentTables();
  const rows = await sql`
    SELECT u.id, u.name, u.email, u.program
    FROM parent_student_links psl
    JOIN users u ON u.id = psl.student_id
    WHERE psl.parent_user_id = ${parentUserId}
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function listParentLinks() {
  await ensureParentTables();
  const rows = await sql`
    SELECT
      psl.id, psl.created_at,
      p.id   AS parent_id,   p.name AS parent_name,   p.email AS parent_email,
      s.id   AS student_id,  s.name AS student_name,  s.email AS student_email, s.program AS student_program
    FROM parent_student_links psl
    JOIN users p ON p.id = psl.parent_user_id
    JOIN users s ON s.id = psl.student_id
    ORDER BY psl.created_at DESC
  `;
  return rows;
}

// Parent accounts that exist but were never linked to a student — invisible
// in listParentLinks() since that only reads parent_student_links, so a
// parent created without finishing the link step (or one whose link got
// removed) would otherwise disappear from the admin view entirely.
export async function listUnlinkedParents(program: "sat" | "o-level" | "punjab-9th" | "punjab-10th") {
  await ensureParentTables();
  const rows = await sql`
    SELECT u.id, u.name, u.email, u.created_at
    FROM users u
    WHERE u.role = 'parent' AND u.program = ${program}
      AND NOT EXISTS (SELECT 1 FROM parent_student_links psl WHERE psl.parent_user_id = u.id)
    ORDER BY u.created_at DESC
  `;
  return rows;
}

export async function deleteParentLink(id: string) {
  await ensureParentTables();
  await sql`DELETE FROM parent_student_links WHERE id = ${id}`;
}

// Called when a student account is deleted. Removes every link pointing at
// that student, then deletes each linked parent account too — but only if
// that parent has no OTHER linked student left (e.g. a sibling in the same
// program): a parent covering two children shouldn't lose their account
// just because one of those children was removed.
export async function deleteParentsForStudent(studentId: string): Promise<void> {
  await ensureParentTables();
  const links = await sql`SELECT id, parent_user_id FROM parent_student_links WHERE student_id = ${studentId}`;
  for (const link of links as { id: string; parent_user_id: string }[]) {
    await sql`DELETE FROM parent_student_links WHERE id = ${link.id}`;
    const remaining = await sql`SELECT 1 FROM parent_student_links WHERE parent_user_id = ${link.parent_user_id} LIMIT 1`;
    if (remaining.length === 0) {
      await sql`DELETE FROM users WHERE id = ${link.parent_user_id} AND role = 'parent'`;
    }
  }
}

// ─── Assignments & Homework ───────────────────────────────────────────────────

// This flat weekly tracker only ever surfaces on the parent dashboard for
// students whose program isn't O-Level/Punjab-9th/10th (see /api/parent/me,
// which hardcodes homework: [] for those three) — so these are the only
// programs it makes sense to scope it to.
export type HomeworkProgram = "sat" | "amna-shamima" | "a-level";
export const HOMEWORK_PROGRAMS: HomeworkProgram[] = ["sat", "amna-shamima", "a-level"];

export async function createAssignment(weekNo: number, title: string, program: HomeworkProgram, dueAt?: string) {
  await ensureParentTables();
  const id = crypto.randomUUID();
  await sql`
    INSERT INTO assignments (id, week_no, title, due_at, program)
    VALUES (${id}, ${weekNo}, ${title}, ${dueAt ?? null}, ${program})
  `;
  return id;
}

export async function getAssignmentById(id: string) {
  await ensureParentTables();
  const rows = await sql`SELECT * FROM assignments WHERE id = ${id}`;
  return rows[0] ?? null;
}

export async function listAssignments(program: HomeworkProgram, weekNo?: number) {
  await ensureParentTables();
  const rows = weekNo !== undefined
    ? await sql`SELECT * FROM assignments WHERE program = ${program} AND week_no = ${weekNo} ORDER BY created_at`
    : await sql`SELECT * FROM assignments WHERE program = ${program} ORDER BY week_no DESC, created_at DESC`;
  return rows;
}

export async function deleteAssignment(id: string) {
  await ensureParentTables();
  await sql`DELETE FROM assignments WHERE id = ${id}`;
}

export async function upsertHomework(studentId: string, assignmentId: string, status: "assigned" | "done" | "missed") {
  await ensureParentTables();
  await sql`
    INSERT INTO homework_submissions (id, student_id, assignment_id, status, completed_at)
    VALUES (${crypto.randomUUID()}, ${studentId}, ${assignmentId}, ${status}, ${status === "done" ? new Date().toISOString() : null})
    ON CONFLICT (student_id, assignment_id)
    DO UPDATE SET status = ${status}, completed_at = ${status === "done" ? new Date().toISOString() : null}
  `;
}

export async function getHomeworkForStudent(studentId: string, program: HomeworkProgram, weekNo?: number) {
  await ensureParentTables();
  const rows = weekNo !== undefined
    ? await sql`
        SELECT a.id, a.week_no, a.title, a.due_at,
               COALESCE(hs.status, 'assigned') AS status
        FROM assignments a
        LEFT JOIN homework_submissions hs ON hs.assignment_id = a.id AND hs.student_id = ${studentId}
        WHERE a.program = ${program} AND a.week_no = ${weekNo}
        ORDER BY a.created_at
      `
    : await sql`
        SELECT a.id, a.week_no, a.title, a.due_at,
               COALESCE(hs.status, 'assigned') AS status
        FROM assignments a
        LEFT JOIN homework_submissions hs ON hs.assignment_id = a.id AND hs.student_id = ${studentId}
        WHERE a.program = ${program}
        ORDER BY a.week_no DESC, a.created_at
      `;
  return rows;
}

export async function getAllStudentsHomework(weekNo: number, program: HomeworkProgram) {
  await ensureParentTables();
  const rows = await sql`
    SELECT
      u.id AS student_id, u.name AS student_name,
      a.id AS assignment_id, a.title, a.week_no,
      COALESCE(hs.status, 'assigned') AS status
    FROM users u
    CROSS JOIN assignments a
    LEFT JOIN homework_submissions hs ON hs.assignment_id = a.id AND hs.student_id = u.id
    WHERE u.role = 'student' AND u.program = ${program} AND a.program = ${program} AND a.week_no = ${weekNo}
    ORDER BY u.name, a.created_at
  `;
  return rows;
}

// ─── Attendance ───────────────────────────────────────────────────────────────

export async function upsertAttendance(studentId: string, sessionId: string, status: "present" | "late" | "absent") {
  await ensureParentTables();
  await sql`
    INSERT INTO session_attendance (id, student_id, session_id, status)
    VALUES (${crypto.randomUUID()}, ${studentId}, ${sessionId}, ${status})
    ON CONFLICT (student_id, session_id)
    DO UPDATE SET status = ${status}, marked_at = NOW()
  `;
}

export async function getAttendanceForSession(sessionId: string) {
  await ensureParentTables();
  // Only students in the same program as the session — otherwise an
  // O-Level class would list SAT students (and vice versa) as attendees.
  const rows = await sql`
    SELECT u.id AS student_id, u.name AS student_name,
           COALESCE(sa.status, 'absent') AS status
    FROM users u
    JOIN live_sessions ls ON ls.id = ${sessionId}
    LEFT JOIN session_attendance sa ON sa.student_id = u.id AND sa.session_id = ${sessionId}
    WHERE u.role = 'student' AND u.program = ls.program
    ORDER BY u.name
  `;
  return rows;
}

export async function getAttendanceForStudent(studentId: string) {
  await ensureParentTables();
  const rows = await sql`
    SELECT sa.status, sa.marked_at, ls.title, ls.scheduled_at, ls.id AS session_id
    FROM session_attendance sa
    JOIN live_sessions ls ON ls.id = sa.session_id
    WHERE sa.student_id = ${studentId}
    ORDER BY ls.scheduled_at DESC
  `;
  return rows;
}

// ─── Reports ─────────────────────────────────────────────────────────────────

export interface ReportMetrics {
  student:    string;
  week:       number;
  attendance: { status: string; sessionTitle?: string };
  homework:   { done: number; assigned: number };
  practice:   { aiSessions: number };
  score:      { latestMock: number | null; target: number | null; deltaSinceLast: number | null };
  strengths:  string[];
  focusAreas: string[];
}

export async function buildReportMetrics(studentId: string, weekNo: number, periodStart: string, periodEnd: string): Promise<ReportMetrics> {
  await ensureParentTables();

  const [studentRows, attendanceRows, hwRows, scoreRows] = await Promise.all([
    sql`SELECT name FROM users WHERE id = ${studentId}`,
    sql`
      SELECT sa.status, ls.title
      FROM session_attendance sa
      JOIN live_sessions ls ON ls.id = sa.session_id
      WHERE sa.student_id = ${studentId}
        AND ls.scheduled_at >= ${periodStart}
        AND ls.scheduled_at <= ${periodEnd}
      ORDER BY ls.scheduled_at DESC LIMIT 1
    `,
    sql`
      SELECT COALESCE(hs.status, 'assigned') AS status
      FROM assignments a
      LEFT JOIN homework_submissions hs ON hs.assignment_id = a.id AND hs.student_id = ${studentId}
      WHERE a.week_no = ${weekNo}
    `,
    sql`
      SELECT total_score, taken_at FROM assessments
      WHERE student_id = ${studentId}
      ORDER BY taken_at DESC LIMIT 2
    `,
  ]);

  const hwDone     = (hwRows as { status: string }[]).filter(r => r.status === "done").length;
  const hwTotal    = hwRows.length;
  const latestMock = (scoreRows[0] as { total_score: number } | undefined)?.total_score ?? null;
  const prevMock   = (scoreRows[1] as { total_score: number } | undefined)?.total_score ?? null;

  // Pull real analytics
  const [aiUsage, skillsData] = await Promise.all([
    getAITutorUsage(studentId, periodStart),
    getStrengthsAndFocus(studentId),
  ]);

  return {
    student:    (studentRows[0] as { name: string }).name ?? "Student",
    week:       weekNo,
    attendance: attendanceRows[0]
      ? { status: (attendanceRows[0] as { status: string }).status, sessionTitle: (attendanceRows[0] as { title: string }).title }
      : { status: "not recorded" },
    homework:   { done: hwDone, assigned: hwTotal },
    practice:   { aiSessions: Number(aiUsage.session_count ?? 0) },
    score: {
      latestMock,
      target: null,
      deltaSinceLast: latestMock !== null && prevMock !== null ? latestMock - prevMock : null,
    },
    strengths:  skillsData.strengths,
    focusAreas: skillsData.focusAreas,
  };
}

// ─── O-Level report metrics (parallel to ReportMetrics above, different shape —
// O-Level has no single mock score; progress is per-subject quiz performance) ──

export interface OLevelSubjectReportRow {
  subject: string;
  subjectLabel: string;
  attempts: number;
  avgPercent: number | null;
}

export interface OLevelReportMetrics {
  student:    string;
  week:       number;
  program:    "o-level";
  attendance: { status: string; sessionTitle?: string };
  subjects:   OLevelSubjectReportRow[];
  strengths:  string[];
  focusAreas: string[];
}

export async function buildOLevelReportMetrics(
  studentId: string, studentEmail: string, weekNo: number, periodStart: string, periodEnd: string
): Promise<OLevelReportMetrics> {
  await ensureParentTables();

  const [studentRows, attendanceRows, accessMap, subjectPerf] = await Promise.all([
    sql`SELECT name FROM users WHERE id = ${studentId}`,
    sql`
      SELECT sa.status, ls.title
      FROM session_attendance sa
      JOIN live_sessions ls ON ls.id = sa.session_id
      WHERE sa.student_id = ${studentId}
        AND ls.scheduled_at >= ${periodStart}
        AND ls.scheduled_at <= ${periodEnd}
      ORDER BY ls.scheduled_at DESC LIMIT 1
    `,
    getOLevelAccessMap(studentEmail),
    getSubjectPerformanceForStudent(studentEmail),
  ]);

  const perfBySubject = new Map(subjectPerf.map((s) => [s.subject, s]));
  const unlockedSubjects = Object.entries(accessMap).filter(([, status]) => status === "unlocked").map(([s]) => s);
  const subjectLabel = (slug: string) => getSubject(slug)?.name ?? slug;

  const subjects: OLevelSubjectReportRow[] = unlockedSubjects.map((subject) => {
    const perf = perfBySubject.get(subject);
    return {
      subject,
      subjectLabel: subjectLabel(subject),
      attempts: perf?.attempts ?? 0,
      avgPercent: perf?.avgPercent ?? null,
    };
  });

  const strengths = subjectPerf
    .filter((s) => s.avgPercent !== null && s.avgPercent >= 70)
    .map((s) => subjectLabel(s.subject));
  const focusAreas = subjectPerf.flatMap((s) => s.weakTopics).slice(0, 3);

  return {
    student: (studentRows[0] as { name: string } | undefined)?.name ?? "Student",
    week: weekNo,
    program: "o-level",
    attendance: attendanceRows[0]
      ? { status: (attendanceRows[0] as { status: string }).status, sessionTitle: (attendanceRows[0] as { title: string }).title }
      : { status: "not recorded" },
    subjects,
    strengths,
    focusAreas,
  };
}

// ─── Punjab 9th Class report metrics (same shape as OLevelReportMetrics —
// both programs assess via per-subject quizzes rather than a single mock
// score — but sourced from punjab9thQuiz.ts and the flat access flag
// instead of per-subject O-Level unlocks) ──────────────────────────────────

export interface Punjab9thReportMetrics {
  student:    string;
  week:       number;
  program:    "punjab-9th";
  attendance: { status: string; sessionTitle?: string };
  subjects:   OLevelSubjectReportRow[];
  strengths:  string[];
  focusAreas: string[];
}

export async function buildPunjab9thReportMetrics(
  studentId: string, studentEmail: string, weekNo: number, periodStart: string, periodEnd: string
): Promise<Punjab9thReportMetrics> {
  await ensureParentTables();

  const [studentRows, attendanceRows, accessLevel, subjectPerf, lead] = await Promise.all([
    sql`SELECT name FROM users WHERE id = ${studentId}`,
    sql`
      SELECT sa.status, ls.title
      FROM session_attendance sa
      JOIN live_sessions ls ON ls.id = sa.session_id
      WHERE sa.student_id = ${studentId}
        AND ls.scheduled_at >= ${periodStart}
        AND ls.scheduled_at <= ${periodEnd}
      ORDER BY ls.scheduled_at DESC LIMIT 1
    `,
    getPunjab9thAccessLevel(studentEmail),
    getPunjab9thSubjectPerformanceForStudent(studentEmail),
    findByField<{ studyGroup: string }>("leads-punjab-9th.json", "studentEmail", studentEmail),
  ]);

  const perfBySubject = new Map(subjectPerf.map((s) => [s.subject, s]));
  // Flat access (not per-subject like O-Level) — once unlocked, every
  // subject in the student's registered group is shown, whether or not
  // they've attempted a quiz in it yet.
  const groupSubjects = accessLevel === "unlocked" ? subjectsForStudyGroup(lead?.studyGroup ?? "Biology") : [];

  const subjects: OLevelSubjectReportRow[] = groupSubjects.map((subject) => {
    const perf = perfBySubject.get(subject);
    return {
      subject,
      subjectLabel: subject,
      attempts: perf?.attempts ?? 0,
      avgPercent: perf?.avgPercent ?? null,
    };
  });

  const strengths = subjectPerf
    .filter((s) => s.avgPercent !== null && s.avgPercent >= 70)
    .map((s) => s.subject);
  const focusAreas = subjectPerf.flatMap((s) => s.weakTopics).slice(0, 3);

  return {
    student: (studentRows[0] as { name: string } | undefined)?.name ?? "Student",
    week: weekNo,
    program: "punjab-9th",
    attendance: attendanceRows[0]
      ? { status: (attendanceRows[0] as { status: string }).status, sessionTitle: (attendanceRows[0] as { title: string }).title }
      : { status: "not recorded" },
    subjects,
    strengths,
    focusAreas,
  };
}

// ─── Punjab 10th Class report metrics — mirrors the Punjab 9th Class block
// above exactly, sourced from punjab10thQuiz.ts/punjab10thAccess.ts instead ──

export interface Punjab10thReportMetrics {
  student:    string;
  week:       number;
  program:    "punjab-10th";
  attendance: { status: string; sessionTitle?: string };
  subjects:   OLevelSubjectReportRow[];
  strengths:  string[];
  focusAreas: string[];
}

export async function buildPunjab10thReportMetrics(
  studentId: string, studentEmail: string, weekNo: number, periodStart: string, periodEnd: string
): Promise<Punjab10thReportMetrics> {
  await ensureParentTables();

  const [studentRows, attendanceRows, accessLevel, subjectPerf, lead] = await Promise.all([
    sql`SELECT name FROM users WHERE id = ${studentId}`,
    sql`
      SELECT sa.status, ls.title
      FROM session_attendance sa
      JOIN live_sessions ls ON ls.id = sa.session_id
      WHERE sa.student_id = ${studentId}
        AND ls.scheduled_at >= ${periodStart}
        AND ls.scheduled_at <= ${periodEnd}
      ORDER BY ls.scheduled_at DESC LIMIT 1
    `,
    getPunjab10thAccessLevel(studentEmail),
    getPunjab10thSubjectPerformanceForStudent(studentEmail),
    findByField<{ studyGroup: string }>("leads-punjab-10th.json", "studentEmail", studentEmail),
  ]);

  const perfBySubject = new Map(subjectPerf.map((s) => [s.subject, s]));
  // Flat access (not per-subject like O-Level) — once unlocked, every
  // subject in the student's registered group is shown, whether or not
  // they've attempted a quiz in it yet.
  const groupSubjects = accessLevel === "unlocked" ? subjectsForStudyGroup10th(lead?.studyGroup ?? "Biology") : [];

  const subjects: OLevelSubjectReportRow[] = groupSubjects.map((subject) => {
    const perf = perfBySubject.get(subject);
    return {
      subject,
      subjectLabel: subject,
      attempts: perf?.attempts ?? 0,
      avgPercent: perf?.avgPercent ?? null,
    };
  });

  const strengths = subjectPerf
    .filter((s) => s.avgPercent !== null && s.avgPercent >= 70)
    .map((s) => s.subject);
  const focusAreas = subjectPerf.flatMap((s) => s.weakTopics).slice(0, 3);

  return {
    student: (studentRows[0] as { name: string } | undefined)?.name ?? "Student",
    week: weekNo,
    program: "punjab-10th",
    attendance: attendanceRows[0]
      ? { status: (attendanceRows[0] as { status: string }).status, sessionTitle: (attendanceRows[0] as { title: string }).title }
      : { status: "not recorded" },
    subjects,
    strengths,
    focusAreas,
  };
}

export async function saveReport(
  studentId: string, weekNo: number, periodStart: string, periodEnd: string,
  metrics: ReportMetrics | OLevelReportMetrics | Punjab9thReportMetrics | Punjab10thReportMetrics, coachNote: string, parentAction: string
) {
  await ensureParentTables();
  const id = crypto.randomUUID();
  // Regenerating a week replaces the previous unsent draft instead of stacking duplicates.
  await sql`
    DELETE FROM parent_reports
    WHERE student_id = ${studentId} AND week_no = ${weekNo} AND status = 'draft'
  `;
  await sql`
    INSERT INTO parent_reports (id, student_id, week_no, period_start, period_end, metrics_json, coach_note, parent_action, status)
    VALUES (${id}, ${studentId}, ${weekNo}, ${periodStart}, ${periodEnd}, ${JSON.stringify(metrics)}, ${coachNote}, ${parentAction}, 'draft')
  `;
  return id;
}

export async function updateReportStatus(id: string, status: "draft" | "approved" | "sent") {
  await ensureParentTables();
  await sql`
    UPDATE parent_reports
    SET status = ${status}, sent_at = ${status === "sent" ? new Date().toISOString() : null}
    WHERE id = ${id}
  `;
}

// Parent-facing: drafts stay invisible until the coach approves them.
export async function getReportForStudent(studentId: string, weekNo?: number) {
  await ensureParentTables();
  const rows = weekNo !== undefined
    ? await sql`SELECT * FROM parent_reports WHERE student_id = ${studentId} AND week_no = ${weekNo} AND status IN ('approved','sent') ORDER BY created_at DESC LIMIT 1`
    : await sql`SELECT * FROM parent_reports WHERE student_id = ${studentId} AND status IN ('approved','sent') ORDER BY week_no DESC LIMIT 1`;
  return rows[0] ?? null;
}

export async function listReportsForStudent(studentId: string) {
  await ensureParentTables();
  return sql`
    SELECT * FROM parent_reports
    WHERE student_id = ${studentId} AND status IN ('approved','sent')
    ORDER BY week_no DESC
  `;
}

export async function listAllReports() {
  await ensureParentTables();
  const rows = await sql`
    SELECT pr.*, u.name AS student_name, u.email AS student_email, u.program AS student_program
    FROM parent_reports pr
    JOIN users u ON u.id = pr.student_id
    ORDER BY pr.week_no DESC, pr.created_at DESC
  `;
  return rows;
}

export async function getReportById(id: string) {
  await ensureParentTables();
  const rows = await sql`SELECT * FROM parent_reports WHERE id = ${id}`;
  return rows[0] ?? null;
}

export async function updateReportFields(id: string, coachNote: string, parentAction: string, narrative?: string) {
  await ensureParentTables();
  await sql`
    UPDATE parent_reports
    SET coach_note = ${coachNote}, parent_action = ${parentAction}, narrative = ${narrative ?? null}
    WHERE id = ${id}
  `;
}
