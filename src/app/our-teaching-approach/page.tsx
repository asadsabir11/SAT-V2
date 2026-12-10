import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";

const BASE_URL = "https://academy.thedigitaltutor.net";
const TITLE = "Our Teaching Approach | The Digital Tutor Academy";
const DESCRIPTION = "Discover how The Digital Tutor uses diagnostic assessment, clear explanations, guided practice, and individual feedback to build independent learners.";
const WHATSAPP_LINK = "https://wa.me/923316663291?text=Assalam-oAlaikum%2C%20mujhe%20Digital%20Tutor%20ki%20teaching%20approach%20per%20consultation%20chahiye.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${BASE_URL}/our-teaching-approach` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${BASE_URL}/our-teaching-approach`,
    type: "article",
    images: ["/images/teaching-approach-guided-group.webp"],
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
    { "@type": "ListItem", position: 2, name: "Our Teaching Approach", item: `${BASE_URL}/our-teaching-approach` },
  ],
};

const SECTION_HEADING_STYLE: CSSProperties = { color: "var(--navy)", fontSize: "1.3rem", fontWeight: 800, marginTop: 40, marginBottom: 4 };
const P_STYLE: CSSProperties = { marginTop: 14, lineHeight: 1.75, color: "#2d4261" };

export default function OurTeachingApproachPage() {
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div className="container" style={{ maxWidth: 760 }}>
        <nav style={{ marginBottom: 20, color: "var(--muted)", fontSize: ".85rem" }}>
          <Link href="/" style={{ color: "var(--muted)" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--navy)" }}>Our Teaching Approach</span>
        </nav>

        <div className="eyebrow">From Understanding to Independent Performance</div>
        <h1 className="title" style={{ marginTop: 8 }}>Our Teaching Approach</h1>
        <p style={{ marginTop: 8, color: "var(--muted)", fontWeight: 700 }}>By Dr. Ibrahim Malick</p>

        <img
          src="/images/teaching-approach-guided-group.webp"
          alt="Teacher guiding students through a learning activity"
          style={{ width: "100%", borderRadius: 16, marginTop: 24, boxShadow: "0 12px 32px rgba(7,27,51,.15)" }}
        />

        <p style={P_STYLE}>
          Every student starts from a different place. At The Digital Tutor, we begin by understanding what each
          learner knows, where they need support, and what they want to achieve.
        </p>
        <p style={P_STYLE}>
          Our teaching combines clear explanations, guided practice, purposeful homework, and individual feedback.
          The aim is to build subject knowledge, confidence, and the ability to work independently—with examination
          preparation integrated throughout.
        </p>

        <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ marginTop: 20 }}>
          Discuss Your Learning Needs
        </a>

        <h2 style={SECTION_HEADING_STYLE}>We begin with understanding the learner</h2>
        <p style={P_STYLE}>
          Two students studying the same syllabus may need different kinds of support. One may understand a
          scientific concept but struggle to explain it in writing. Another may remember a mathematical formula
          without knowing when to apply it.
        </p>
        <p style={P_STYLE}>
          Short diagnostic tasks, questions, and reviews of previous work help us identify these differences. We use
          that evidence to decide where teaching should begin and which skills need attention.
        </p>
        <p style={P_STYLE}>
          Assessment continues throughout the learning process. Classroom answers and homework help us decide
          whether to move forward, revisit a concept, or provide additional practice. This reflects the formative
          assessment approach described by Black and Wiliam (1998).
        </p>

        <h2 style={SECTION_HEADING_STYLE}>We explain the thinking behind the answer</h2>
        <p style={P_STYLE}>Students need to understand how an answer is reached.</p>
        <p style={P_STYLE}>
          In mathematics, we explain why a method applies before carrying out the calculation. In English, we show
          how a response connects a point with evidence and explanation. In computer science, we trace algorithms
          and examine how their variables change.
        </p>
        <p style={P_STYLE}>
          We introduce complex material in manageable steps, model the reasoning, and check understanding along the
          way. These practices align with Rosenshine&apos;s (2012) principles of instruction.
        </p>

        <h2 style={SECTION_HEADING_STYLE}>We guide practice, then build independence</h2>
        <p style={P_STYLE}>
          After an explanation, students attempt a task with support. That support may include a question, a
          partially completed example, or a reminder of an underlying principle.
        </p>
        <p style={P_STYLE}>
          As understanding develops, we reduce the assistance. Students then attempt comparable tasks independently,
          allowing us to see what they can do without prompts.
        </p>
        <p style={P_STYLE}>
          This progression—from modelling through guided practice to independent work—is central to our approach
          (Rosenshine, 2012).
        </p>

        <img
          src="/images/teaching-approach-guided-practice.webp"
          alt="Teacher supporting a student during guided practice"
          style={{ width: "100%", borderRadius: 16, marginTop: 24, boxShadow: "0 12px 32px rgba(7,27,51,.15)" }}
        />

        <h2 style={SECTION_HEADING_STYLE}>We give homework a clear purpose</h2>
        <p style={P_STYLE}>
          Homework provides an opportunity to apply learning beyond the lesson and reveal areas that still need
          attention.
        </p>
        <p style={P_STYLE}>
          Assignments may ask students to explain an idea, complete a calculation, analyse a passage, or solve an
          unfamiliar problem. We use their work to distinguish between following a familiar example and choosing an
          appropriate approach independently.
        </p>
        <p style={P_STYLE}>
          We also revisit earlier material through short recall activities and cumulative practice. Research
          supports practice testing and spreading learning over time as useful strategies for strengthening learning
          and retention (Dunlosky et al., 2013).
        </p>

        <h2 style={SECTION_HEADING_STYLE}>We make feedback specific and actionable</h2>
        <p style={P_STYLE}>
          A mark shows how a student performed. Useful feedback also explains what needs to improve and how to
          approach the next attempt.
        </p>
        <p style={P_STYLE}>
          For example, an incorrect physics answer may reveal a difficulty with the concept, the equation, the
          substitution, or the units. Identifying the specific difficulty makes the next step clearer.
        </p>
        <p style={P_STYLE}>
          Students are encouraged to correct their work and try again. This approach draws on Hattie and
          Timperley&apos;s (2007) account of feedback that connects learning goals, current performance, and
          subsequent action.
        </p>

        <h2 style={SECTION_HEADING_STYLE}>We prepare students to apply knowledge in examinations</h2>
        <p style={P_STYLE}>
          Examinations require students to interpret questions, recognise command words, organise answers, and
          manage time.
        </p>
        <p style={P_STYLE}>
          We incorporate past-paper questions and timed practice so students can develop these skills alongside
          their subject knowledge. We ask students to understand why an answer meets the question&apos;s requirements
          and how the same concept might appear in a different form.
        </p>
        <p style={P_STYLE}>
          A model paragraph can demonstrate structure; the next step is writing an answer to a new prompt. A worked
          algorithm can illustrate a process; the next step is analysing a different problem.
        </p>

        <h2 style={SECTION_HEADING_STYLE}>We support confidence through visible progress</h2>
        <p style={P_STYLE}>
          Students who have experienced difficulty need opportunities to recognise what they are learning to do.
        </p>
        <p style={P_STYLE}>
          We combine clear expectations with patient explanation and specific encouragement. We draw attention to
          meaningful progress: correcting a recurring error, selecting a suitable method, or explaining an idea more
          clearly.
        </p>
        <p style={P_STYLE}>The aim is for confidence to grow alongside demonstrated understanding.</p>

        <h2 style={SECTION_HEADING_STYLE}>We help students take greater responsibility for learning</h2>
        <p style={P_STYLE}>
          Over time, students should become better able to identify their difficulties, choose suitable practice,
          and evaluate their own work.
        </p>
        <p style={P_STYLE}>
          We encourage them to explain mistakes, reflect on useful strategies, and identify their next priorities.
          This reflects the emphasis on planning, monitoring, and reflection within self-regulated learning
          (Zimmerman, 2002).
        </p>
        <p style={P_STYLE}>
          A practical indicator of progress is whether a student can complete a comparable task accurately with less
          assistance.
        </p>

        <img
          src="/images/teaching-approach-independent-work.webp"
          alt="Student completing work independently"
          style={{ width: "100%", borderRadius: 16, marginTop: 24, boxShadow: "0 12px 32px rgba(7,27,51,.15)" }}
        />

        <h2 style={SECTION_HEADING_STYLE}>A research-informed approach</h2>
        <p style={P_STYLE}>
          Our teaching framework brings established educational practices together around the needs of individual
          learners.
        </p>
        <p style={P_STYLE}>
          The research below supports the individual practices discussed on this page. It does not constitute an
          independent evaluation of The Digital Tutor or a guarantee of particular examination results.
        </p>

        <div style={{ marginTop: 24 }}>
          <a href="/our-teaching-approach.pdf" target="_blank" rel="noreferrer" style={{ color: "var(--blue)", fontWeight: 700, fontSize: ".92rem" }}>
            Download the full teaching methodology essay (PDF) →
          </a>
        </div>

        <h2 style={{ ...SECTION_HEADING_STYLE, fontSize: "1.05rem", marginTop: 40 }}>References</h2>
        <div style={{ marginTop: 12, fontSize: ".82rem", lineHeight: 1.8, color: "var(--muted)" }}>
          <p style={{ marginTop: 0 }}>
            Black, P., &amp; Wiliam, D. (1998). Assessment and classroom learning. <em>Assessment in Education:
            Principles, Policy &amp; Practice, 5</em>(1), 7–74.{" "}
            <a href="https://doi.org/10.1080/0969595980050102" target="_blank" rel="noreferrer" style={{ color: "var(--blue)" }}>
              https://doi.org/10.1080/0969595980050102
            </a>
          </p>
          <p>
            Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., &amp; Willingham, D. T. (2013). Improving
            students&apos; learning with effective learning techniques: Promising directions from cognitive and
            educational psychology. <em>Psychological Science in the Public Interest, 14</em>(1), 4–58.{" "}
            <a href="https://doi.org/10.1177/1529100612453266" target="_blank" rel="noreferrer" style={{ color: "var(--blue)" }}>
              https://doi.org/10.1177/1529100612453266
            </a>
          </p>
          <p>
            Hattie, J., &amp; Timperley, H. (2007). The power of feedback. <em>Review of Educational Research,
            77</em>(1), 81–112.{" "}
            <a href="https://doi.org/10.3102/003465430298487" target="_blank" rel="noreferrer" style={{ color: "var(--blue)" }}>
              https://doi.org/10.3102/003465430298487
            </a>
          </p>
          <p>
            Rosenshine, B. (2012). Principles of instruction: Research-based strategies that all teachers should
            know. <em>American Educator, 36</em>(1), 12–19, 39.{" "}
            <a href="https://www.aft.org/sites/default/files/Rosenshine.pdf" target="_blank" rel="noreferrer" style={{ color: "var(--blue)" }}>
              Read the article
            </a>
          </p>
          <p>
            Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. <em>Theory Into Practice,
            41</em>(2), 64–70.{" "}
            <a href="https://doi.org/10.1207/s15430421tip4102_2" target="_blank" rel="noreferrer" style={{ color: "var(--blue)" }}>
              https://doi.org/10.1207/s15430421tip4102_2
            </a>
          </p>
        </div>

        <div className="card" style={{ marginTop: 40, textAlign: "center", background: "#eaf1ff", borderColor: "#c9dcfb" }}>
          <h2 style={{ margin: 0, color: "var(--navy)", fontSize: "1.15rem", fontWeight: 800 }}>Let&apos;s discuss your learning needs</h2>
          <p style={{ marginTop: 10, color: "#2d4261" }}>
            Tell us about the subject, examination, or learning challenge you need help with. We can discuss your
            starting point and the support that may be appropriate.
          </p>
          <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ marginTop: 16 }}>
            Book a Consultation
          </a>
        </div>
      </div>
    </section>
  );
}
