import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  buildReportMetrics, buildOLevelReportMetrics, buildPunjab9thReportMetrics, buildPunjab10thReportMetrics, saveReport, updateReportStatus,
  listAllReports, getReportById, updateReportFields
} from "@/lib/parent-system";
import { sendParentReport, sendOLevelParentReport, sendPunjab9thParentReport, sendPunjab10thParentReport } from "@/lib/email";
import { findByField } from "@/lib/storage";
import { generateReportNarrative, generateOLevelReportNarrative, generatePunjab9thReportNarrative, generatePunjab10thReportNarrative, getAITutorUsage } from "@/lib/analytics";
import { sql, type Row } from "@/lib/db";
import { filterByAccess, requireProgramAccess, type TeacherProgram } from "@/lib/teacherAccess";

async function programOfReport(report: Row): Promise<TeacherProgram | undefined> {
  const rows = await sql`SELECT program FROM users WHERE id = ${report.student_id}`;
  return (rows[0] as { program?: string } | undefined)?.program as TeacherProgram | undefined;
}

// Shared by the single "send" action and bulk send — looks up the parent
// link + WhatsApp number, fires the right program's email template, and
// builds the wa.me link. Does NOT flip status; callers do that based on
// whether the email actually succeeded.
async function sendReportToParent(report: Row): Promise<{ emailResult: { ok: boolean; error?: string }; waLink: string }> {
  const [parentLinks, studentRows] = await Promise.all([
    sql`
      SELECT u.email AS parent_email, u.name AS parent_name
      FROM parent_student_links psl
      JOIN users u ON u.id = psl.parent_user_id
      WHERE psl.student_id = ${report.student_id}
      LIMIT 1
    `,
    sql`SELECT email FROM users WHERE id = ${report.student_id} LIMIT 1`,
  ]);

  let whatsappNumber = "";
  const studentEmail = (studentRows[0] as { email: string } | undefined)?.email;
  const reportProgram = (report.metrics_json as { program?: string }).program;
  if (studentEmail) {
    const leadCollection = reportProgram === "punjab-9th" ? "leads-punjab-9th.json" : reportProgram === "punjab-10th" ? "leads-punjab-10th.json" : "leads-student";
    const lead = await findByField<{ whatsapp?: string; parentWhatsapp?: string }>(leadCollection, "studentEmail", studentEmail);
    whatsappNumber = (lead?.whatsapp ?? lead?.parentWhatsapp ?? "").replace(/\D/g, "");
  }

  const isOLevel = reportProgram === "o-level";
  const isPunjab9th = reportProgram === "punjab-9th";
  const isPunjab10th = reportProgram === "punjab-10th";

  let emailResult: { ok: boolean; error?: string } = { ok: false, error: "No parent email linked" };
  let waLink = "";

  if (parentLinks.length > 0) {
    const pl = parentLinks[0] as { parent_email: string; parent_name: string };

    if (isOLevel || isPunjab9th || isPunjab10th) {
      const metrics = report.metrics_json as {
        student: string; week: number;
        attendance: { status: string };
        subjects: { subjectLabel: string; attempts: number; avgPercent: number | null }[];
        strengths: string[];
        focusAreas: string[];
      };

      const sendFn = isPunjab9th ? sendPunjab9thParentReport : isPunjab10th ? sendPunjab10thParentReport : sendOLevelParentReport;
      emailResult = await sendFn({
        parentEmail:      pl.parent_email,
        parentName:       pl.parent_name,
        studentName:      metrics.student,
        weekNo:           metrics.week,
        attendanceStatus: metrics.attendance?.status ?? "not recorded",
        subjects:         metrics.subjects ?? [],
        strengths:        metrics.strengths ?? [],
        focusAreas:       metrics.focusAreas ?? [],
        coachNote:        String(report.coach_note ?? ""),
        parentAction:     String(report.parent_action ?? ""),
      });

      const attempted = (metrics.subjects ?? []).filter((s) => s.attempts > 0);
      const msg = [
        `📊 *Week ${metrics.week} Report — ${metrics.student}*`,
        ``,
        `✅ Attendance: ${metrics.attendance?.status ?? "not recorded"}`,
        attempted.length
          ? `📚 Subjects: ${attempted.map((s) => `${s.subjectLabel} (${s.avgPercent}%)`).join(", ")}`
          : `📚 No quiz attempts yet this week`,
        metrics.strengths?.length ? `💪 Strengths: ${metrics.strengths.join(", ")}` : null,
        metrics.focusAreas?.length ? `⚡ Focus: ${metrics.focusAreas.join(", ")}` : null,
        ``,
        report.coach_note ? `Coach: "${report.coach_note}"` : null,
        report.parent_action ? `⭐ Your action: ${report.parent_action}` : null,
        ``,
        `Full report: https://academy.thedigitaltutor.net/parent`,
      ].filter(Boolean).join("\n");

      waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
    } else {
      const metrics = report.metrics_json as {
        student: string; week: number;
        attendance: { status: string };
        homework: { done: number; assigned: number };
        score: { latestMock: number | null; target: number | null; deltaSinceLast: number | null };
        strengths: string[];
        focusAreas: string[];
      };

      emailResult = await sendParentReport({
        parentEmail:      pl.parent_email,
        parentName:       pl.parent_name,
        studentName:      metrics.student,
        weekNo:           metrics.week,
        attendanceStatus: metrics.attendance?.status ?? "not recorded",
        homeworkDone:     metrics.homework?.done ?? 0,
        homeworkTotal:    metrics.homework?.assigned ?? 0,
        latestScore:      metrics.score?.latestMock ?? null,
        targetScore:      metrics.score?.target ?? null,
        scoreDelta:       metrics.score?.deltaSinceLast ?? null,
        strengths:        metrics.strengths ?? [],
        focusAreas:       metrics.focusAreas ?? [],
        coachNote:        String(report.coach_note ?? ""),
        parentAction:     String(report.parent_action ?? ""),
      });

      const msg = [
        `📊 *Week ${metrics.week} Report — ${metrics.student}*`,
        ``,
        `✅ Attendance: ${metrics.attendance?.status ?? "not recorded"}`,
        `📚 Homework: ${metrics.homework?.done ?? 0}/${metrics.homework?.assigned ?? 0} done`,
        metrics.score?.latestMock ? `📈 Score: ${metrics.score.latestMock}${metrics.score.deltaSinceLast != null ? ` (${metrics.score.deltaSinceLast >= 0 ? "+" : ""}${metrics.score.deltaSinceLast})` : ""}` : null,
        metrics.strengths?.length ? `💪 Strengths: ${metrics.strengths.join(", ")}` : null,
        metrics.focusAreas?.length ? `⚡ Focus: ${metrics.focusAreas.join(", ")}` : null,
        ``,
        report.coach_note ? `Coach: "${report.coach_note}"` : null,
        report.parent_action ? `⭐ Your action: ${report.parent_action}` : null,
        ``,
        `Full report: https://academy.thedigitaltutor.net/parent`,
      ].filter(Boolean).join("\n");

      waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
    }
  }

  return { emailResult, waLink };
}


export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = new URL(req.url).searchParams;
  const id = params.get("id");
  if (id) {
    const report = await getReportById(id);
    if (!report) return NextResponse.json({ report: null });
    const denied = await requireProgramAccess(session, (await programOfReport(report)) as TeacherProgram);
    if (denied) return denied;
    return NextResponse.json({ report });
  }

  // Optional — the SAT and O-Level admin report pages are separate modules,
  // each only wanting its own program's students and reports.
  const program = params.get("program");

  const [allReports, allStudents] = await Promise.all([
    listAllReports(),
    sql`SELECT id, name, email, program FROM users WHERE role = 'student' ORDER BY name`,
  ]);

  const scopedReports = program ? allReports.filter((r) => r.student_program === program) : allReports;
  const scopedStudents = program ? allStudents.filter((s) => s.program === program) : allStudents;

  const reports = await filterByAccess(session, scopedReports, (r) => r.student_program as TeacherProgram, () => null);
  const students = await filterByAccess(session, scopedStudents, (s) => s.program as TeacherProgram, () => null);

  return NextResponse.json({ reports, students });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "founder" && session.role !== "teacher") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  // Generate a new report
  if (body.action === "generate") {
    const { studentId, weekNo, periodStart, periodEnd } = body;
    if (!studentId || !weekNo || !periodStart || !periodEnd) {
      return NextResponse.json({ error: "studentId, weekNo, periodStart, periodEnd required" }, { status: 400 });
    }
    const studentRows = await sql`SELECT email, program FROM users WHERE id = ${studentId}`;
    const student = studentRows[0] as { email: string; program: string } | undefined;
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });
    const deniedGenerate = await requireProgramAccess(session, student.program as TeacherProgram);
    if (deniedGenerate) return deniedGenerate;

    const metrics = student.program === "o-level"
      ? await buildOLevelReportMetrics(studentId, student.email, Number(weekNo), periodStart, periodEnd)
      : student.program === "punjab-9th"
      ? await buildPunjab9thReportMetrics(studentId, student.email, Number(weekNo), periodStart, periodEnd)
      : student.program === "punjab-10th"
      ? await buildPunjab10thReportMetrics(studentId, student.email, Number(weekNo), periodStart, periodEnd)
      : await buildReportMetrics(studentId, Number(weekNo), periodStart, periodEnd);
    const id = await saveReport(studentId, Number(weekNo), periodStart, periodEnd, metrics, "", "");
    return NextResponse.json({ ok: true, id, metrics });
  }

  // Generate AI narrative for a report
  if (body.action === "generate_narrative") {
    const { id } = body;
    const report = await getReportById(id);
    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });
    const deniedNarrative = await requireProgramAccess(session, (await programOfReport(report)) as TeacherProgram);
    if (deniedNarrative) return deniedNarrative;

    const narrativeReportProgram = (report.metrics_json as { program?: string }).program;
    if (narrativeReportProgram === "o-level" || narrativeReportProgram === "punjab-9th" || narrativeReportProgram === "punjab-10th") {
      const m = report.metrics_json as {
        student: string; week: number;
        attendance: { status: string };
        subjects: { subjectLabel: string; attempts: number; avgPercent: number | null }[];
        strengths: string[];
        focusAreas: string[];
      };

      const generateFn = narrativeReportProgram === "punjab-9th" ? generatePunjab9thReportNarrative : narrativeReportProgram === "punjab-10th" ? generatePunjab10thReportNarrative : generateOLevelReportNarrative;
      const narrative = await generateFn({
        studentName:      m.student,
        weekNo:           m.week,
        attendanceStatus: m.attendance?.status ?? "not recorded",
        subjects:         m.subjects ?? [],
        strengths:        m.strengths ?? [],
        focusAreas:       m.focusAreas ?? [],
        coachNote:        String(report.coach_note ?? ""),
      });

      await updateReportFields(id, String(report.coach_note ?? ""), String(report.parent_action ?? ""), narrative);
      return NextResponse.json({ ok: true, narrative });
    }

    const m = report.metrics_json as {
      student: string; week: number;
      attendance: { status: string };
      homework: { done: number; assigned: number };
      practice: { aiSessions: number };
      score: { latestMock: number | null; target: number | null; deltaSinceLast: number | null };
      strengths: string[];
      focusAreas: string[];
    };

    const aiUsage = await getAITutorUsage(report.student_id as string);

    const narrative = await generateReportNarrative({
      studentName:      m.student,
      weekNo:           m.week,
      attendanceStatus: m.attendance?.status ?? "not recorded",
      homeworkDone:     m.homework?.done ?? 0,
      homeworkTotal:    m.homework?.assigned ?? 0,
      aiSessions:       m.practice?.aiSessions ?? Number(aiUsage.session_count ?? 0),
      aiHours:          Number(aiUsage.total_hours ?? 0),
      latestScore:      m.score?.latestMock ?? null,
      targetScore:      m.score?.target ?? null,
      scoreDelta:       m.score?.deltaSinceLast ?? null,
      strengths:        m.strengths ?? [],
      focusAreas:       m.focusAreas ?? [],
      coachNote:        String(report.coach_note ?? ""),
    });

    await updateReportFields(id, String(report.coach_note ?? ""), String(report.parent_action ?? ""), narrative);
    return NextResponse.json({ ok: true, narrative });
  }

  // Update coach note & parent action
  if (body.action === "update") {
    const { id, coachNote, parentAction } = body;
    const reportToUpdate = await getReportById(id);
    if (!reportToUpdate) return NextResponse.json({ error: "Report not found" }, { status: 404 });
    const deniedUpdate = await requireProgramAccess(session, (await programOfReport(reportToUpdate)) as TeacherProgram);
    if (deniedUpdate) return deniedUpdate;
    await updateReportFields(id, coachNote ?? "", parentAction ?? "");
    await updateReportStatus(id, "approved");
    return NextResponse.json({ ok: true });
  }

  // Send report via email + generate WhatsApp link
  if (body.action === "send") {
    const { id } = body;
    const report = await getReportById(id);
    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });
    const deniedSend = await requireProgramAccess(session, (await programOfReport(report)) as TeacherProgram);
    if (deniedSend) return deniedSend;

    const { emailResult, waLink } = await sendReportToParent(report);
    if (emailResult.ok) {
      await updateReportStatus(id, "sent");
    }

    return NextResponse.json({ ok: emailResult.ok, emailResult, waLink });
  }

  // Bulk: generate + (optionally) AI-write a coach note + send, for many
  // students in one action instead of the single-report flow repeated by
  // hand. Continues past individual failures (e.g. a student with no
  // parent account linked yet) so one bad row doesn't block the rest of
  // the batch — each student's outcome is reported back individually.
  if (body.action === "bulk_generate_and_send") {
    const { studentIds, weekNo, periodStart, periodEnd, useAINarrative } = body;
    if (!Array.isArray(studentIds) || studentIds.length === 0 || !weekNo || !periodStart || !periodEnd) {
      return NextResponse.json({ error: "studentIds, weekNo, periodStart, periodEnd required" }, { status: 400 });
    }

    const results: { studentId: string; studentName: string; status: "sent" | "skipped" | "failed"; reason?: string }[] = [];

    for (const studentId of studentIds) {
      try {
        const studentRows = await sql`SELECT name, email, program FROM users WHERE id = ${studentId}`;
        const student = studentRows[0] as { name: string; email: string; program: string } | undefined;
        if (!student) {
          results.push({ studentId, studentName: "Unknown", status: "failed", reason: "Student not found" });
          continue;
        }
        if (await requireProgramAccess(session, student.program as TeacherProgram)) {
          results.push({ studentId, studentName: student.name, status: "failed", reason: "No access to this program" });
          continue;
        }

        const metrics = student.program === "o-level"
          ? await buildOLevelReportMetrics(studentId, student.email, Number(weekNo), periodStart, periodEnd)
          : student.program === "punjab-9th"
          ? await buildPunjab9thReportMetrics(studentId, student.email, Number(weekNo), periodStart, periodEnd)
          : student.program === "punjab-10th"
          ? await buildPunjab10thReportMetrics(studentId, student.email, Number(weekNo), periodStart, periodEnd)
          : await buildReportMetrics(studentId, Number(weekNo), periodStart, periodEnd);
        const id = await saveReport(studentId, Number(weekNo), periodStart, periodEnd, metrics, "", "");

        let coachNote = "";
        let narrative: string | undefined;
        if (useAINarrative) {
          try {
            if (student.program === "o-level" || student.program === "punjab-9th" || student.program === "punjab-10th") {
              const m = metrics as import("@/lib/parent-system").OLevelReportMetrics | import("@/lib/parent-system").Punjab9thReportMetrics | import("@/lib/parent-system").Punjab10thReportMetrics;
              const generateFn = student.program === "punjab-9th" ? generatePunjab9thReportNarrative : student.program === "punjab-10th" ? generatePunjab10thReportNarrative : generateOLevelReportNarrative;
              narrative = await generateFn({
                studentName: m.student, weekNo: m.week,
                attendanceStatus: m.attendance?.status ?? "not recorded",
                subjects: m.subjects ?? [], strengths: m.strengths ?? [], focusAreas: m.focusAreas ?? [],
                coachNote: "",
              });
            } else {
              const m = metrics as import("@/lib/parent-system").ReportMetrics;
              const aiUsage = await getAITutorUsage(studentId);
              narrative = await generateReportNarrative({
                studentName: m.student, weekNo: m.week,
                attendanceStatus: m.attendance?.status ?? "not recorded",
                homeworkDone: m.homework?.done ?? 0, homeworkTotal: m.homework?.assigned ?? 0,
                aiSessions: m.practice?.aiSessions ?? Number(aiUsage.session_count ?? 0),
                aiHours: Number(aiUsage.total_hours ?? 0),
                latestScore: m.score?.latestMock ?? null, targetScore: m.score?.target ?? null, scoreDelta: m.score?.deltaSinceLast ?? null,
                strengths: m.strengths ?? [], focusAreas: m.focusAreas ?? [],
                coachNote: "",
              });
            }
            coachNote = narrative;
          } catch (narrativeErr) {
            console.error(`AI narrative failed for ${studentId} (non-fatal, sending without it):`, narrativeErr);
          }
        }

        await updateReportFields(id, coachNote, "", narrative);
        await updateReportStatus(id, "approved");

        const savedReport = await getReportById(id);
        const { emailResult } = await sendReportToParent(savedReport!);
        if (emailResult.ok) {
          await updateReportStatus(id, "sent");
          results.push({ studentId, studentName: student.name, status: "sent" });
        } else {
          results.push({ studentId, studentName: student.name, status: "skipped", reason: emailResult.error ?? "Email not sent" });
        }
      } catch (err) {
        console.error(`Bulk report failed for student ${studentId}:`, err);
        results.push({ studentId, studentName: "—", status: "failed", reason: String(err) });
      }
    }

    return NextResponse.json({ ok: true, results });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
