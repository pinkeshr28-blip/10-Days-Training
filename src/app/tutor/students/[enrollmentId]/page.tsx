import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { submitDayFeedback, submitOverallFeedback } from "@/lib/actions/tutor";
import { SubmitButton } from "@/components/ui/SubmitButton";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

export default async function TutorStudentDetailPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const currentUser = await requireUser("TUTOR");
  const { enrollmentId } = await params;

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      student: true,
      cohort: {
        include: {
          courseTemplate: { include: { dayTemplates: { orderBy: { dayNumber: "asc" } } } },
          courseDays: { orderBy: { dayNumber: "asc" } },
        },
      },
      dayAssignments: true,
      dailyReflections: true,
      tutorDayFeedback: true,
      overallFeedback: true,
    },
  });

  if (!enrollment || enrollment.tutorId !== currentUser.id) notFound();

  const { cohort } = enrollment;

  return (
    <AppShell
      roleLabel="Tutor"
      userName={currentUser.name}
      navLinks={[
        { href: "/tutor", label: "Dashboard" },
        { href: "/tutor/students", label: "My students", active: true },
      ]}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          {cohort.name}
        </p>
        <h1 className="font-display text-3xl text-ink">{enrollment.student.name}</h1>
        <p className="text-sage-grey mt-1">{cohort.courseTemplate.name}</p>
      </div>

      <div className="space-y-5 mb-10">
        {cohort.courseTemplate.dayTemplates.map((template) => {
          const courseDay = cohort.courseDays.find((d) => d.dayNumber === template.dayNumber);
          const reflection = enrollment.dailyReflections.find(
            (r) => r.dayNumber === template.dayNumber
          );
          const feedback = enrollment.tutorDayFeedback.find(
            (f) => f.dayNumber === template.dayNumber
          );

          return (
            <article key={template.dayNumber} className="border border-line rounded-lg card-accent bg-paper p-6">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
                    Day {template.dayNumber} · {template.category}
                  </p>
                  <h2 className="font-display text-xl text-ink mt-0.5">
                    {courseDay?.topicOverride || template.title}
                  </h2>
                </div>
                {courseDay && (
                  <p className="font-mono text-sm text-sage-grey shrink-0">
                    {dateFormatter.format(new Date(courseDay.date))}
                  </p>
                )}
              </div>

              {reflection ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4 border-t border-line pt-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
                        What they learned
                      </p>
                      <p className="text-sm whitespace-pre-wrap">{reflection.learned}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
                        What they want to improve
                      </p>
                      <p className="text-sm whitespace-pre-wrap">{reflection.wantToImprove}</p>
                    </div>
                  </div>

                  <form action={submitDayFeedback} className="mt-5 border-t border-line pt-4">
                    <input type="hidden" name="enrollmentId" value={enrollment.id} />
                    <input type="hidden" name="dayNumber" value={template.dayNumber} />
                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
                        Your feedback on this day
                      </span>
                      <textarea
                        name="comment"
                        rows={2}
                        defaultValue={feedback?.comment ?? ""}
                        required
                        className="border border-line rounded-sm px-3 py-2 text-sm bg-paper resize-y"
                      />
                    </label>
                    <SubmitButton
                      pendingText="Saving…"
                      className="mt-2 btn-primary rounded-sm px-3 py-1.5 text-sm"
                    >
                      {feedback ? "Update feedback" : "Save feedback"}
                    </SubmitButton>
                  </form>
                </>
              ) : (
                <p className="text-sm text-sage-grey italic mt-4 border-t border-line pt-4">
                  Waiting on the student&apos;s reflection for this day.
                </p>
              )}
            </article>
          );
        })}
      </div>

      <section className="border border-line rounded-sm p-6">
        <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
          End of course
        </p>
        <h2 className="font-display text-xl text-ink mb-1">Overall feedback</h2>
        <p className="text-sm text-sage-grey mb-4">
          Sent to admin first — held from the student until admin releases it.
        </p>
        <form action={submitOverallFeedback} className="space-y-4">
          <input type="hidden" name="enrollmentId" value={enrollment.id} />
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
              Strengths
            </span>
            <textarea
              name="strengths"
              rows={2}
              required
              defaultValue={enrollment.overallFeedback?.strengths ?? ""}
              className="border border-line rounded-sm px-3 py-2 text-sm bg-paper resize-y"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
              Weaknesses / areas to improve
            </span>
            <textarea
              name="weaknesses"
              rows={2}
              required
              defaultValue={enrollment.overallFeedback?.weaknesses ?? ""}
              className="border border-line rounded-sm px-3 py-2 text-sm bg-paper resize-y"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
              Suitable practice role(s)
            </span>
            <textarea
              name="suitableRoles"
              rows={2}
              required
              defaultValue={enrollment.overallFeedback?.suitableRoles ?? ""}
              className="border border-line rounded-sm px-3 py-2 text-sm bg-paper resize-y"
            />
          </label>
          <SubmitButton pendingText="Submitting…" className="btn-primary rounded-sm px-4 py-2 text-sm">
            {enrollment.overallFeedback ? "Update overall feedback" : "Submit overall feedback"}
          </SubmitButton>
          {enrollment.overallFeedback && (
            <span className="ml-3 font-mono text-xs uppercase text-sage-grey">
              {enrollment.overallFeedback.releasedToStudent
                ? "Released to student"
                : "Awaiting admin release"}
            </span>
          )}
        </form>
      </section>
    </AppShell>
  );
}
