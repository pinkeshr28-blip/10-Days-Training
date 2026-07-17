"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { sendEmail } from "@/lib/email/send";
import { dayFeedbackReadyEmail } from "@/lib/email/templates";

export async function submitReflection(formData: FormData) {
  const currentUser = await requireUser("STUDENT");

  const enrollmentId = String(formData.get("enrollmentId"));
  const dayNumber = Number(formData.get("dayNumber"));
  const learned = String(formData.get("learned") ?? "").trim();
  const wantToImprove = String(formData.get("wantToImprove") ?? "").trim();

  if (!learned || !wantToImprove) return;

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      tutor: true,
      cohort: { include: { courseTemplate: { include: { dayTemplates: true } } } },
    },
  });
  if (!enrollment || enrollment.studentId !== currentUser.id) {
    throw new Error("Not authorized");
  }

  await prisma.dailyReflection.upsert({
    where: { enrollmentId_dayNumber: { enrollmentId, dayNumber } },
    update: { learned, wantToImprove, submittedAt: new Date() },
    create: { enrollmentId, dayNumber, learned, wantToImprove },
  });

  const totalDays = enrollment.cohort.courseTemplate.dayTemplates.length;
  const submittedCount = await prisma.dailyReflection.count({ where: { enrollmentId } });
  const nextStatus =
    submittedCount >= totalDays ? "COMPLETED" : enrollment.status === "ENROLLED" ? "IN_PROGRESS" : null;
  if (nextStatus && nextStatus !== enrollment.status) {
    await prisma.enrollment.update({ where: { id: enrollmentId }, data: { status: nextStatus } });
  }

  if (enrollment.tutor) {
    await sendEmail({
      to: enrollment.tutor.email,
      subject: `${currentUser.name} submitted Day ${dayNumber}`,
      html: dayFeedbackReadyEmail({ studentName: currentUser.name, dayNumber }),
    });
  }

  revalidatePath("/student");
  revalidatePath("/student/course");
  revalidatePath(`/tutor/students/${enrollmentId}`);
  revalidatePath("/tutor");
}
