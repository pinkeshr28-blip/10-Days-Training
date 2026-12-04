import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!resend) {
    console.log(`[email:console-fallback] to=${to} subject="${subject}"\n${html}\n`);
    return;
  }

  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "Sage Academy <notifications@sageacademy.uk>",
    to,
    subject,
    html,
  });

  // The Resend SDK returns { data, error } rather than throwing on API-level
  // failures (unverified domain, bad key, etc), so without this check a failed
  // send is indistinguishable from a successful one.
  if (result.error) {
    console.error(`[email:send-failed] to=${to} subject="${subject}"`, result.error);
  } else {
    console.log(`[email:sent] to=${to} subject="${subject}" id=${result.data?.id}`);
  }
}
