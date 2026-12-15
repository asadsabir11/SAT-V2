import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getStudentForParent, getReportForStudent, listReportsForStudent, getHomeworkForStudent, getAttendanceForStudent, HOMEWORK_PROGRAMS, type HomeworkProgram } from "@/lib/parent-system";
import { getAssessmentHistory } from "@/lib/analytics";
import { getSubjectPerformanceForStudent, getRecentAttemptsForStudent } from "@/lib/olevel-quiz";
import { getPunjab9thSubjectPerformanceForStudent, getPunjab9thRecentAttemptsForStudent } from "@/lib/punjab9thQuiz";
import { getPunjab10thSubjectPerformanceForStudent, getPunjab10thRecentAttemptsForStudent } from "@/lib/punjab10thQuiz";
import { getSubject } from "@/lib/academy/data";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "parent") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const student = await getStudentForParent(session.id);
  if (!student) {
    return NextResponse.json({ error: "No student linked to this account. Contact your tutor." }, { status: 404 });
  }

  const studentId = (student as { id: string; email: string; program: string }).id;
  const studentEmail = (student as { id: string; email: string; program: string }).email;
  const isOLevel = (student as { program: string }).program === "o-level";
  const isPunjab9th = (student as { program: string }).program === "punjab-9th";
  const isPunjab10th = (student as { program: string }).program === "punjab-10th";

  if (isOLevel) {
    const [latestReport, reports, attendance, subjectsRaw, recentAttempts] = await Promise.all([
      getReportForStudent(studentId),
      listReportsForStudent(studentId),
      getAttendanceForStudent(studentId),
      getSubjectPerformanceForStudent(studentEmail),
      getRecentAttemptsForStudent(studentEmail),
    ]);
    const subjects = subjectsRaw.map((s) => ({ ...s, subjectLabel: getSubject(s.subject)?.name ?? s.subject }));
    return NextResponse.json({ student, latestReport, reports, homework: [], attendance, subjects, recentAttempts });
  }

  if (isPunjab9th) {
    const [latestReport, reports, attendance, subjectsRaw, recentAttempts] = await Promise.all([
      getReportForStudent(studentId),
      listReportsForStudent(studentId),
      getAttendanceForStudent(studentId),
      getPunjab9thSubjectPerformanceForStudent(studentEmail),
      getPunjab9thRecentAttemptsForStudent(studentEmail),
    ]);
    // Subject is already a plain human-readable string for this program —
    // no slug-to-name lookup needed like O-Level's academy.ts registry.
    const subjects = subjectsRaw.map((s) => ({ ...s, subjectLabel: s.subject }));
    return NextResponse.json({ student, latestReport, reports, homework: [], attendance, subjects, recentAttempts });
  }

  if (isPunjab10th) {
    const [latestReport, reports, attendance, subjectsRaw, recentAttempts] = await Promise.all([
      getReportForStudent(studentId),
      listReportsForStudent(studentId),
      getAttendanceForStudent(studentId),
      getPunjab10thSubjectPerformanceForStudent(studentEmail),
      getPunjab10thRecentAttemptsForStudent(studentEmail),
    ]);
    const subjects = subjectsRaw.map((s) => ({ ...s, subjectLabel: s.subject }));
    return NextResponse.json({ student, latestReport, reports, homework: [], attendance, subjects, recentAttempts });
  }

  const homeworkProgram = (student as { program: string }).program;
  const [latestReport, reports, homework, attendance, scoreHistory] = await Promise.all([
    getReportForStudent(studentId),
    listReportsForStudent(studentId),
    HOMEWORK_PROGRAMS.includes(homeworkProgram as HomeworkProgram)
      ? getHomeworkForStudent(studentId, homeworkProgram as HomeworkProgram)
      : Promise.resolve([]),
    getAttendanceForStudent(studentId),
    getAssessmentHistory(studentId),
  ]);

  return NextResponse.json({ student, latestReport, reports, homework, attendance, scoreHistory });
}
