"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { sendEmail } from "@/lib/email/send";
import { dayFeedbackFromTutorEmail, overallFeedbackSubmittedEmail } from "@/lib/email/templates";

async function requireOwnedEnrollment(enrollmentId: string, tutorId: string) {
  const enrollment = await prisma.enrollment.findUnique({ where: { id: enrollmentId } });
  if (!enrollment || enrollment.tutorId !== tutorId) {
    throw new Error("Not authorized");
  }
  return enrollment;
}

export async function submitDayFeedback(formData: FormData) {
  const currentUser = await requireUser("TUTOR");

  const enrollmentId = String(formData.get("enrollmentId"));
  const dayNumber = Number(formData.get("dayNumber"));
  const comment = String(formData.get("comment") ?? "").trim();
  if (!comment) return;

  const enrollment = await requireOwnedEnrollment(enrollmentId, currentUser.id);

  await prisma.tutorDayFeedback.upsert({
    where: { enrollmentId_dayNumber: { enrollmentId, dayNumber } },
    update: { comment, submittedAt: new Date(), authorId: currentUser.id },
    create: { enrollmentId, dayNumber, comment, authorId: currentUser.id },
  });

  const student = await prisma.user.findUnique({ where: { id: enrollment.studentId } });
  if (student) {
    await sendEmail({
      to: student.email,
      subject: `${currentUser.name} left feedback on Day ${dayNumber}`,
      html: dayFeedbackFromTutorEmail({ dayNumber, tutorName: currentUser.name }),
    });
  }

  revalidatePath(`/tutor/students/${enrollmentId}`);
  revalidatePath("/tutor");
  revalidatePath("/student");
  revalidatePath("/student/course");
}

export async function submitOverallFeedback(formData: FormData) {
  const currentUser = await requireUser("TUTOR");

  const enrollmentId = String(formData.get("enrollmentId"));
  const strengths = String(formData.get("strengths") ?? "").trim();
  const weaknesses = String(formData.get("weaknesses") ?? "").trim();
  const suitableRoles = String(formData.get("suitableRoles") ?? "").trim();
  if (!strengths || !weaknesses || !suitableRoles) return;

  const enrollment = await requireOwnedEnrollment(enrollmentId, currentUser.id);
  const student = await prisma.user.findUnique({ where: { id: enrollment.studentId } });

  await prisma.overallFeedback.upsert({
    where: { enrollmentId },
    update: { strengths, weaknesses, suitableRoles, submittedById: currentUser.id, submittedAt: new Date() },
    create: {
      enrollmentId,
      strengths,
      weaknesses,
      suitableRoles,
      submittedById: currentUser.id,
    },
  });

  const admins = await prisma.user.findMany({ where: { role: "ADMIN", status: "ACTIVE" } });
  await Promise.all(
    admins.map((admin) =>
      sendEmail({
        to: admin.email,
        subject: `Overall feedback submitted for ${student?.name ?? "a student"}`,
        html: overallFeedbackSubmittedEmail({
          studentName: student?.name ?? "Student",
          tutorName: currentUser.name,
        }),
      })
    )
  );

  revalidatePath(`/tutor/students/${enrollmentId}`);
  revalidatePath("/tutor");
  revalidatePath("/admin");
}
