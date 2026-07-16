import "server-only";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email/send";
import { otpEmail } from "@/lib/email/templates";

const OTP_TTL_MINUTES = 10;

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function issueOtp(email: string) {
  const code = generateCode();
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.otpCode.create({
    data: { email: email.toLowerCase(), code, expiresAt },
  });

  await sendEmail({
    to: email,
    subject: "Your Sage Academy sign-in code",
    html: otpEmail(code),
  });
}

export async function consumeOtp(email: string, code: string) {
  const otp = await prisma.otpCode.findFirst({
    where: {
      email: email.toLowerCase(),
      code,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!otp) return false;

  await prisma.otpCode.update({
    where: { id: otp.id },
    data: { consumedAt: new Date() },
  });

  return true;
}
