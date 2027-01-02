import type {
  Cohort,
  Instructor,
  OfficeHoursInfo,
  PricingSchedule,
  Subject,
  Track,
} from "./types";

/**
 * The Digital Tutor Academy — configuration data.
 *
 * Edit THIS file to add subjects, change prices, open cohorts, or adjust
 * schedules. Components read from here; nothing below is hard-coded in the UI.
 */

export const INSTRUCTORS: Instructor[] = [
  {
    id: "ibrahim",
    name: "Ibrahim Malick",
    title: "Founder, The Digital Tutor — Educator & Technology Leader",
    photoUrl: "/ibrahim.jpeg",
    bio: "Ibrahim Malick is an experienced educator, technology executive and founder of The Digital Tutor. He brings more than 25 years of technology and leadership experience to the classroom, including expertise in mathematics, computer science, artificial intelligence, cloud computing, networking and cybersecurity.",
    teaches: [
      "Computer Science",
      "English Language",
    ],
    highlights: [
      "Former Executive Director at Iqra University",
      "25+ years of technology and leadership experience",
      "Experienced online educator and course creator",
      "Founder of The Digital Tutor",
      "Teaching English Language and Computer Science",
    ],
  },
  {
    id: "waqas",
    name: "Waqas Ahmed Baig",
    title: "Mathematics Faculty",
    bio: "Waqas Ahmed Baig teaches Mathematics, supporting structured problem-solving and exam preparation.",
    teaches: ["Mathematics"],
    highlights: ["O Level Mathematics", "SAT Mathematics"],
  },
  {
    id: "shams",
    name: "Dr. Shams Hamid",
    title: "University Professor · Science Faculty",
    photoUrl: "/images/faculty/dr-shams-hamid.jpg",
    bio: "Dr. Shams Hamid teaches Physics, Chemistry and Biology at The Digital Tutor Academy.",
    teaches: ["Physics", "Chemistry", "Biology"],
    highlights: ["University professor", "Science faculty"],
  },
  {
    id: "shaista",
    name: "Dr. Shaista Perween",
    title: "Urdu Faculty · PhD in Urdu",
    photoUrl: "/images/faculty/dr-shaista-perween.jpg",
    bio: "Dr. Shaista Perween brings her doctoral expertise in Urdu to the Academy’s Urdu teaching program.",
    teaches: ["Urdu"],
    highlights: ["PhD in Urdu"],
  },
];

/**
 * Initial five O Level subjects. `indicativeTopics` are broad, editable topic
 * areas — NOT a reproduction of the official Cambridge syllabus. Update
 * `syllabusRef` / `syllabusCode` as configuration when confirmed.
 */
export const SUBJECTS: Subject[] = [
  {
    slug: "mathematics",
    name: "Mathematics",
    program: "o-level",
    syllabusRef: "Cambridge O Level Mathematics",
    syllabusCode: "4024",
    seoTitle: "Online O Level Maths Tuition in Pakistan | Cambridge 4024",
    seoH1: "Cambridge O Level Mathematics Tuition Online in Pakistan",
    short: "Concept-first maths with weekly problem-solving workshops.",
    description:
      "Build genuine understanding of O Level Mathematics through concept classes and past-paper problem-solving, with help available between lessons.",
    forWho: [
      "Students preparing for Cambridge O Level / IGCSE Mathematics",
      "Students who want structure and weekly accountability",
      "Students who get stuck on homework and need support between classes",
    ],
    indicativeTopics: [
      "Number",
      "Algebra",
      "Geometry",
      "Trigonometry",
      "Mensuration",
      "Probability & Statistics",
    ],
    learningOutcomes: [
      "Confidence with core methods and exam techniques",
      "Structured approach to problem-solving",
      "Familiarity with past-paper question styles",
    ],
    classModel: [
      { title: "Live class", durationMins: 60, type: "concept", cadence: "Monday, Wednesday, Friday" },
    ],
    assessmentApproach:
      "Regular topical quizzes and monthly assessments to estimate current working level and highlight areas for improvement.",
    instructorId: "waqas",
    faqs: [
      {
        q: "How much does O Level Maths tuition cost in Pakistan?",
        a: "Founding cohort pricing starts at PKR 10,000/month for one subject, with a lower per-subject rate if you add more subjects — see current pricing in the Enroll section below.",
      },
      {
        q: "Is this Cambridge O Level Mathematics (4024) or IGCSE Maths?",
        a: "This course is built for Cambridge O Level Mathematics (syllabus 4024). If your school follows IGCSE Mathematics instead, message us on WhatsApp first to confirm fit.",
      },
      {
        q: "Do you cover past papers for O Level Maths?",
        a: "Yes — every week pairs a concept class with a problem-solving/past-paper workshop, so past-paper technique is built in from the start rather than left until closer to the exam.",
      },
      {
        q: "What if my child gets stuck on Maths homework between classes?",
        a: "Open office hours run between lessons specifically for this — students can bring a stuck question and get help without waiting for the next scheduled class.",
      },
      {
        q: "Is O Level Maths tuition online or in-person?",
        a: "Fully online and live (not pre-recorded) — students in Pakistan and abroad join the same weekly concept class and workshop, plus asynchronous support between classes.",
      },
    ],
  },
  {
    slug: "computer-science",
    name: "Computer Science",
    program: "o-level",
    syllabusRef: "Cambridge O Level Computer Science",
    syllabusCode: "2210",
    seoTitle: "O Level Computer Science Tuition (2210) | The Digital Tutor",
    seoH1: "Cambridge O Level Computer Science Tuition (2210)",
    seoDescription: "Live online Cambridge O Level Computer Science 2210 tuition, Tuesday, Thursday and Saturday, with exam practice and teacher support. See fees and schedule.",
    short: "Exam content connected to real-world technology.",
    description:
      "Prepare for Cambridge O Level Computer Science 2210 with live online classes, Tuesday, Thursday and Saturday, exam practice and support between sessions. Learn with Ibrahim Malick, educator and author of the O Level Computer Science Interactive Exam Workbook.",
    forWho: [
      "Students preparing for Cambridge O Level / IGCSE Computer Science",
      "Students who want theory explained with real-world context",
      "Students aiming for computing, engineering, or tech pathways",
    ],
    indicativeTopics: [
      "Data representation",
      "Computer systems & architecture",
      "Networking basics",
      "Algorithms & programming concepts",
      "Databases",
      "Security fundamentals",
    ],
    learningOutcomes: [
      "Solid grasp of core theory and terminology",
      "Confidence with algorithmic and programming questions",
      "Real-world context that makes concepts stick",
    ],
    classModel: [
      { title: "Live class", durationMins: 90, type: "concept", cadence: "Tuesday, Thursday, Saturday" },
    ],
    assessmentApproach:
      "Topical quizzes plus monthly assessments focused on exam-style questions.",
    instructorId: "ibrahim",
    faqs: [
      {
        q: "Who teaches O Level Computer Science?",
        a: "Ibrahim Malick, a technology executive with 25+ years of industry experience in software, cloud, networking and cybersecurity — concepts are taught with real-world context, not just exam theory.",
      },
      {
        q: "Is this Cambridge O Level Computer Science (2210)?",
        a: "Yes — the course is built around the Cambridge O Level Computer Science syllabus (2210), covering data representation, computer systems, networking, algorithms/programming concepts, databases and security fundamentals.",
      },
      {
        q: "Do I need prior programming experience?",
        a: "No — the course starts from core theory and terminology and builds up, with programming/algorithm concepts introduced and practiced through exam-style questions.",
      },
      {
        q: "How much does O Level Computer Science tuition cost in Pakistan?",
        a: "Founding cohort pricing starts at PKR 10,000/month for one subject, with a lower per-subject rate if you add more subjects — see current pricing in the Enroll section below.",
      },
    ],
  },
  {
    slug: "english-language",
    name: "English Language",
    program: "o-level",
    syllabusRef: "Cambridge O Level English Language",
    syllabusCode: "1123",
    seoTitle: "Online O Level English Tuition in Pakistan | Cambridge 1123",
    seoH1: "Cambridge O Level English Language Tuition Online in Pakistan",
    short: "Reading, writing, and exam technique with weekly writing workshops.",
    description:
      "Develop clear writing and confident comprehension for O Level English Language, with weekly writing practice and feedback.",
    forWho: [
      "Students preparing for Cambridge O Level / IGCSE English Language",
      "Students who want structured writing practice and feedback",
      "Students building skills for university applications later",
    ],
    indicativeTopics: [
      "Directed writing",
      "Composition",
      "Comprehension",
      "Summary skills",
      "Reading for meaning",
    ],
    learningOutcomes: [
      "Stronger, clearer writing under exam conditions",
      "Reliable comprehension and summary technique",
      "Exam-timing and structure strategies",
    ],
    classModel: [
      { title: "Live class", durationMins: 60, type: "concept", cadence: "Monday, Wednesday, Saturday" },
    ],
    assessmentApproach:
      "Regular writing tasks with feedback and monthly assessments.",
    instructorId: "ibrahim",
    faqs: [
      {
        q: "Is this Cambridge O Level English Language (1123)?",
        a: "Yes — the course is built around the Cambridge O Level English Language syllabus (1123), covering directed writing, composition, comprehension and summary skills.",
      },
      {
        q: "How does the writing feedback work?",
        a: "Weekly writing tasks get individual feedback, alongside a dedicated writing/exam workshop each week — the goal is consistent, structured practice rather than one big essay close to the exam.",
      },
      {
        q: "Does this help with university application writing later, not just the O Level exam?",
        a: "The comprehension, summary and structured-writing skills built here carry over — it's a common reason students continue past the O Level exam itself.",
      },
      {
        q: "How much does O Level English tuition cost in Pakistan?",
        a: "Founding cohort pricing starts at PKR 10,000/month for one subject, with a lower per-subject rate if you add more subjects — see current pricing in the Enroll section below.",
      },
    ],
  },
  {
    slug: "islamiyat",
    name: "Islamiyat",
    program: "o-level",
    syllabusRef: "Cambridge O Level Islamiyat",
    short: "Structured lessons with revision and past-paper practice.",
    description:
      "O Level Islamiyat taught with clear structure, regular revision, and past-paper practice to build exam confidence.",
    forWho: [
      "Students preparing for Cambridge O Level Islamiyat",
      "Students who want structured revision and clear explanations",
    ],
    indicativeTopics: [
      "Core themes and sources",
      "Key events and their significance",
      "Exam answer structure and technique",
    ],
    learningOutcomes: [
      "Clear understanding of core themes",
      "Confident, well-structured exam answers",
    ],
    classModel: [
      { title: "Live lesson", durationMins: 90, type: "concept", cadence: "Weekly" },
      { title: "Revision / past-paper session", durationMins: 60, type: "revision", cadence: "As needed" },
    ],
    assessmentApproach:
      "Regular review questions and monthly assessments to track progress.",
    instructorId: "pending",
    faqs: [
      {
        q: "Is this Cambridge O Level Islamiyat?",
        a: "Yes — the course is built around the Cambridge O Level Islamiyat syllabus, covering core themes and sources, key events and their significance, and exam answer structure and technique.",
      },
      {
        q: "How much does O Level Islamiyat tuition cost in Pakistan?",
        a: "Founding cohort pricing starts at PKR 10,000/month for one subject, with a lower per-subject rate if you add more subjects — see current pricing in the Enroll section below.",
      },
      {
        q: "Is O Level Islamiyat taught live or recorded?",
        a: "Fully online and live (not pre-recorded), with revision and past-paper sessions added as needed to reinforce whichever topics need more practice.",
      },
      {
        q: "What if my child needs extra help between lessons?",
        a: "Open office hours run between lessons — students can bring questions or ask for help structuring an exam answer without waiting for the next scheduled class.",
      },
    ],
  },
  {
    slug: "pakistan-studies",
    name: "Pakistan Studies",
    program: "o-level",
    syllabusRef: "Cambridge O Level Pakistan Studies",
    short: "History and geography with structured revision and practice.",
    description:
      "O Level Pakistan Studies taught with structured lessons, regular revision, and past-paper practice.",
    forWho: [
      "Students preparing for Cambridge O Level Pakistan Studies",
      "Students who want clear structure and exam technique",
    ],
    indicativeTopics: [
      "History of Pakistan themes",
      "Geography of Pakistan themes",
      "Source-based and structured question technique",
    ],
    learningOutcomes: [
      "Confident recall of key themes",
      "Strong exam answer technique",
    ],
    classModel: [
      { title: "Live lesson", durationMins: 90, type: "concept", cadence: "Weekly" },
      { title: "Revision / past-paper session", durationMins: 60, type: "revision", cadence: "As needed" },
    ],
    assessmentApproach:
      "Regular review questions and monthly assessments, with extra focus on whichever component — History or Geography — needs the most practice.",
    instructorId: "pending",
    faqs: [
      {
        q: "Is this Cambridge O Level Pakistan Studies?",
        a: "Yes — the course is built around the Cambridge O Level Pakistan Studies syllabus, covering History of Pakistan themes, Geography of Pakistan themes, and source-based and structured question technique.",
      },
      {
        q: "Does this cover both the History and Geography components?",
        a: "Yes — lessons move between both components, with revision and past-paper sessions used to consolidate whichever theme needs more practice.",
      },
      {
        q: "How much does O Level Pakistan Studies tuition cost in Pakistan?",
        a: "Founding cohort pricing starts at PKR 10,000/month for one subject, with a lower per-subject rate if you add more subjects — see current pricing in the Enroll section below.",
      },
      {
        q: "What if my child needs extra help between lessons?",
        a: "Open office hours run between lessons — students can bring questions or ask for help with source-based or structured-answer technique without waiting for the next scheduled class.",
      },
    ],
  },
  {
    slug: "physics",
    name: "Physics",
    program: "o-level",
    syllabusRef: "Cambridge O Level Physics",
    short: "Concept-first physics with worked examples and past-paper practice.",
    description:
      "O Level Physics taught with clear concept explanations, worked examples, and past-paper practice to build exam confidence.",
    forWho: [
      "Students preparing for Cambridge O Level / IGCSE Physics",
      "Students who want structure and weekly accountability",
      "Students who get stuck on homework and need support between classes",
    ],
    indicativeTopics: [
      "General physics",
      "Thermal physics",
      "Waves",
      "Electricity and magnetism",
      "Atomic physics",
    ],
    learningOutcomes: [
      "Confidence with core concepts and exam technique",
      "Structured approach to numerical and theory questions",
      "Familiarity with past-paper question styles",
    ],
    classModel: [
      { title: "Concept class", durationMins: 90, type: "concept", cadence: "Weekly" },
      { title: "Problem-solving / past-paper workshop", durationMins: 60, type: "workshop", cadence: "Weekly" },
    ],
    assessmentApproach:
      "Regular topical quizzes and monthly assessments, with worked solutions reviewed for whichever problems students found difficult.",
    instructorId: "shams",
    faqs: [
      {
        q: "Is this Cambridge O Level Physics or IGCSE Physics?",
        a: "This course is built for Cambridge O Level Physics. If your school follows IGCSE Physics instead, message us on WhatsApp first to confirm fit.",
      },
      {
        q: "Do you cover past papers for O Level Physics?",
        a: "Yes — every week pairs a concept class with a problem-solving/past-paper workshop, so numerical and theory question technique is built in from the start rather than left until closer to the exam.",
      },
      {
        q: "How much does O Level Physics tuition cost in Pakistan?",
        a: "Founding cohort pricing starts at PKR 10,000/month for one subject, with a lower per-subject rate if you add more subjects — see current pricing in the Enroll section below.",
      },
      {
        q: "What if my child gets stuck on Physics homework between classes?",
        a: "Open office hours run between lessons specifically for this — students can bring a stuck question and get help without waiting for the next scheduled class.",
      },
    ],
  },
];

/**
 * Pricing schedules. Exactly one per program should be `active: true`.
 * Founding pricing is active now; standard pricing is defined but inactive.
 * The admin/developer controls the switch — pricing is NOT auto-changed.
 */
export const PRICING_SCHEDULES: PricingSchedule[] = [
  {
    id: "o-level-founding",
    label: "Founding cohort",
    currency: "PKR",
    active: true,
    note: "Lock in founder pricing while continuously enrolled.",
    tiers: [
      { subjects: 1, price: 10000 },
      { subjects: 2, price: 18000 },
      { subjects: 3, price: 24000 },
      { subjects: 4, price: 29000 },
      { subjects: 5, price: 34000 },
    ],
  },
  {
    id: "o-level-standard",
    label: "Standard",
    currency: "PKR",
    active: false,
    note: "Future standard pricing — not currently active.",
    tiers: [
      { subjects: 1, price: 12500 },
      { subjects: 2, price: 22000 },
      { subjects: 3, price: 30000 },
      { subjects: 4, price: 36000 },
      { subjects: 5, price: 42000 },
    ],
  },
];

export const TRACKS: Track[] = [
  {
    id: "core-academic",
    name: "Core Academic Track",
    description: "The essentials for a strong academic foundation.",
    subjectSlugs: ["mathematics", "english-language"],
  },
  {
    id: "tech-track",
    name: "Tech Track",
    description: "For students aiming at computing and engineering pathways.",
    subjectSlugs: ["mathematics", "computer-science"],
  },
  {
    id: "o-level-core-pakistan",
    name: "O Level Core Pakistan Track",
    description: "Compulsory-core subjects for students in Pakistan.",
    subjectSlugs: ["english-language", "islamiyat", "pakistan-studies"],
  },
  {
    id: "engineering-cs",
    name: "Engineering / CS Track",
    description: "Future track as science subjects launch.",
    subjectSlugs: ["mathematics", "computer-science"],
    future: true,
  },
];

export const COHORTS: Cohort[] = [
  {
    id: "olevel-math-mj2027",
    program: "o-level",
    subjectSlug: "mathematics",
    instructorId: "waqas",
    targetExam: "May/June 2027",
    scheduleLabel: "Monday, Wednesday, Friday at 6:00 PM PKT",
    status: "enrolling",
    capacity: 15,
    enrolled: 0,
  },
  {
    id: "olevel-cs-mj2027",
    program: "o-level",
    subjectSlug: "computer-science",
    instructorId: "ibrahim",
    targetExam: "May/June 2027",
    scheduleLabel: "Tuesday, Thursday, Saturday at 6:00 PM PKT",
    status: "enrolling",
    capacity: 20,
    enrolled: 0,
  },
  {
    id: "olevel-english-mj2027",
    program: "o-level",
    subjectSlug: "english-language",
    instructorId: "ibrahim",
    targetExam: "May/June 2027",
    scheduleLabel: "Monday, Wednesday, Saturday at 7:30 PM PKT",
    status: "enrolling",
    capacity: 15,
    enrolled: 0,
  },
  {
    id: "olevel-islamiyat-mj2027",
    program: "o-level",
    subjectSlug: "islamiyat",
    instructorId: "pending",
    targetExam: "May/June 2027",
    scheduleLabel: "Weekly live lesson + revision sessions",
    status: "enrolling",
    capacity: 20,
    enrolled: 0,
  },
  {
    id: "olevel-pakstudies-mj2027",
    program: "o-level",
    subjectSlug: "pakistan-studies",
    instructorId: "pending",
    targetExam: "May/June 2027",
    scheduleLabel: "Weekly live lesson + revision sessions",
    status: "enrolling",
    capacity: 20,
    enrolled: 0,
  },
  {
    id: "olevel-physics-mj2027",
    program: "o-level",
    subjectSlug: "physics",
    instructorId: "shams",
    targetExam: "May/June 2027",
    scheduleLabel: "Weekly concept class + weekly workshop",
    status: "enrolling",
    capacity: 20,
    enrolled: 0,
  },
];

export const OFFICE_HOURS: OfficeHoursInfo = {
  headline: "Open Office Hours",
  blurb:
    "Students should not have to wait until the next scheduled class when they are confused. Join live office hours to get unstuck.",
  canDo: [
    "Ask questions",
    "Review homework",
    "Get help with difficult concepts",
    "Work through past-paper questions",
    "Clarify mistakes",
    "Prepare for assessments",
  ],
  staffing:
    "Initially led by Ibrahim; the model supports teacher-led and TA-led rooms, multiple subject rooms, and breakout sessions as we grow.",
};

// ---- Helpers -------------------------------------------------------------

export function getActivePricing(): PricingSchedule {
  return (
    PRICING_SCHEDULES.find((s) => s.active) ?? PRICING_SCHEDULES[0]
  );
}

/** Cumulative price for N subjects, from the active tier table. Flat-rate extrapolation past the last tier. */
export function cumulativePriceForSubjectCount(count: number): number {
  const tiers = getActivePricing().tiers;
  if (count <= 0) return 0;
  const exact = tiers.find((t) => t.subjects === count);
  if (exact) return exact.price;
  const last = tiers[tiers.length - 1];
  if (count > last.subjects) {
    const perSubject = last.price / last.subjects;
    return Math.round(perSubject * count);
  }
  return last.price;
}

/** Marginal price to unlock the next subject, given how many the student already has unlocked. */
export function marginalPriceForNextSubject(alreadyUnlockedCount: number): number {
  return cumulativePriceForSubjectCount(alreadyUnlockedCount + 1) - cumulativePriceForSubjectCount(alreadyUnlockedCount);
}

export function getInstructor(id: string): Instructor | undefined {
  return INSTRUCTORS.find((i) => i.id === id);
}

export function getSubject(slug: string): Subject | undefined {
  return SUBJECTS.find((s) => s.slug === slug);
}

export function getOLevelSubjects(): Subject[] {
  return SUBJECTS.filter((s) => s.program === "o-level");
}

export function getCohortForSubject(slug: string): Cohort | undefined {
  return COHORTS.find((c) => c.subjectSlug === slug);
}

export function formatPrice(currency: string, price: number): string {
  return `${currency} ${price.toLocaleString("en-US")}`;
}
