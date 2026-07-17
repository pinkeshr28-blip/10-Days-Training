"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession, readSession } from "@/lib/session";
import { issueOtp, consumeOtp } from "@/lib/otp";
import { sendEmail } from "@/lib/email/send";
import { inviteEmail } from "@/lib/email/templates";
import { randomBytes } from "crypto";

function dashboardPathFor(role: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "TUTOR") return "/tutor";
  return "/student";
}

export async function requestLoginOtp(email: string): Promise<{ ok: boolean; error?: string }> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return { ok: false, error: "Enter your email address." };

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user) {
    return { ok: false, error: "No account found for that email. Ask your admin for an invite." };
  }
  if (user.status === "INACTIVE") {
    return { ok: false, error: "This account has been deactivated." };
  }

  await issueOtp(normalized);
  return { ok: true };
}

export async function verifyLoginOtp(
  email: string,
  code: string
): Promise<{ ok: boolean; error?: string; redirectTo?: string }> {
  const normalized = email.trim().toLowerCase();

  const valid = await consumeOtp(normalized, code.trim());
  if (!valid) return { ok: false, error: "That code is incorrect or has expired." };

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user || user.status === "INACTIVE") {
    return { ok: false, error: "This account is not available." };
  }

  await createSession({ userId: user.id, role: user.role });
  return { ok: true, redirectTo: dashboardPathFor(user.role) };
}

export async function requestInviteOtp(inviteToken: string): Promise<{ ok: boolean; error?: string }> {
  const invite = await prisma.invite.findUnique({ where: { token: inviteToken } });
  if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) {
    return { ok: false, error: "This invite link is invalid or has expired." };
  }

  await issueOtp(invite.email);
  return { ok: true };
}

export async function verifyInviteOtp(
  inviteToken: string,
  code: string
): Promise<{ ok: boolean; error?: string; redirectTo?: string }> {
  const invite = await prisma.invite.findUnique({ where: { token: inviteToken } });
  if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) {
    return { ok: false, error: "This invite link is invalid or has expired." };
  }

  const valid = await consumeOtp(invite.email, code.trim());
  if (!valid) return { ok: false, error: "That code is incorrect or has expired." };

  const user = await prisma.user.upsert({
    where: { email: invite.email },
    update: {},
    create: { name: invite.name, email: invite.email, role: invite.role },
  });

  if (user.status === "INACTIVE") {
    return { ok: false, error: "This account has been deactivated." };
  }

  await prisma.invite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } });

  if (invite.role === "STUDENT" && invite.cohortId) {
    await prisma.enrollment.upsert({
      where: { studentId_cohortId: { studentId: user.id, cohortId: invite.cohortId } },
      update: {},
      create: { studentId: user.id, cohortId: invite.cohortId, tutorId: invite.tutorId },
    });
  }

  await createSession({ userId: user.id, role: user.role });
  return { ok: true, redirectTo: dashboardPathFor(user.role) };
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

export async function sendInvite(formData: FormData) {
  const session = await readSession();
  if (!session || session.role !== "ADMIN") throw new Error("Not authorized");

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "");
  const cohortId = String(formData.get("cohortId") ?? "").trim() || null;
  const tutorId = String(formData.get("tutorId") ?? "").trim() || null;

  if (!name || !email || (role !== "TUTOR" && role !== "STUDENT" && role !== "ADMIN")) {
    throw new Error("Missing or invalid invite fields");
  }

  const token = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.invite.create({
    data: {
      name,
      email,
      role,
      token,
      cohortId: role === "STUDENT" ? cohortId : null,
      tutorId: role === "STUDENT" ? tutorId : null,
      invitedById: session.userId,
      expiresAt,
    },
  });

  const acceptUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/accept-invite?token=${token}`;
  await sendEmail({
    to: email,
    subject: "You've been invited to Sage Academy",
    html: inviteEmail({ name, role, acceptUrl }),
  });
}
