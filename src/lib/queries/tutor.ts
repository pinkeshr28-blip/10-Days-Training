import { prisma } from "@/lib/prisma";

export function getTutorEnrollments(tutorId: string) {
  return prisma.enrollment.findMany({
    where: { tutorId },
    orderBy: { createdAt: "desc" },
    include: {
      student: true,
      cohort: true,
      dailyReflections: true,
      tutorDayFeedback: true,
      overallFeedback: true,
    },
  });
}

export type TutorEnrollment = Awaited<ReturnType<typeof getTutorEnrollments>>[number];
