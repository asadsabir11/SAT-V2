import type { Metadata } from "next";
import Link from "next/link";
import { WhatsAppOrderLink } from "@/components/WhatsAppOrderLink";
import { TrackViewContent } from "@/components/TrackViewContent";

const BASE_URL = "https://academy.thedigitaltutor.net";

const TITLE = "AS & A Level Computer Science Workbook — Volume 1 | The Digital Tutor";
const DESCRIPTION = "Buy Ibrahim Malick's AS & A Level Computer Science 9618 Volume 1 workbook — Fundamentals, Algorithms, Programming and Data Representation, with QR-linked video lessons and WhatsApp study support.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${BASE_URL}/a-level/computer-science-book-vol-1` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${BASE_URL}/a-level/computer-science-book-vol-1`,
    type: "website",
    images: ["/a-level-cs-vol1-workbook-cover.png"],
  },
};

const BENEFITS = [
  { icon: "📖", title: "Volume 1 topics", description: "Fundamentals, Algorithms, Programming, and Data Representation — the first half of the Cambridge AS & A Level Computer Science 9618 syllabus." },
  { icon: "✍️", title: "Worked examples & practice", description: "Exam-style questions worked through step by step, with practice questions for every topic." },
  { icon: "📱", title: "QR-linked video lessons", description: "Scan a QR code next to a topic to watch the companion video lesson for it." },
  { icon: "💬", title: "WhatsApp study support", description: "Access to WhatsApp study support that comes with the book." },
];

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
    { "@type": "ListItem", position: 2, name: "A Level", item: `${BASE_URL}/a-level` },
    { "@type": "ListItem", position: 3, name: "Computer Science Workbook — Volume 1", item: `${BASE_URL}/a-level/computer-science-book-vol-1` },
  ],
};

export default function ALevelComputerScienceVol1Page() {
  return (
    <section className="section">
      <TrackViewContent contentName="A Level CS Workbook Vol 1" contentCategory="a-level" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div className="container" style={{ maxWidth: 880 }}>
        <nav style={{ marginBottom: 20, color: "var(--muted)", fontSize: ".85rem" }}>
          <Link href="/" style={{ color: "var(--muted)" }}>Home</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <Link href="/a-level" style={{ color: "var(--muted)" }}>A Level</Link>
          <span style={{ margin: "0 8px" }}>/</span>
          <span style={{ color: "var(--navy)" }}>Computer Science Workbook — Volume 1</span>
        </nav>

        <div className="eyebrow">Study resource</div>
        <h1 className="title" style={{ marginTop: 8 }}>AS &amp; A Level Computer Science Interactive Exam Workbook — Volume 1</h1>
        <p className="lead">
          A Cambridge AS &amp; A Level Computer Science 9618 revision workbook covering Fundamentals, Algorithms,
          Programming and Data Representation — with worked examples, practice questions, QR-linked video lessons
          and WhatsApp study support. Written by Ibrahim Malick, educator and A Level Computer Science tutor at
          The Digital Tutor.
        </p>

        <h2 style={{ color: "var(--navy)", fontSize: "1.15rem", fontWeight: 800, marginTop: 32 }}>Pricing &amp; how to buy</h2>
        <div className="grid grid-2" style={{ marginTop: 16, alignItems: "center" }}>
          <div
            className="card"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "linear-gradient(135deg,#f5f3ff,#eff6ff)", minHeight: 280 }}
          >
            <img
              src="/a-level-cs-vol1-workbook-cover.png"
              alt="Cover of Ibrahim Malick's AS & A Level Computer Science Interactive Exam Workbook, Volume 1, for Cambridge 9618."
              style={{ maxWidth: "100%", maxHeight: 360, borderRadius: 8, boxShadow: "0 8px 24px rgba(7,27,51,.15)", display: "block" }}
            />
          </div>
          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "6px 0" }}>
                <span style={{ color: "var(--muted)" }}>Paperback</span>
                <strong style={{ color: "var(--navy)" }}>PKR 3,000</strong>
              </div>
            </div>
            <WhatsAppOrderLink title="A Level Computer Science Workbook — Volume 1" price={3000} className="btn btn-primary">
              Order on WhatsApp →
            </WhatsAppOrderLink>
            <p style={{ marginTop: 12, color: "var(--muted)", fontSize: ".8rem", lineHeight: 1.6 }}>
              Message us on WhatsApp to order — we&apos;ll confirm payment details and delivery with you directly.
            </p>
          </div>
        </div>

        <h2 style={{ color: "var(--navy)", fontSize: "1.15rem", fontWeight: 800, marginTop: 40 }}>What&apos;s inside Volume 1</h2>
        <div className="grid grid-2" style={{ marginTop: 16 }}>
          {BENEFITS.map((b) => (
            <article className="card" key={b.title}>
              <div className="icon">{b.icon}</div>
              <h3>{b.title}</h3>
              <p>{b.description}</p>
            </article>
          ))}
        </div>

        <p style={{ marginTop: 32, color: "var(--muted)", fontSize: ".82rem", lineHeight: 1.6 }}>
          This workbook is a study resource and does not guarantee a particular grade. The Digital Tutor is an
          independent tuition provider and is not affiliated with or endorsed by Cambridge University Press &amp;
          Assessment.
        </p>

        <div className="card" style={{ marginTop: 32, textAlign: "center", background: "#eaf1ff", borderColor: "#c9dcfb" }}>
          <p style={{ margin: 0, color: "var(--navy)" }}>
            Looking for live classes too?{" "}
            <Link href="/a-level#apply" style={{ color: "var(--blue)", fontWeight: 700 }}>
              Register for A Level Computer Science tuition →
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
