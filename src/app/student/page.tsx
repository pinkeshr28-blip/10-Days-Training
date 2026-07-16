import { AppShell } from "@/components/AppShell";
import { DayCard } from "@/components/student/DayCard";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export default async function StudentDashboardPage() {
  const currentUser = await requireUser("STUDENT");

  const enrollment = await prisma.enrollment.findFirst({
    where: { studentId: currentUser.id },
    orderBy: { createdAt: "desc" },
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

  if (!enrollment) {
    return (
      <AppShell
        roleLabel="Student"
        userName={currentUser.name}
        navLinks={[
          { href: "/student", label: "My training", active: true },
          { href: "/student/checklist", label: "Skills checklist" },
        ]}
      >
        <p className="text-sage-grey">
          You&apos;re not enrolled in a cohort yet — ask your admin to enrol you.
        </p>
      </AppShell>
    );
  }

  const now = new Date();
  const { cohort } = enrollment;

  return (
    <AppShell
      roleLabel="Student"
      userName={currentUser.name}
      navLinks={[
        { href: "/student", label: "My training", active: true },
        { href: "/student/checklist", label: "Skills checklist" },
      ]}
    >
      <div className="mb-10">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          {enrollment.student.name}
        </p>
        <h1 className="font-display text-3xl text-ink">{cohort.courseTemplate.name}</h1>
        <p className="text-sage-grey mt-1">
          {cohort.name}
          {enrollment.tutor ? ` · Tutor: ${enrollment.tutor.name}` : ""}
        </p>
      </div>

      <div className="space-y-5">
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

          let status: "past" | "today" | "future" = "future";
          if (courseDay) {
            const dayDate = new Date(courseDay.date);
            const sameDay = dayDate.toDateString() === now.toDateString();
            status = sameDay ? "today" : dayDate < now ? "past" : "future";
          }

          return (
            <DayCard
              key={template.dayNumber}
              enrollmentId={enrollment.id}
              dayNumber={template.dayNumber}
              category={template.category}
              title={courseDay?.topicOverride || template.title}
              summary={template.summary}
              skillsTaught={template.skillsTaught}
              date={courseDay ? new Date(courseDay.date) : null}
              surgeryNumber={assignment?.surgeryNumber ?? null}
              pairedWithName={assignment?.pairedWithName ?? null}
              reflection={reflection ?? null}
              tutorFeedback={
                feedback ? { comment: feedback.comment, authorName: feedback.author.name } : null
              }
              status={status}
            />
          );
        })}
      </div>

      <section className="mt-10 border border-line rounded-sm p-6">
        <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-2">
          Overall feedback
        </p>
        {enrollment.overallFeedback?.releasedToStudent ? (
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
              <span className="font-mono text-xs uppercase text-sage-grey">
                Suited to —{" "}
              </span>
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
