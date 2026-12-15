import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readData } from "@/lib/storage";

interface ALevelLead {
  id: string;
  studentName: string;
  studentEmail?: string;
  parentName: string;
  parentWhatsapp: string;
  parentEmail?: string | null;
  city: string;
  schoolOrQualification: string;
  preferredClassTime: string;
  deviceAvailable: string | null;
  howHeard: string | null;
  createdAt: string;
}

// Founder-only — matches the dashboard, where the "Registered Students" /
// leads section (personal contact data for prospects) is hidden entirely
// from teacher accounts.
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "founder") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const leads = await readData<ALevelLead>("leads-a-level.json");
  return NextResponse.json({ leads: leads.slice().reverse() });
}
