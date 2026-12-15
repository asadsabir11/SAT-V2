// Pure data, no server-only imports (no `sql`, no `next/server`) — safe to
// import from client components (e.g. the teacher access checkboxes on
// /admin/teachers) as well as from teacherAccess.ts's server-side checks.

export type TeacherProgram = "sat" | "o-level" | "punjab-9th" | "punjab-10th" | "amna-shamima" | "a-level";

export interface SubjectEntry { slug: string; label: string; }

// Single source of truth for "which subjects exist under which program",
// used to render the access checkboxes on /admin/teachers and to validate
// grants server-side. Mirrors the category lists already scattered across
// lectures.ts / punjab9thSessions.ts, but a program having no subjects here
// (SAT, Amna Shamima) means access to it is all-or-nothing.
export const PROGRAM_CATALOG: { program: TeacherProgram; label: string; subjects: SubjectEntry[] }[] = [
  { program: "sat", label: "SAT", subjects: [] },
  {
    program: "o-level",
    label: "O Level",
    subjects: [
      { slug: "mathematics", label: "Mathematics" },
      { slug: "computer-science", label: "Computer Science" },
      { slug: "english-language", label: "English Language" },
      { slug: "islamiyat", label: "Islamiyat" },
      { slug: "pakistan-studies", label: "Pakistan Studies" },
      { slug: "physics", label: "Physics" },
    ],
  },
  {
    program: "punjab-9th",
    label: "9th Grade",
    subjects: [
      { slug: "english", label: "English" },
      { slug: "urdu", label: "Urdu" },
      { slug: "maths", label: "Maths" },
      { slug: "physics", label: "Physics" },
      { slug: "chemistry", label: "Chemistry" },
      { slug: "biology", label: "Biology" },
      { slug: "computer-science", label: "Computer Science" },
      { slug: "islamiat", label: "Islamiat" },
      { slug: "tarjuma-tul-quran-or-ethics", label: "Tarjuma-tul-Quran or Ethics" },
    ],
  },
  {
    program: "punjab-10th",
    label: "10th Grade",
    subjects: [
      { slug: "english", label: "English" },
      { slug: "urdu", label: "Urdu" },
      { slug: "maths", label: "Maths" },
      { slug: "physics", label: "Physics" },
      { slug: "chemistry", label: "Chemistry" },
      { slug: "biology", label: "Biology" },
      { slug: "computer-science", label: "Computer Science" },
      { slug: "islamiat", label: "Islamiat" },
      { slug: "tarjuma-tul-quran-or-ethics", label: "Tarjuma-tul-Quran or Ethics" },
    ],
  },
  { program: "amna-shamima", label: "Amna Shamima AI Course", subjects: [] },
  {
    program: "a-level",
    label: "A Level",
    subjects: [
      { slug: "computer-science-vol1", label: "Computer Science (CS 9618 Vol 1)" },
      { slug: "computer-science-vol2", label: "Computer Science (CS 9618 Vol 2)" },
    ],
  },
];

export interface AccessGrant { program: TeacherProgram; subject: string | null; }
