"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { sendEmail } from "@/lib/email/send";
import { overallFeedbackReleasedEmail } from "@/lib/email/templates";

export async function toggleFeedbackRelease(formData: FormData) {
  await requireUser("ADMIN");
  const enrollmentId = String(formData.get("enrollmentId"));

  const feedback = await prisma.overallFeedback.findUnique({
    where: { enrollmentId },
    include: { enrollment: { include: { student: true } } },
  });
  if (!feedback) throw new Error("No overall feedback for this enrollment");

  const releasing = !feedback.releasedToStudent;

  await prisma.overallFeedback.update({
    where: { enrollmentId },
    data: {
      releasedToStudent: releasing,
      releasedAt: releasing ? new Date() : null,
    },
  });

  if (releasing) {
    await sendEmail({
      to: feedback.enrollment.student.email,
      subject: "Your overall feedback is ready",
      html: overallFeedbackReleasedEmail({ studentName: feedback.enrollment.student.name }),
    });
  }

  revalidatePath("/admin/feedback");
  revalidatePath("/student");
  revalidatePath("/student/feedback");
}

export async function createCohort(formData: FormData) {
  await requireUser("ADMIN");

  const name = String(formData.get("name") ?? "").trim();
  const courseTemplateId = String(formData.get("courseTemplateId") ?? "");
  const startDate = String(formData.get("startDate") ?? "");

  if (!name || !courseTemplateId || !startDate) {
    throw new Error("Missing required fields");
  }

  const template = await prisma.courseTemplate.findUnique({
    where: { id: courseTemplateId },
    include: { dayTemplates: { orderBy: { dayNumber: "asc" } } },
  });
  if (!template) throw new Error("Course template not found");

  const cohort = await prisma.cohort.create({
    data: {
      name,
      courseTemplateId,
      startDate: new Date(startDate),
      courseDays: {
        create: template.dayTemplates.map((day) => {
          const date = new Date(startDate);
          date.setDate(date.getDate() + (day.dayNumber - 1));
          return { dayNumber: day.dayNumber, date };
        }),
      },
    },
  });

  revalidatePath("/admin");
  redirect(`/admin/cohorts/${cohort.id}`);
}

export async function toggleUserStatus(formData: FormData) {
  await requireUser("ADMIN");
  const userId = String(formData.get("userId"));

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User not found");

  await prisma.user.update({
    where: { id: userId },
    data: { status: user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" },
  });

  revalidatePath("/admin/people");
}

export async function assignTutor(formData: FormData) {
  await requireUser("ADMIN");
  const enrollmentId = String(formData.get("enrollmentId"));
  const tutorId = String(formData.get("tutorId") ?? "").trim() || null;

  await prisma.enrollment.update({
    where: { id: enrollmentId },
    data: { tutorId },
  });

  revalidatePath("/admin/people");
}

export async function updateCourseDay(formData: FormData) {
  await requireUser("ADMIN");
  const cohortId = String(formData.get("cohortId"));
  const dayNumber = Number(formData.get("dayNumber"));
  const date = String(formData.get("date"));
  const topicOverride = String(formData.get("topicOverride") ?? "").trim();

  await prisma.courseDay.update({
    where: { cohortId_dayNumber: { cohortId, dayNumber } },
    data: {
      date: new Date(date),
      topicOverride: topicOverride.length > 0 ? topicOverride : null,
    },
  });

  revalidatePath(`/admin/cohorts/${cohortId}`);
}

export async function updateDayAssignment(formData: FormData) {
  await requireUser("ADMIN");
  const enrollmentId = String(formData.get("enrollmentId"));
  const cohortId = String(formData.get("cohortId"));
  const dayNumber = Number(formData.get("dayNumber"));
  const surgeryNumber = String(formData.get("surgeryNumber") ?? "").trim();
  const pairedWithName = String(formData.get("pairedWithName") ?? "").trim();

  await prisma.dayAssignment.upsert({
    where: { enrollmentId_dayNumber: { enrollmentId, dayNumber } },
    update: {
      surgeryNumber: surgeryNumber.length > 0 ? surgeryNumber : null,
      pairedWithName: pairedWithName.length > 0 ? pairedWithName : null,
    },
    create: {
      enrollmentId,
      dayNumber,
      surgeryNumber: surgeryNumber.length > 0 ? surgeryNumber : null,
      pairedWithName: pairedWithName.length > 0 ? pairedWithName : null,
    },
  });

  revalidatePath(`/admin/cohorts/${cohortId}`);
}
