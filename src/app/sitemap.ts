import { MetadataRoute } from "next";
import { getOLevelSubjects } from "@/lib/academy/data";
import { GUIDES } from "@/lib/guides/data";
import { WORKBOOK_PAGES } from "@/lib/guides/workbooks";

const BASE = "https://academy.thedigitaltutor.net";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicRoutes = [
    { url: BASE, priority: 1.0 },
    { url: `${BASE}/o-level`, priority: 0.9 },
    { url: `${BASE}/o-level/diagnostic`, priority: 0.85 },
    { url: `${BASE}/founder-cohort`, priority: 0.9 },
    { url: `${BASE}/punjab-board-9th-class`, priority: 0.85 },
    { url: `${BASE}/punjab-board-10th-class`, priority: 0.85 },
    { url: `${BASE}/academy`, priority: 0.8 },
    // Account pages have no search value. /register keeps real descriptive
    // content so it stays crawlable, just at a low priority; /login is
    // excluded entirely (it also carries noindex — see src/app/login/page.tsx).
    { url: `${BASE}/register`, priority: 0.3 },
    { url: `${BASE}/join`, priority: 0.5 },
    { url: `${BASE}/parent-webinar`, priority: 0.8 },
    { url: `${BASE}/scholarship`, priority: 0.7 },
    { url: `${BASE}/faculty`, priority: 0.8 },
    { url: `${BASE}/sample-report`, priority: 0.6 },
    { url: `${BASE}/contact`, priority: 0.6 },
    { url: `${BASE}/careers`, priority: 0.5 },
    { url: `${BASE}/materials`, priority: 0.6 },
    { url: `${BASE}/guides`, priority: 0.7 },
    { url: `${BASE}/privacy`, priority: 0.4 },
    { url: `${BASE}/terms`, priority: 0.4 },
    // Cambridge O Level subject pages — the commercial money pages Google
    // has the most specific query intent to match against.
    ...getOLevelSubjects().map((s) => ({
      url: `${BASE}/o-level/${s.slug}`,
      priority: s.slug === "mathematics" || s.slug === "english-language" || s.slug === "computer-science" ? 0.85 : 0.5,
    })),
    // Paid workbook landing pages — the Facebook/Instagram ad campaign's
    // book landing surface, plus the overview page listing all three.
    { url: `${BASE}/books`, priority: 0.7 },
    { url: `${BASE}/o-level/computer-science-book`, priority: 0.8 },
    { url: `${BASE}/a-level/computer-science-book-vol-1`, priority: 0.8 },
    { url: `${BASE}/a-level/computer-science-book-vol-2`, priority: 0.8 },
    // Parent guides — informational pages targeting near-purchase parent
    // queries, feeding the commercial O Level pages (SEO Phase 2 §23).
    ...GUIDES.map((g) => ({ url: `${BASE}/guides/${g.slug}`, priority: 0.7 })),
    // Free-workbook landing pages. Google ranks the HTML page; the student
    // still gets the PDF from it (SEO Phase 2 §22).
    ...WORKBOOK_PAGES.map((w) => ({ url: `${BASE}/resources/${w.slug}`, priority: 0.7 })),
  ];
  // lastModified intentionally omitted: stamping every URL with the build
  // time it happened to render at (the same instant, for all of them) gives
  // crawlers a false "all pages changed just now" signal rather than no
  // signal at all.
  return publicRoutes.map(r => ({
    url: r.url,
    changeFrequency: "weekly" as const,
    priority: r.priority,
  }));
}
