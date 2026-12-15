import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getTeacherGrants, replaceTeacherGrants } from "@/lib/teacherAccess";

async function requireFounder() {
  const session = await getSession();
  if (!session || session.role !== "founder") return null;
  return session;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireFounder())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const access = await getTeacherGrants(id);
  return NextResponse.json({ access });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireFounder())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const rows = await sql`SELECT id FROM users WHERE id = ${id} AND role = 'teacher'`;
  if (rows.length === 0) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
  const { grants } = await req.json();
  const access = await replaceTeacherGrants(id, grants);
  return NextResponse.json({ access });
}
