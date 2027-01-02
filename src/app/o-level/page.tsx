import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { CTAButton, FAQAccordion } from "@/components/site";
import { OLevelRegistrationForm } from "@/components/forms";
import { FacultySection } from "@/components/academy/FacultySection";
import { AcademyPricingTable } from "@/components/academy/AcademyPricingTable";
import { LearningJourney } from "@/components/academy/LearningJourney";
import { TrackViewContent } from "./TrackViewContent";
import { getCohortForSubject, getSubject, marginalPriceForNextSubject } from "@/lib/academy/data";
import { getIntroLecture } from "@/lib/lectures";
import { getSession } from "@/lib/auth";
import { getOLevelAccessMap } from "@/lib/olevelAccess";
import { getUserProgram } from "@/lib/users";
import { listWorkbooks } from "@/lib/workbooks";
import { WorkbookDownloadLink } from "@/components/WorkbookDownloadLink";
import { getWorkbookPageForTitle } from "@/lib/guides/workbooks";

const BASE_URL = "https://academy.thedigitaltutor.net";
const DIAGNOSTIC_URL = "https://scheduler.zoom.us/ibrahim-malick/o-a-level-diagnostic";

// Fetches intro-lecture data from the DB per request — previously implicit
// via the searchParams prop, which forced this dynamically without it.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Online O Level Tuition in Pakistan",
  description: "Live online Cambridge O Level and IGCSE tuition in eight subjects, with weekly parent reports and scholarships up to 100%.",
  alternates: { canonical: `${BASE_URL}/o-level` },
  openGraph: {
    title: "January 11 — O Level Cohort",
    description: "Eight Cambridge O Level subjects, specialist teachers, weekly parent reports and scholarship opportunities.",
    url: `${BASE_URL}/o-level`,
    type: "website",
    // Declaring an openGraph block here overrides the root layout's, which
    // drops the file-based /opengraph-image — it has to be named explicitly
    // on every page that sets its own openGraph.
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
    title: "January 11 — O Level Cohort",
    description: "Eight Cambridge O Level subjects, specialist teachers, weekly parent reports and scholarship opportunities.",
  },
};

const BENEFITS = [
  { title: "Live Specialist-Led Classes", icon: "🎓", description: "Students receive live instruction, explanation and opportunities to ask questions." },
  { title: "Weekly Office Hours", icon: "🚪", description: "Students can get help between classes instead of remaining stuck until the next lesson." },
  { title: "Past-Paper and Exam Practice", icon: "📝", description: "Students work through exam-style questions, writing tasks and timed practice." },
  { title: "Between-Class Study Support", icon: "🤖", description: "Students receive structured homework, revision guidance and supervised AI-assisted explanations." },
  { title: "Weekly Parent Progress Reports", icon: "📊", description: "Every week, parents receive visibility into attendance, homework, strengths, weaknesses and recommended next steps." },
];

const TRUST_POINTS = [
  "Live subject-specialist classes",
  "Open weekly office hours",
  "Weekly parent progress reports",
  "Original and properly licensed learning resources",
  "No grade guarantee",
];

const FAQ_ITEMS: [string, string][] = [
  ["Who teaches these classes?", "Ibrahim Malick teaches English and Computer Science; Waqas Ahmed Baig teaches Mathematics; Dr. Shams Hamid teaches Physics, Chemistry and Biology; Dr. Shaista Perween teaches Urdu. Pakistan Studies faculty details will be announced."],
  ["Are the classes live or recorded?", "Classes are delivered live online."],
  ["Can we book a free assessment before enrolling?", "Yes. Choose a convenient time for a free diagnostic assessment and parent consultation using the booking link above. No payment is required."],
  ["What happens if my child misses a class?", "Our missed-class and recording policy will be shared with you directly after you register."],
  ["How often are classes held?", "English: Monday, Wednesday and Saturday at 7:30 PM; Mathematics: Monday, Wednesday and Friday at 6:00 PM; Computer Science: Tuesday, Thursday and Saturday at 6:00 PM. All times PKT. Other subject timings will be confirmed by admissions."],
  ["Does the program guarantee a particular grade?", "No. The program provides teaching, practice, feedback and structured preparation, but no examination grade can be guaranteed."],
  ["How will parents receive progress updates?", "Parents will receive weekly reports covering attendance, homework, current strengths, areas for improvement and recommended next steps."],
  ["How do I pay?", "Registration is free. When you're ready to unlock a subject, pay via bank transfer from your dashboard — that subject unlocks once we verify your payment."],
  ["What is the refund policy?", "If you cancel within 7 days of your first payment, you'll receive a 100% refund. See our full Refund & Cancellation Policy for details."],
  ["Is The Digital Tutor affiliated with Cambridge?", "No. The Digital Tutor is an independent tuition provider and is not affiliated with or endorsed by Cambridge University Press & Assessment."],
];

const COHORT_SCHEDULE = {
  enrollment: "January 11 cohort",
  officeHours: "Weekly — confirm time with admissions",
} as const;

const WORKBOOK_THEMES = [
  { icon: "📘", accent: "#155eef", grad: "linear-gradient(135deg,#155eef,#18a999)", glow: "rgba(21,94,239,.35)", soft: "#eff6ff" },
  { icon: "📖", accent: "#7c3aed", grad: "linear-gradient(135deg,#7c3aed,#a855f7)", glow: "rgba(124,58,237,.35)", soft: "#f5f3ff" },
  { icon: "📗", accent: "#059669", grad: "linear-gradient(135deg,#059669,#10b981)", glow: "rgba(5,150,105,.35)", soft: "#ecfdf5" },
  { icon: "📙", accent: "#ea580c", grad: "linear-gradient(135deg,#ea580c,#f59e0b)", glow: "rgba(234,88,12,.35)", soft: "#fff7ed" },
] as const;

const SUBJECT_CLASS_TIME: Record<string, string> = {
  "english-language": "Mon, Wed, Sat · 7:30 PM (PKT)",
  "mathematics": "Mon, Wed, Fri · 6:00 PM (PKT)",
  "computer-science": "Tue, Thu, Sat · 6:00 PM (PKT)",
};

function CohortCard({ subjectSlug, basePrice, isSignedInStudent, unlockedSubjects, fullyBooked }: { subjectSlug: string; basePrice: number; isSignedInStudent: boolean; unlockedSubjects: string[]; fullyBooked?: boolean }) {
  const subject = getSubject(subjectSlug);
  const cohort = getCohortForSubject(subjectSlug);
  if (!subject) return null;

  const isUnlocked = !fullyBooked && unlockedSubjects.includes(subjectSlug);
  const marginalPrice = isSignedInStudent && !isUnlocked && !fullyBooked ? marginalPriceForNextSubject(unlockedSubjects.length) : basePrice;
  const isDiscounted = isSignedInStudent && !fullyBooked && marginalPrice < basePrice;

  const classTime = SUBJECT_CLASS_TIME[subjectSlug];
  const priceValue = fullyBooked ? `PKR ${basePrice.toLocaleString()}` : isUnlocked ? "Unlocked ✓" : `PKR ${marginalPrice.toLocaleString()}${isDiscounted ? " (bundle price)" : ""}`;
  const rows: [string, string][] = [
    ["Enrollment", fullyBooked ? "Coming soon" : COHORT_SCHEDULE.enrollment],
    ["Class day & time (PKT)", classTime ?? "To be confirmed"],
    ["Weekly office hours", COHORT_SCHEDULE.officeHours],
    ["Monthly price", priceValue],
  ];

  const body = (
    <>
      <div className="eyebrow" style={fullyBooked ? { color: "#92400e" } : undefined}>
        {fullyBooked ? "Coming soon" : `${cohort?.targetExam ?? "May/June 2027"} target`}
      </div>
      <h3 style={{ marginTop: 6 }}>O Level {subject.name}</h3>
      <div style={{ display: "grid", gap: 6, margin: "12px 0 18px" }}>
        {rows.map(([label, value]) => (
          <div key={label} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 12px", fontSize: ".85rem", padding: "4px 0", borderBottom: "1px solid #f0f4f8" }}>
            <span style={{ color: "var(--muted)" }}>{label}</span>
            <span style={{ fontWeight: 700, textAlign: "right", color: value === "To be confirmed" || value === "Coming soon" ? "#92400e" : isUnlocked ? "#15803d" : "var(--navy)" }}>{value}</span>
          </div>
        ))}
      </div>
      {fullyBooked ? (
        <span style={{ marginTop: "auto", color: "#92400e", fontWeight: 700, fontSize: ".9rem" }}>
          Coming soon — not open for enrollment yet
        </span>
      ) : !isSignedInStudent ? (
        <Link href="/o-level#apply" className="btn btn-primary" style={{ marginTop: "auto" }}>
          Register to Get Started
        </Link>
      ) : isUnlocked ? (
        <span style={{ marginTop: "auto", color: "#15803d", fontWeight: 700, fontSize: ".9rem" }}>View lessons →</span>
      ) : (
        <span style={{ marginTop: "auto", color: "var(--blue)", fontWeight: 700, fontSize: ".9rem" }}>
          Unlock this subject →{isDiscounted && <span style={{ display: "block", fontWeight: 600, fontSize: ".78rem", color: "#15803d" }}>Bundle price — you already have {unlockedSubjects.length} subject{unlockedSubjects.length > 1 ? "s" : ""} unlocked</span>}
        </span>
      )}
    </>
  );

  // The card itself is unchanged — the signed-in student still gets the whole
  // card as a link into lectures/unlock, and the anonymous visitor still gets
  // the "Register Now" CTA.
  const card = isSignedInStudent && !fullyBooked ? (
    <Link href={isUnlocked ? `/o-level/lectures?subject=${subjectSlug}` : `/o-level/unlock?subject=${subjectSlug}`} className="card" style={{ display: "flex", flexDirection: "column", textDecoration: "none", flex: 1 }}>
      {body}
    </Link>
  ) : (
    <div className="card" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
      {body}
    </div>
  );

  // Nothing on the site linked to /o-level/<subject> until now — they were
  // orphan pages reachable only through the sitemap, which is why Google had
  // not discovered them. This link sits OUTSIDE the card so it never nests
  // inside the signed-in student's whole-card anchor.
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {card}
      <Link
        href={`/o-level/${subjectSlug}`}
        style={{ display: "block", marginTop: 10, textAlign: "center", color: "var(--blue)", fontWeight: 700, fontSize: ".82rem", textDecoration: "none" }}
      >
        Full syllabus, FAQs &amp; class model →
      </Link>
      {subjectSlug === "computer-science" && (
        <Link
          href="/o-level/computer-science-book"
          style={{ display: "block", marginTop: 4, textAlign: "center", color: "var(--muted)", fontWeight: 600, fontSize: ".78rem", textDecoration: "none" }}
        >
          Also available: the Computer Science workbook →
        </Link>
      )}
    </div>
  );
}

function IntroVideoCard({ label, title, videoUrl, thumbnailUrl }: { label: string; title: string; videoUrl: string; thumbnailUrl: string }) {
  return (
    <div className="card" style={{ padding: 0, overflow: "hidden" }}>
      <video
        controls
        preload="metadata"
        poster={thumbnailUrl || undefined}
        src={videoUrl}
        style={{ width: "100%", aspectRatio: "16/9", display: "block", background: "#0c1629" }}
      />
      <div style={{ padding: "16px 20px" }}>
        <div className="eyebrow" style={{ marginBottom: 4 }}>{label}</div>
        <p style={{ margin: 0, fontWeight: 700, color: "var(--navy)" }}>{title}</p>
      </div>
    </div>
  );
}

export default async function OLevelPage() {
  const [mathIntro, englishIntro, session, workbooks] = await Promise.all([
    getIntroLecture("o-level", "mathematics"),
    getIntroLecture("o-level", "english-language"),
    getSession(),
    listWorkbooks(),
  ]);
  const isSignedInStudent = session?.role === "student";
  // Specifically "already has an O-Level account" — a signed-in SAT student
  // who hasn't registered for O-Level yet should still see the registration
  // form here, not a dead-end "you're signed in" card. session.program is
  // only reliable on tokens issued since it was added — older sessions (up
  // to 7 days) don't have it, so fall back to a real DB lookup rather than
  // assuming O-Level, which would wrongly hide the registration form from a
  // SAT-only student.
  const isSignedInAsOLevel = isSignedInStudent
    && (session!.program ?? await getUserProgram(session!.email)) === "o-level";
  const accessMap = isSignedInStudent ? await getOLevelAccessMap(session!.email) : {};
  const unlockedSubjects = Object.entries(accessMap).filter(([, status]) => status === "unlocked").map(([subject]) => subject);

  return (
    <>
      <TrackViewContent />

      {/* 1 — Hero */}
      <section className="section band">
        <div className="container">
          <div className="eyebrow" style={{ color: "#5eead4" }}>Cambridge O Level / IGCSE · Live Online Tuition</div>
          <h1 className="display" style={{ color: "#fff", maxWidth: 780 }}>
            Online O Level Tuition in Pakistan — Live Cambridge Classes
          </h1>
          {/* The old H1. Kept verbatim as the sub-headline so the positioning
              survives, while the H1 itself now carries the query people
              actually search. */}
          <p style={{ color: "#5eead4", fontSize: "clamp(1.15rem,2.2vw,1.6rem)", fontWeight: 800, letterSpacing: "-.02em", margin: "-8px 0 16px", maxWidth: 780 }}>
            Where students are never left stuck.
          </p>
          <p className="lead" style={{ color: "rgba(255,255,255,.78)" }}>
            Live online classes, Cambridge-style exam practice, personalized feedback and weekly parent progress reports for
            students preparing for Cambridge O Level and IGCSE examinations.
          </p>
          <p style={{ color: "#5eead4", fontWeight: 700, fontSize: ".95rem" }}>
            January 11 cohort: English, Urdu, Pakistan Studies, Computer Science, Mathematics, Physics, Chemistry and Biology.
          </p>
          <div className="actions">
            {isSignedInStudent ? (
              <CTAButton href="/dashboard" variant="accent">Go to My Dashboard</CTAButton>
            ) : (
              <>
                <CTAButton href="/o-level/diagnostic" variant="accent">Take a Free Subject Diagnostic</CTAButton>
                <CTAButton href={DIAGNOSTIC_URL} variant="ghost">Book a Free Consultation</CTAButton>
                <CTAButton href="#apply" variant="ghost">Register Free</CTAButton>
              </>
            )}
            <CTAButton href="#subjects" variant="ghost">View Subjects and Schedule</CTAButton>
          </div>
          <p style={{ color: "rgba(255,255,255,.88)", marginTop: 20 }}>Start with a free online subject assessment and book a parent consultation. <Link href="/scholarship" style={{ color: "#5eead4", fontWeight: 800 }}>Scholarships of 25%, 50% or up to 100% are available</Link>, subject to individual review and approval.</p>
          <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 10 }}>
            {TRUST_POINTS.map((t) => (
              <span key={t} className="badge teal">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Free workbooks — public, no sign-in required. Only renders once the founder has uploaded at least one. */}
      {workbooks.length > 0 && (
        <section className="section soft">
          <div className="container">
            <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
              <div className="eyebrow" style={{ justifyContent: "center" }}>Free download</div>
              <h2 className="title">Free Masterclass Workbook</h2>
              <p className="lead" style={{ margin: "0 auto" }}>
                Get a feel for our teaching before you register — free to download, no account required.
              </p>
            </div>
            <div className="grid grid-2" style={{ marginTop: 40, maxWidth: 760, marginLeft: "auto", marginRight: "auto" }}>
              {workbooks.map((w, i) => {
                const theme = WORKBOOK_THEMES[i % WORKBOOK_THEMES.length];
                const landing = getWorkbookPageForTitle(w.title);
                return (
                  <div key={w.id} style={{ display: "flex", flexDirection: "column" }}>
                  <WorkbookDownloadLink
                    id={w.id}
                    href={w.fileUrl}
                    fileName={w.fileName}
                    title={w.title}
                    className="module-card fade-up"
                    style={{ "--module-accent": theme.accent, "--module-accent-grad": theme.grad, "--module-glow": theme.glow, flex: 1 } as CSSProperties}
                  >
                    <article className="card" style={{ height: "100%", position: "relative", overflow: "hidden" }}>
                      <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: theme.grad, opacity: 0.08 }} />
                      <div className="module-icon">{theme.icon}</div>
                      <div style={{ display: "inline-block", marginTop: 12, marginBottom: 6, padding: "2px 10px", borderRadius: 999, background: theme.soft, color: theme.accent, fontSize: ".7rem", fontWeight: 800, letterSpacing: ".05em", textTransform: "uppercase" }}>
                        Free PDF
                      </div>
                      <h3>{w.title}</h3>
                      <p>Printable practice pages you can start on today — no account required.</p>
                      <span className="module-arrow" style={{ color: theme.accent, fontWeight: 700, fontSize: ".85rem" }}>Download PDF →</span>
                    </article>
                  </WorkbookDownloadLink>
                  {landing && (
                    <Link href={`/resources/${landing.slug}`} style={{ display: "block", marginTop: 10, textAlign: "center", color: theme.accent, fontWeight: 700, fontSize: ".82rem", textDecoration: "none" }}>
                      What is inside this workbook →
                    </Link>
                  )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Introduction videos — only renders once the founder has set at least one */}
      {(mathIntro || englishIntro) && (
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="container">
            <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
              <div className="eyebrow" style={{ justifyContent: "center" }}>See it for yourself</div>
              <h2 className="title">Meet Your Subjects</h2>
            </div>
            <div className={mathIntro && englishIntro ? "grid grid-2" : undefined} style={{ marginTop: 40, ...(!(mathIntro && englishIntro) ? { maxWidth: 640, marginLeft: "auto", marginRight: "auto" } : {}) }}>
              {englishIntro && (
                <IntroVideoCard label="English Language" title={englishIntro.title} videoUrl={englishIntro.video_url} thumbnailUrl={englishIntro.thumbnail_url} />
              )}
              {mathIntro && (
                <IntroVideoCard label="Mathematics" title={mathIntro.title} videoUrl={mathIntro.video_url} thumbnailUrl={mathIntro.thumbnail_url} />
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2 — Subjects and schedules */}
      <section id="subjects" className="section soft" style={{ scrollMarginTop: 90 }}>
        <div className="container">
          <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
            <div className="eyebrow" style={{ justifyContent: "center" }}>January 11 cohort</div>
            <h2 className="title">Eight O Level Subjects for January 11</h2>
            <p className="lead" style={{ margin: "0 auto" }}>
              Meet our specialist teachers. Confirmed class times are below; other subject timetables will be confirmed by admissions.
            </p>
          </div>
          <div className="grid grid-3" style={{ marginTop: 40 }}>
            <CohortCard subjectSlug="english-language" basePrice={10000} isSignedInStudent={isSignedInStudent} unlockedSubjects={unlockedSubjects} />
            <CohortCard subjectSlug="mathematics" basePrice={10000} isSignedInStudent={isSignedInStudent} unlockedSubjects={unlockedSubjects} />
            <CohortCard subjectSlug="computer-science" basePrice={10000} isSignedInStudent={isSignedInStudent} unlockedSubjects={unlockedSubjects} />
          </div>
          <div className="card" style={{ marginTop: 24, textAlign: "center", background: "#eaf1ff", borderColor: "#c9dcfb" }}>
            <p style={{ margin: 0, fontWeight: 700, color: "var(--navy)" }}>Any 2 subjects: PKR 18,000 per month</p>
            <p style={{ margin: "6px 0 0", fontWeight: 700, color: "var(--navy)" }}>Any three subjects: PKR 24,000 per month</p>
          </div>

          <div style={{ maxWidth: 720, margin: "56px auto 0", textAlign: "center" }}>
            <h2 className="title">Urdu, Pakistan Studies and Science Subjects</h2>
            <p className="lead" style={{ margin: "0 auto" }}>Register your interest now; admissions will confirm the timetable and availability before payment.</p>
          </div>
          <div className="grid grid-3" style={{ marginTop: 32 }}>
            {[
              ["Urdu", "Dr. Shaista Perween · PhD in Urdu"],
              ["Pakistan Studies", "Faculty and schedule to be confirmed"],
              ["Physics", "Dr. Shams Hamid · University professor"],
              ["Chemistry", "Dr. Shams Hamid · University professor"],
              ["Biology", "Dr. Shams Hamid · University professor"],
            ].map(([name, teacher]) => (
              <article key={name} className="card">
                <div className="eyebrow">January cohort · Register interest</div>
                <h3>{name}</h3><p>{teacher}</p>
                <p>Timetable to be announced.</p>
                <a className="btn btn-primary" href={`mailto:ibrahim@thedigitaltutor.net?subject=${encodeURIComponent("O Level " + name + " — January cohort inquiry")}`}>Ask admissions →</a>
              </article>
            ))}
          </div>
          <div className="actions" style={{ justifyContent: "center", marginTop: 24 }}><CTAButton href="/o-level/diagnostic">Take a Free Subject Diagnostic →</CTAButton><CTAButton href={DIAGNOSTIC_URL} secondary>Book a Free Consultation</CTAButton></div>
        </div>
      </section>

      {/* 3 — What students receive */}
      <section className="section">
        <div className="container">
          <div className="eyebrow">What students receive</div>
          <h2 className="title">Support that doesn&apos;t stop when class ends</h2>
          <div className="grid grid-3" style={{ marginTop: 40 }}>
            {BENEFITS.map((b) => (
              <article className="card" key={b.title}>
                <div className="icon">{b.icon}</div>
                <h3>{b.title}</h3>
                <p>{b.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4 — How the program works */}
      <section className="section soft">
        <div className="container">
          <LearningJourney />
        </div>
      </section>

      <FacultySection />

      {/* 6 — Founding-cohort pricing */}
      <section className="section soft">
        <div className="container">
          <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center" }}>
            <div className="eyebrow" style={{ justifyContent: "center" }}>Founding cohort</div>
            <h2 className="title">Lock in founder pricing</h2>
          </div>
          <div style={{ maxWidth: 900, margin: "40px auto 0" }}>
            <AcademyPricingTable />
          </div>
          <p style={{ textAlign: "center", marginTop: 28, color: "#6b7c93", fontSize: ".92rem" }}>
            Need financial assistance? Limited awards are subject to individual review and approval.{" "}
            <Link href="/scholarship" style={{ color: "#155eef", fontWeight: 700 }}>Apply for a scholarship of 25%, 50%, or up to 100% →</Link>
          </p>
        </div>
      </section>

      {/* 7 — Parent trust and reporting */}
      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: "center" }}>
          <div>
            <div className="eyebrow">Parent trust</div>
            <h2 className="title">Clear visibility, every week</h2>
            <p className="lead">
              Parents are not paying for more worksheets — they&apos;re paying for structure, accountability,
              teacher guidance, and progress visibility.
            </p>
          </div>
          <div className="card">
            <ul className="check-list">
              <li>Weekly attendance and homework summary</li>
              <li>Current strengths and areas for improvement</li>
              <li>Recommended next steps for the coming week</li>
              <li>A clear route to contact the teaching team</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 8 — FAQ */}
      <section id="faq" className="section soft" style={{ scrollMarginTop: 90 }}>
        <div className="container" style={{ maxWidth: 780 }}>
          <div className="eyebrow">Questions, answered</div>
          <h2 className="title">Frequently asked questions</h2>
          <FAQAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      {/* 9 — Registration form */}
      <section id="apply" className="section" style={{ scrollMarginTop: 90 }}>
        <div className="container" style={{ maxWidth: 900 }}>
          {isSignedInAsOLevel ? (
            <div className="card" style={{ maxWidth: 560, margin: "0 auto", textAlign: "center", padding: 40, background: "linear-gradient(135deg,#d4faf5,#eaf4ff)" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>✅</div>
              <p style={{ fontWeight: 800, color: "#075a50", marginBottom: 8, fontSize: "1.05rem" }}>You&apos;re signed in</p>
              <p style={{ color: "#2d6b60", lineHeight: 1.65, margin: "0 auto 20px" }}>
                Head to your dashboard to browse lectures, quizzes and past papers, or unlock a subject.
              </p>
              <Link href="/dashboard" className="btn btn-primary">Go to my dashboard →</Link>
            </div>
          ) : (
            <>
              <div style={{ maxWidth: 720, margin: "0 auto 40px", textAlign: "center" }}>
                <div className="eyebrow" style={{ justifyContent: "center" }}>Register free</div>
                <h2 className="title">Create Your Free O Level Account</h2>
                <p className="lead" style={{ margin: "0 auto" }}>
                  Registration is free. Browse lectures, quizzes and past papers right away — pay only when you&apos;re
                  ready to unlock a subject.
                </p>
              </div>
              <OLevelRegistrationForm />
            </>
          )}
        </div>
      </section>

      {/* 10 — How unlocking works */}
      <section className="section soft">
        <div className="container" style={{ maxWidth: 780, textAlign: "center" }}>
          <div className="eyebrow" style={{ justifyContent: "center" }}>What happens next</div>
          <h2 className="title">Register free, unlock when you&apos;re ready</h2>
          <div className="grid grid-3" style={{ marginTop: 32, textAlign: "left" }}>
            <div className="card">
              <div className="icon">1</div>
              <h3>Register free</h3>
              <p>Create your account above — no payment required. You can sign in and look around right away.</p>
            </div>
            <div className="card">
              <div className="icon">2</div>
              <h3>Pick a subject to unlock</h3>
              <p>From your dashboard, choose an available subject and submit your payment details for verification. For other subjects, confirm availability with admissions first.</p>
            </div>
            <div className="card">
              <div className="icon">3</div>
              <h3>Verified &amp; unlocked</h3>
              <p>Once we verify your payment, that subject unlocks and you&apos;ll get an email confirming access — usually within a business day.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
