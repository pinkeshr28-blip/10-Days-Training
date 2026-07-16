import { AppShell } from "@/components/AppShell";
import { requireUser } from "@/lib/auth";
import { getStudentEnrollment } from "@/lib/queries/student";
import { studentNavLinks } from "@/lib/studentNav";

export default async function StudentFeedbackPage() {
  const currentUser = await requireUser("STUDENT");
  const enrollment = await getStudentEnrollment(currentUser.id);

  return (
    <AppShell
      roleLabel="Student"
      userName={currentUser.name}
      navLinks={studentNavLinks("/student/feedback")}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">Review</p>
        <h1 className="font-display text-3xl text-ink">Feedback</h1>
        <p className="text-sage-grey mt-1 max-w-2xl">
          Your tutor&apos;s day-by-day comments appear inline on each day in &quot;My
          course&quot;. Your overall end-of-course feedback appears here once your admin
          releases it.
        </p>
      </div>

      <section className="border border-line bg-paper-warm rounded-lg card-accent p-6">
        {enrollment?.overallFeedback?.releasedToStudent ? (
          <div className="space-y-3 text-sm">
            <p>
              <span className="font-mono text-xs uppercase text-sage-grey">Strengths — </span>
              {enrollment.overallFeedback.strengths}
            </p>
            <p>
              <span className="font-mono text-xs uppercase text-sage-grey">
                Areas to work on —{" "}
              </span>
              {enrollment.overallFeedback.weaknesses}
            </p>
            <p>
              <span className="font-mono text-xs uppercase text-sage-grey">Suited to — </span>
              {enrollment.overallFeedback.suitableRoles}
            </p>
          </div>
        ) : (
          <p className="text-sm text-sage-grey italic">
            Your tutor&apos;s overall feedback isn&apos;t released yet.
          </p>
        )}
      </section>
    </AppShell>
  );
}
