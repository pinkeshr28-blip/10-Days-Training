import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { adminNavLinks } from "@/lib/adminNav";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

export default async function AdminStudentDetailPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const currentUser = await requireUser("ADMIN");
  const { enrollmentId } = await params;

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      student: true,
      tutor: true,
      cohort: {
        include: {
          courseTemplate: { include: { dayTemplates: { orderBy: { dayNumber: "asc" } } } },
          courseDays: { orderBy: { dayNumber: "asc" } },
        },
      },
      dayAssignments: true,
      dailyReflections: true,
      tutorDayFeedback: { include: { author: true } },
      overallFeedback: true,
    },
  });

  if (!enrollment) notFound();

  const { cohort } = enrollment;

  return (
    <AppShell roleLabel="Admin" userName={currentUser.name} navLinks={adminNavLinks("")}>
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          {cohort.name}
          {enrollment.tutor ? ` · Tutor: ${enrollment.tutor.name}` : " · No tutor assigned"}
        </p>
        <h1 className="font-display text-3xl text-ink">{enrollment.student.name}</h1>
        <p className="text-sage-grey mt-1">{cohort.courseTemplate.name}</p>
      </div>

      <div className="space-y-5 mb-10">
        {cohort.courseTemplate.dayTemplates.map((template) => {
          const courseDay = cohort.courseDays.find((d) => d.dayNumber === template.dayNumber);
          const assignment = enrollment.dayAssignments.find(
            (a) => a.dayNumber === template.dayNumber
          );
          const reflection = enrollment.dailyReflections.find(
            (r) => r.dayNumber === template.dayNumber
          );
          const feedback = enrollment.tutorDayFeedback.find(
            (f) => f.dayNumber === template.dayNumber
          );

          return (
            <article
              key={template.dayNumber}
              className="border border-line rounded-lg card-accent bg-paper p-6"
            >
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

              <div className="flex flex-wrap gap-2 mt-3 font-mono text-xs">
                <span className="border border-line rounded-sm px-2 py-1 text-ink">
                  {assignment?.surgeryNumber ?? "Surgery — not yet assigned"}
                </span>
                <span className="border border-line rounded-sm px-2 py-1 text-ink">
                  {assignment?.pairedWithName
                    ? `Paired with ${assignment.pairedWithName}`
                    : "Pairing — not yet assigned"}
                </span>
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
                  <div className="mt-4 border-t border-line pt-4">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
                      Tutor feedback
                    </p>
                    {feedback ? (
                      <p className="text-sm">
                        {feedback.comment}{" "}
                        <span className="text-sage-grey">— {feedback.author.name}</span>
                      </p>
                    ) : (
                      <p className="text-sm text-sage-grey italic">
                        Tutor hasn&apos;t left feedback on this day yet.
                      </p>
                    )}
                  </div>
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
        <h2 className="font-display text-xl text-ink mb-4">Overall feedback</h2>
        {enrollment.overallFeedback ? (
          <div className="space-y-3 text-sm">
            <p>
              <span className="font-mono text-xs uppercase text-sage-grey">Strengths — </span>
              {enrollment.overallFeedback.strengths}
            </p>
            <p>
              <span className="font-mono text-xs uppercase text-sage-grey">Weaknesses — </span>
              {enrollment.overallFeedback.weaknesses}
            </p>
            <p>
              <span className="font-mono text-xs uppercase text-sage-grey">
                Suitable roles —{" "}
              </span>
              {enrollment.overallFeedback.suitableRoles}
            </p>
            <span
              className={
                enrollment.overallFeedback.releasedToStudent
                  ? "inline-block font-mono text-xs uppercase text-competent-green bg-competent-green-soft rounded-full px-3 py-1"
                  : "inline-block font-mono text-xs uppercase text-attention-clay bg-attention-clay-soft rounded-full px-3 py-1"
              }
            >
              {enrollment.overallFeedback.releasedToStudent ? "Released" : "Not released"}
            </span>
          </div>
        ) : (
          <p className="text-sm text-sage-grey italic">
            No overall feedback submitted by the tutor yet.
          </p>
        )}
      </section>
    </AppShell>
  );
}
