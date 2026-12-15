import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSubmissionsForAssignment, getAssignmentById } from "@/lib/punjab10thAssignments";
import { requireProgramAccess } from "@/lib/teacherAccess";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const assignment = await getAssignmentById(id);
  if (!assignment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "punjab-10th", assignment.category);
  if (denied) return denied;
  const submissions = await getSubmissionsForAssignment(id);
  return NextResponse.json({ submissions });
}
