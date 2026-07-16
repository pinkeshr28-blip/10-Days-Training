import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const DAY_TEMPLATES = [
  {
    dayNumber: 1,
    category: "Induction & Career Guidance",
    title: "Induction & Career Guidance",
    summary: "Settling into the practice and understanding the profession.",
    morningFocus:
      "Lecture: premises induction, the role of a dental nurse, career pathways.",
    afternoonFocus: "Guided tour of the practice — rooms, equipment, and facilities.",
    skillsTaught: [
      "Premises induction",
      "Role of a Dental Nurse — responsibilities in assisting dentists and patient care",
      "Importance and impact of a Dental Nurse's presence in surgery",
      "Pioneering the role of a Clinical Dental Nurse",
      "Career pathways and opportunities in dental nursing",
    ],
  },
  {
    dayNumber: 2,
    category: "Understanding Dental Treatments & Surgery Setup",
    title: "Understanding Dental Treatments & Surgery Setup",
    summary: "Learning treatment types and how to set up a surgery.",
    morningFocus:
      "Lecture: overview of dental treatments, opening/closing the surgery, tray setups, materials.",
    afternoonFocus:
      "Hands-on practice: opening & closing the surgery, setting up trays for different treatments.",
    skillsTaught: [
      "Overview of dental treatments and their importance",
      "Types of dental treatments (fillings, extractions, root canals)",
      "How to open and close the surgery — step-by-step",
      "Tray setup for each dental treatment",
      "Introduction to dental materials",
    ],
  },
  {
    dayNumber: 3,
    category: "Front Desk Training & Chairside Observation",
    title: "Front Desk Training & Chairside Observation",
    summary: "First point of contact training, then surgery observation.",
    morningFocus:
      "Reception training — greeting patients, handling queries and appointments, managing difficult patients.",
    afternoonFocus:
      "Surgery observation — demonstration of nursing technique; trainees observe assisting during treatments.",
    skillsTaught: [
      "Greeting patients professionally",
      "Handling patient queries and appointments",
      "Managing difficult patients",
      "Observing chairside assisting technique",
    ],
  },
  {
    dayNumber: 4,
    category: "Shadowing & Hands-on Assistance",
    title: "Shadowing – Surgery Setup in Practice",
    summary: "Paired with an experienced dental nurse to put surgery setup into practice.",
    morningFocus:
      "Assigned to an experienced dental nurse; surgery setup and turnaround between patients.",
    afternoonFocus: "Preparing the clinic before the dentist arrives; observing best-practice technique.",
    skillsTaught: [
      "Assigned to an experienced dental nurse for the day",
      "Surgery setup and turnaround between patients",
      "Preparing the clinic before the dentist arrives",
      "Observing best-practice technique",
    ],
  },
  {
    dayNumber: 5,
    category: "Shadowing & Hands-on Assistance",
    title: "Shadowing – Assisting Real Procedures",
    summary: "Hands-on assistance during real dental procedures under supervision.",
    morningFocus: "Assisting in real dental procedures alongside an experienced nurse.",
    afternoonFocus: "Passing instruments and materials during treatment; patient interaction and chairside manner.",
    skillsTaught: [
      "Assisting in real dental procedures",
      "Passing instruments and materials during treatment",
      "Patient interaction and chairside manner",
      "Observing and learning best practices",
    ],
  },
  {
    dayNumber: 6,
    category: "Shadowing & Hands-on Assistance",
    title: "Shadowing – Patient Interaction & Consolidation",
    summary: "Consolidating the week's shadowing with full-procedure assistance.",
    morningFocus: "Helping with surgery setup across multiple treatment types.",
    afternoonFocus: "Full-procedure assistance start to finish; patient interaction from check-in to check-out.",
    skillsTaught: [
      "Helping with surgery setup across multiple treatment types",
      "Patient interaction from check-in to check-out",
      "Full-procedure assistance start to finish",
      "Building consistency and speed",
    ],
  },
  {
    dayNumber: 7,
    category: "Decontamination & Waste Management",
    title: "Decontamination & Waste Management",
    summary: "Decontamination, waste management, and an introduction to charting.",
    morningFocus:
      "Lecture: step-by-step decontamination process, waste management, introduction to dental charting.",
    afternoonFocus:
      "Hands-on decontamination procedures, sterilisation and hygiene maintenance, charting exercises.",
    skillsTaught: [
      "Step-by-step decontamination process",
      "Waste management — proper disposal of medical waste",
      "Introduction to dental charting — patient records and notes",
      "Sterilisation and hygiene maintenance",
    ],
  },
  {
    dayNumber: 8,
    category: "Independent Nursing with Supervision",
    title: "Independent Nursing I – Building Confidence",
    summary: "Nursing independently on routine procedures while a senior nurse supervises.",
    morningFocus: "Independent chairside assisting on routine procedures.",
    afternoonFocus: "Managing a single surgery under supervision; building confidence assisting unprompted.",
    skillsTaught: [
      "Independent chairside assisting on routine procedures",
      "Managing a single surgery under supervision",
      "Building confidence assisting the dentist unprompted",
    ],
  },
  {
    dayNumber: 9,
    category: "Independent Nursing with Supervision",
    title: "Independent Nursing II – Full Day List",
    summary: "Taking on a fuller day list independently, with supervision stepping back further.",
    morningFocus: "Independent nursing across a full day list.",
    afternoonFocus: "Managing lab work and stock alongside patient care; increasing responsibility.",
    skillsTaught: [
      "Independent nursing across a full day list",
      "Managing lab work and stock alongside patient care",
      "Increasing responsibility with reduced supervision",
    ],
  },
  {
    dayNumber: 10,
    category: "Assessment & Feedback",
    title: "Assessment & Feedback",
    summary: "Final practical assessment and one-on-one reflection with the tutor.",
    morningFocus: "Practical assessment — final hands-on evaluation of knowledge and skills.",
    afternoonFocus:
      "One-on-one session with the tutor: reflection on what was learned, how it will help, and career guidance for next steps.",
    skillsTaught: [
      "Final hands-on practical evaluation",
      "Reflecting on the training as a whole",
      "Career guidance for next steps",
    ],
  },
];

const CHECKLIST_SECTIONS = [
  {
    title: "Section A — Surgery Duties",
    order: 1,
    rows: [
      "Surgery setup (before patient)",
      "Closing down surgery (end of day)",
      "Flushing dental lines & suction cleaning",
      "Stock management in surgery",
      "Managing lab work & day list",
    ],
  },
  {
    title: "Section B — Instruments & Materials (by treatment)",
    order: 2,
    rows: [
      "Examination",
      "Dental Charting",
      "Restorations (Amalgam Fillings)",
      "Restorations (Composite Fillings)",
      "Dentures",
      "Endodontics (RCT)",
      "Crown & Bridge",
      "Extractions",
      "Hygienist",
      "Orthodontics",
      "Periodontal Treatments",
      "Implants",
      "GIC Filling",
      { label: "Other", allowsCustomLabel: true },
    ],
  },
  {
    title: "Section C — Clinical Knowledge",
    order: 3,
    rows: [
      "Dental charting",
      "Basic Periodontal Examination (BPE)",
      "X-ray developing / processing",
    ],
  },
  {
    title: "Section D — Administrative & Software Skills",
    order: 4,
    rows: [
      "SOE/Exact",
      "Dentally",
      "Pearl",
      "R4",
      { label: "Other", allowsCustomLabel: true },
      "Forms & compliance paperwork",
    ],
  },
];

async function main() {
  const courseTemplate = await prisma.courseTemplate.upsert({
    where: { id: "seed-course-template" },
    update: {},
    create: {
      id: "seed-course-template",
      name: "10-Day Intensive Dental Nurse Training Program",
      description:
        "A 10-day intensive, hands-on introduction to dental nursing: induction, surgery setup, shadowing, decontamination, independent supervised nursing, and a final assessment.",
      feeGBP: 799,
      dayTemplates: {
        create: DAY_TEMPLATES,
      },
    },
  });

  const checklistTemplate = await prisma.skillsChecklistTemplate.upsert({
    where: { id: "seed-checklist-template" },
    update: {},
    create: {
      id: "seed-checklist-template",
      name: "Dental Nurse Skills Checklist",
      isActive: true,
      sections: {
        create: CHECKLIST_SECTIONS.map((section) => ({
          title: section.title,
          order: section.order,
          rows: {
            create: section.rows.map((row, i) =>
              typeof row === "string"
                ? { label: row, order: i + 1 }
                : { label: row.label, allowsCustomLabel: row.allowsCustomLabel, order: i + 1 }
            ),
          },
        })),
      },
    },
  });

  // --- Demo people & cohort, for local preview only ---
  const admin = await prisma.user.upsert({
    where: { email: "admin@sageacademy.uk" },
    update: {},
    create: { name: "Priya Admin", email: "admin@sageacademy.uk", role: "ADMIN" },
  });

  const tutor = await prisma.user.upsert({
    where: { email: "sukhdeep@sageacademy.uk" },
    update: {},
    create: { name: "Sukhdeep", email: "sukhdeep@sageacademy.uk", role: "TUTOR" },
  });

  const student = await prisma.user.upsert({
    where: { email: "amelia.student@example.com" },
    update: {},
    create: { name: "Amelia Clarke", email: "amelia.student@example.com", role: "STUDENT" },
  });

  const cohort = await prisma.cohort.upsert({
    where: { id: "seed-cohort-1" },
    update: {},
    create: {
      id: "seed-cohort-1",
      name: "Cohort — July 2026",
      courseTemplateId: courseTemplate.id,
      startDate: new Date("2026-07-13"),
      courseDays: {
        create: Array.from({ length: 10 }, (_, i) => {
          const date = new Date("2026-07-13");
          date.setDate(date.getDate() + i);
          return { dayNumber: i + 1, date };
        }),
      },
    },
  });

  const enrollment = await prisma.enrollment.upsert({
    where: { studentId_cohortId: { studentId: student.id, cohortId: cohort.id } },
    update: {},
    create: {
      studentId: student.id,
      cohortId: cohort.id,
      tutorId: tutor.id,
      status: "IN_PROGRESS",
      dayAssignments: {
        create: [
          { dayNumber: 1, surgeryNumber: "Surgery 2", pairedWithName: "Dr. Osei" },
          { dayNumber: 2, surgeryNumber: "Surgery 2", pairedWithName: "Dr. Osei" },
          { dayNumber: 3, surgeryNumber: "Surgery 1", pairedWithName: "Nurse Halima" },
          { dayNumber: 4, surgeryNumber: "Surgery 3", pairedWithName: "Nurse Halima" },
        ],
      },
      dailyReflections: {
        create: [
          {
            dayNumber: 1,
            learned:
              "I learned how the practice is laid out and what each room is used for, and got a much clearer picture of everything a dental nurse actually does day to day.",
            wantToImprove:
              "I'd like to get more confident remembering everyone's names and roles in the practice.",
          },
        ],
      },
      tutorDayFeedback: {
        create: [
          {
            dayNumber: 1,
            comment:
              "Great first day, Amelia — you asked thoughtful questions on the tour and were engaged all morning. Keep that curiosity going into Day 2.",
            authorId: tutor.id,
          },
        ],
      },
    },
  });

  console.log({ courseTemplate: courseTemplate.name, checklistTemplate: checklistTemplate.name, cohort: cohort.name, enrollment: enrollment.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
