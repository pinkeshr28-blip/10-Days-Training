const wrap = (title: string, body: string) => `
  <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;color:#3A3B32;">
    <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7A7B6D;margin-bottom:4px;">Sage Academy</p>
    <h1 style="font-size:20px;margin:0 0 16px;">${title}</h1>
    ${body}
    <p style="font-size:12px;color:#7A7B6D;margin-top:32px;">10-Day Intensive Dental Nurse Training Program</p>
  </div>
`;

export function otpEmail(code: string) {
  return wrap(
    "Your sign-in code",
    `<p style="font-size:14px;">Enter this code to continue:</p>
     <p style="font-family:monospace;font-size:28px;letter-spacing:6px;margin:16px 0;">${code}</p>
     <p style="font-size:12px;color:#7A7B6D;">This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p>`
  );
}

export function inviteEmail({
  name,
  role,
  acceptUrl,
}: {
  name: string;
  role: string;
  acceptUrl: string;
}) {
  return wrap(
    "You've been invited",
    `<p style="font-size:14px;">Hi ${name}, you've been invited to Sage Academy as a <b>${role.toLowerCase()}</b> on the 10-Day Intensive Dental Nurse Training Program.</p>
     <p style="margin:20px 0;"><a href="${acceptUrl}" style="background:#3A3B32;color:#fff;padding:10px 18px;text-decoration:none;border-radius:2px;font-size:14px;">Set up your account</a></p>
     <p style="font-size:12px;color:#7A7B6D;">This link expires in 7 days.</p>`
  );
}

export function dayFeedbackReadyEmail({
  studentName,
  dayNumber,
}: {
  studentName: string;
  dayNumber: number;
}) {
  return wrap(
    "New day reflection submitted",
    `<p style="font-size:14px;">${studentName} just submitted their Day ${dayNumber} reflection — it's ready for your feedback.</p>`
  );
}

export function dayFeedbackFromTutorEmail({
  dayNumber,
  tutorName,
}: {
  dayNumber: number;
  tutorName: string;
}) {
  return wrap(
    `${tutorName} left feedback on Day ${dayNumber}`,
    `<p style="font-size:14px;">Your tutor left feedback on your Day ${dayNumber} reflection. Sign in to view it.</p>`
  );
}

export function overallFeedbackSubmittedEmail({
  studentName,
  tutorName,
}: {
  studentName: string;
  tutorName: string;
}) {
  return wrap(
    "Overall feedback submitted",
    `<p style="font-size:14px;">${tutorName} submitted overall feedback for ${studentName}. It's held from the student until you release it.</p>`
  );
}

export function overallFeedbackReleasedEmail({ studentName }: { studentName: string }) {
  return wrap(
    "Your overall feedback is ready",
    `<p style="font-size:14px;">Hi ${studentName}, your tutor's overall feedback for the 10-Day Intensive Dental Nurse Training Program has been released. Sign in to view it.</p>`
  );
}
