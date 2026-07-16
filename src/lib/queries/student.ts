import { prisma } from "@/lib/prisma";

export function getStudentEnrollment(studentId: string) {
  return prisma.enrollment.findFirst({
    where: { studentId },
    orderBy: { createdAt: "desc" },
    include: {
      student: true,
      tutor: true,
      cohort: {
        include: {
          courseTemplate: { include: { dayTemplates: { orderBy: { dayNumber: "asc" } } } },
          courseDays: { orderBy: { dayNumber: "asc" } },
        },
      },
      dayAssignments: true,
      dailyReflections: true,
      tutorDayFeedback: { include: { author: true } },
      overallFeedback: true,
    },
  });
}

export type StudentEnrollment = NonNullable<Awaited<ReturnType<typeof getStudentEnrollment>>>;
