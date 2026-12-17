import type { Metadata } from "next";
import Link from "next/link";

const BASE_URL = "https://academy.thedigitaltutor.net";
const TITLE = "Join a Cohort — Choose Your Program | The Digital Tutor";
const DESCRIPTION = "Choose your program — SAT, A Level, O Level, 9th Class, or 10th Class — and go straight to that program's registration form.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${BASE_URL}/join` },
};

const PROGRAMS = [
  { icon: "🎓", title: "SAT", description: "SAT prep cohort — live classes, mocks, and AI tutor support.", href: "/register?plan=Core" },
  { icon: "🎯", title: "A Level", description: "A Level Computer Science — live online classes.", href: "/a-level#apply" },
  { icon: "📘", title: "O Level", description: "O Level subjects — live online classes.", href: "/o-level#apply" },
  { icon: "📗", title: "9th Grade", description: "Punjab Board 9th Class — live online classes.", href: "/punjab-board-9th-class#apply" },
  { icon: "📙", title: "10th Grade", description: "Punjab Board 10th Class — live online classes.", href: "/punjab-board-10th-class#apply" },
] as const;

export default function JoinPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 1000 }}>
        <div className="eyebrow">Get started</div>
        <h1 className="title" style={{ marginTop: 8 }}>Which program are you joining?</h1>
        <p className="lead">Pick your program below and we&apos;ll take you straight to its registration form.</p>

        <div className="grid grid-3" style={{ marginTop: 32, gap: 24 }}>
          {PROGRAMS.map((p) => (
            <Link href={p.href} key={p.title} className="card" style={{ display: "block", textDecoration: "none" }}>
              <div className="icon">{p.icon}</div>
              <h3 style={{ color: "var(--navy)" }}>{p.title}</h3>
              <p>{p.description}</p>
              <span style={{ color: "var(--blue)", fontWeight: 700, fontSize: ".85rem" }}>Register →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
