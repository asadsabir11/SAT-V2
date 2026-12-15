import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSubmissionsForAssignment } from "@/lib/amnaShamimaAssignments";
import { requireProgramAccess } from "@/lib/teacherAccess";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || (session.role !== "founder" && session.role !== "teacher")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const denied = await requireProgramAccess(session, "amna-shamima");
  if (denied) return denied;
  const { id } = await params;
  const submissions = await getSubmissionsForAssignment(id);
  return NextResponse.json({ submissions });
}
