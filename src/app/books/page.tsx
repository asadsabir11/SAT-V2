import type { Metadata } from "next";
import Link from "next/link";
import { WhatsAppOrderLink } from "@/components/WhatsAppOrderLink";
import { TrackViewContent } from "@/components/TrackViewContent";

const BASE_URL = "https://academy.thedigitaltutor.net";
const TITLE = "Our Books — Exam Workbooks by The Digital Tutor";
const DESCRIPTION = "Interactive exam workbooks written by The Digital Tutor's own teachers — O Level and A Level Computer Science, with video lessons and WhatsApp study support. Order directly or via PaperCraft Publishers.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${BASE_URL}/books` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${BASE_URL}/books`,
    type: "website",
  },
};

const BOOKS = [
  {
    title: "O Level Computer Science Workbook",
    examCode: "Cambridge O Level 2210",
    cover: "/o-level-cs-workbook-cover.jpeg",
    blurb: "All 10 chapters of the O Level Computer Science 2210 syllabus, Paper 1 and Paper 2, with worked examples and QR-linked video lessons.",
    href: "/o-level/computer-science-book",
  },
  {
    title: "AS & A Level Computer Science Workbook — Volume 1",
    examCode: "Cambridge AS & A Level 9618",
    cover: "/a-level-cs-vol1-workbook-cover.png",
    blurb: "Fundamentals, Algorithms, Programming, and Data Representation — the first half of the 9618 syllabus.",
    href: "/a-level/computer-science-book-vol-1",
  },
  {
    title: "AS & A Level Computer Science Workbook — Volume 2",
    examCode: "Cambridge AS & A Level 9618",
    cover: "/a-level-cs-vol2-workbook-cover.png",
    blurb: "Computer Systems, Networks, Databases, and Advanced Topics — the second half of the 9618 syllabus.",
    href: "/a-level/computer-science-book-vol-2",
  },
] as const;

export default function BooksPage() {
  return (
    <section className="section">
      <TrackViewContent contentName="Books Overview" contentCategory="books" />
      <div className="container" style={{ maxWidth: 1000 }}>
        <div className="eyebrow">Study resources</div>
        <h1 className="title" style={{ marginTop: 8 }}>Our Books</h1>
        <p className="lead">
          Interactive exam workbooks written by our own teachers — book, QR-linked video lessons, and WhatsApp
          study support, all in one. Also available via PaperCraft Publishers nationwide.
        </p>

        <div className="grid grid-3" style={{ marginTop: 32, gap: 24 }}>
          {BOOKS.map((b) => (
            <article className="card" key={b.href} style={{ display: "flex", flexDirection: "column" }}>
              <Link href={b.href}>
                <img
                  src={b.cover}
                  alt={`Cover of ${b.title}`}
                  style={{ width: "100%", borderRadius: 8, boxShadow: "0 8px 24px rgba(7,27,51,.12)", display: "block", marginBottom: 16 }}
                />
              </Link>
              <div className="eyebrow" style={{ fontSize: ".72rem" }}>{b.examCode}</div>
              <h3 style={{ marginTop: 6 }}>
                <Link href={b.href} style={{ color: "var(--navy)" }}>{b.title}</Link>
              </h3>
              <p style={{ flex: 1 }}>{b.blurb}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", margin: "12px 0" }}>
                <span style={{ color: "var(--muted)" }}>Paperback</span>
                <strong style={{ color: "var(--navy)" }}>PKR 3,000</strong>
              </div>
              <WhatsAppOrderLink title={b.title} price={3000} className="btn btn-primary" >
                Order on WhatsApp →
              </WhatsAppOrderLink>
              <Link href={b.href} style={{ marginTop: 10, textAlign: "center", fontSize: ".85rem", color: "var(--blue)", fontWeight: 700 }}>
                View details →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
