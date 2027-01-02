import Link from "next/link";
import { INSTRUCTORS } from "@/lib/academy/data";
import { InstructorProfile } from "./InstructorProfile";

export function FacultySection({ standalone = false }: { standalone?: boolean }) {
  return (
    <section id="faculty" className="section soft">
      <div className="container">
        <div style={{ maxWidth: 760, margin: "0 auto", textAlign: "center" }}>
          <div className="eyebrow" style={{ justifyContent: "center" }}>Meet our faculty</div>
          {standalone ? (
            <h1 className="title">Subject specialists. One Academy.</h1>
          ) : (
            <h2 className="title">Subject specialists. One Academy.</h2>
          )}
          <p className="lead">Meet the educators behind our January O Level cohort. Each brings subject expertise and a shared commitment to structured learning and clear progress for parents.</p>
        </div>
        <div className="grid grid-2" style={{ marginTop: 32 }}>
          {INSTRUCTORS.map(instructor => <InstructorProfile key={instructor.id} instructor={instructor} />)}
        </div>
        <div className="actions" style={{ justifyContent: "center", marginTop: 24 }}>
          {!standalone && <Link className="btn btn-primary" href="/faculty">Meet the faculty →</Link>}
          <Link className="btn btn-primary" href="/o-level#subjects">Explore O Level subjects →</Link>
        </div>
      </div>
    </section>
  );
}
