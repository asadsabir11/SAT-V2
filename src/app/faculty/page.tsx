import type { Metadata } from "next";
import { FacultySection } from "@/components/academy/FacultySection";

export const metadata: Metadata = {
  title: "Our Faculty",
  description: "Meet The Digital Tutor Academy’s subject specialists in English, Computer Science, Mathematics, Urdu, Physics, Chemistry and Biology.",
  alternates: { canonical: "/faculty" },
};

export default function FacultyPage() {
  return <FacultySection standalone />;
}
