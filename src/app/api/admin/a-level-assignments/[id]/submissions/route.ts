import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getALevelSubmissionsForAssignment, getALevelAssignmentById } from "@/lib/aLevelAssignments";
import { requireProgramAccess } from "@/lib/teacherAccess";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const assignment = await getALevelAssignmentById(id);
  if (!assignment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const denied = await requireProgramAccess(session, "a-level", assignment.category);
  if (denied) return denied;
  const submissions = await getALevelSubmissionsForAssignment(id);
  return NextResponse.json({ submissions });
}
