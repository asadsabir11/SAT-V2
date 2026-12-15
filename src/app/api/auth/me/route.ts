import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getTeacherGrants } from "@/lib/teacherAccess";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });
  const access = session.role === "teacher" ? await getTeacherGrants(session.id) : null;
  return NextResponse.json({ user: session, access });
}
