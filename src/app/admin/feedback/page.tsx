import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { toggleFeedbackRelease } from "@/lib/actions/admin";
import { adminNavLinks } from "@/lib/adminNav";
import { SubmitButton } from "@/components/ui/SubmitButton";

export default async function AdminFeedbackPage() {
  const currentUser = await requireUser("ADMIN");

  const feedbackEntries = await prisma.overallFeedback.findMany({
    orderBy: { submittedAt: "desc" },
    include: {
      enrollment: { include: { student: true, cohort: true, tutor: true } },
      submittedBy: true,
    },
  });

  return (
    <AppShell
      roleLabel="Admin"
      userName={currentUser.name}
      navLinks={adminNavLinks("/admin/feedback")}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          Feedback release
        </p>
        <h1 className="font-display text-3xl text-ink">Overall feedback</h1>
        <p className="text-sage-grey mt-1 max-w-2xl">
          Day-wise tutor comments are always visible to the student directly. Only a tutor&apos;s
          overall end-of-course feedback is held back until you release it here.
        </p>
      </div>

      <div className="space-y-5">
        {feedbackEntries.length === 0 && (
          <p className="text-sm text-sage-grey">No overall feedback submitted by tutors yet.</p>
        )}
        {feedbackEntries.map((feedback) => (
          <article key={feedback.id} className="border border-line rounded-sm p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
                  {feedback.enrollment.cohort.name} · Tutor: {feedback.submittedBy.name}
                </p>
                <h2 className="font-display text-xl text-ink mt-0.5">
                  {feedback.enrollment.student.name}
                </h2>
              </div>
              <span
                className={
                  feedback.releasedToStudent
                    ? "font-mono text-xs uppercase text-competent-green bg-competent-green-soft rounded-full px-3 py-1 shrink-0"
                    : "font-mono text-xs uppercase text-attention-clay bg-attention-clay-soft rounded-full px-3 py-1 shrink-0"
                }
              >
                {feedback.releasedToStudent ? "Released" : "Not released"}
              </span>
            </div>

            <div className="space-y-3 text-sm mt-4 border-t border-line pt-4">
              <p>
                <span className="font-mono text-xs uppercase text-sage-grey">Strengths — </span>
                {feedback.strengths}
              </p>
              <p>
                <span className="font-mono text-xs uppercase text-sage-grey">
                  Weaknesses —{" "}
                </span>
                {feedback.weaknesses}
              </p>
              <p>
                <span className="font-mono text-xs uppercase text-sage-grey">
                  Suitable roles —{" "}
                </span>
                {feedback.suitableRoles}
              </p>
            </div>

            <form action={toggleFeedbackRelease} className="mt-5">
              <input type="hidden" name="enrollmentId" value={feedback.enrollmentId} />
              <SubmitButton
                pendingText="Saving…"
                className={
                  feedback.releasedToStudent
                    ? "border border-line rounded-sm px-4 py-2 text-sm text-sage-grey hover:border-ink hover:text-ink transition-colors"
                    : "btn-primary rounded-sm px-4 py-2 text-sm"
                }
              >
                {feedback.releasedToStudent ? "Withdraw release" : "Release feedback"}
              </SubmitButton>
            </form>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
