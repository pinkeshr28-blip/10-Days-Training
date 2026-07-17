import { notFound } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { updateCourseDay, updateDayAssignment } from "@/lib/actions/admin";
import { SubmitButton } from "@/components/ui/SubmitButton";

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

export default async function AdminCohortPage({
  params,
}: {
  params: Promise<{ cohortId: string }>;
}) {
  const currentUser = await requireUser("ADMIN");
  const { cohortId } = await params;

  const cohort = await prisma.cohort.findUnique({
    where: { id: cohortId },
    include: {
      courseTemplate: { include: { dayTemplates: { orderBy: { dayNumber: "asc" } } } },
      courseDays: { orderBy: { dayNumber: "asc" } },
      enrollments: {
        include: {
          student: true,
          tutor: true,
          dayAssignments: true,
        },
      },
    },
  });

  if (!cohort) notFound();

  const dayNumbers = cohort.courseTemplate.dayTemplates.map((d) => d.dayNumber);

  return (
    <AppShell
      roleLabel="Admin"
      userName={currentUser.name}
      navLinks={[
        { href: "/admin", label: "Overview" },
        { href: "/admin/people", label: "People" },
        { href: "/admin/feedback", label: "Feedback release" },
        { href: "/admin/checklist", label: "Checklist" },
        { href: `/admin/cohorts/${cohort.id}`, label: "Cohort setup", active: true },
      ]}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          Cohort setup
        </p>
        <h1 className="font-display text-3xl text-ink">{cohort.name}</h1>
        <p className="text-sage-grey mt-1">{cohort.courseTemplate.name}</p>
      </div>

      <div className="mb-10 border border-line rounded-sm p-4 flex flex-wrap gap-x-10 gap-y-2 font-mono text-sm">
        <div>
          <span className="text-sage-grey">Students enrolled — </span>
          {cohort.enrollments.length}
        </div>
        <div>
          <span className="text-sage-grey">Course fee — </span>£
          {cohort.courseTemplate.feeGBP}
        </div>
      </div>

      <div className="space-y-6">
        {dayNumbers.map((dayNumber) => {
          const template = cohort.courseTemplate.dayTemplates.find(
            (d) => d.dayNumber === dayNumber
          )!;
          const courseDay = cohort.courseDays.find((d) => d.dayNumber === dayNumber);

          return (
            <section key={dayNumber} className="border border-line rounded-lg card-accent bg-paper">
              <div className="flex items-start gap-5 p-5">
                <div className="font-display text-4xl text-tooth-amber w-14 shrink-0 text-right">
                  {String(dayNumber).padStart(2, "0")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
                    {template.category}
                  </p>
                  <h2 className="font-display text-xl text-ink mt-0.5">
                    {courseDay?.topicOverride || template.title}
                  </h2>
                  <p className="text-sm text-sage-grey mt-1">{template.summary}</p>

                  <form
                    action={updateCourseDay}
                    className="mt-4 flex flex-wrap items-end gap-4 font-mono text-sm"
                  >
                    <input type="hidden" name="cohortId" value={cohort.id} />
                    <input type="hidden" name="dayNumber" value={dayNumber} />
                    <label className="flex flex-col gap-1">
                      <span className="text-sage-grey text-xs uppercase tracking-wide">
                        Date
                      </span>
                      <input
                        type="date"
                        name="date"
                        defaultValue={
                          courseDay ? toDateInputValue(courseDay.date) : undefined
                        }
                        className="border border-line rounded-sm px-2 py-1 bg-paper"
                      />
                    </label>
                    <label className="flex flex-col gap-1 flex-1 min-w-48">
                      <span className="text-sage-grey text-xs uppercase tracking-wide">
                        Topic override (optional)
                      </span>
                      <input
                        type="text"
                        name="topicOverride"
                        defaultValue={courseDay?.topicOverride ?? ""}
                        placeholder={template.title}
                        className="border border-line rounded-sm px-2 py-1 bg-paper w-full"
                      />
                    </label>
                    <SubmitButton
                      pendingText="Saving…"
                      className="btn-primary rounded-sm px-3 py-1.5 text-sm font-sans"
                    >
                      Save date
                    </SubmitButton>
                  </form>
                </div>
              </div>

              {cohort.enrollments.length > 0 && (
                <div className="border-t border-line px-5 py-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-3">
                    Assignments
                  </p>
                  <div className="space-y-3">
                    {cohort.enrollments.map((enrollment) => {
                      const assignment = enrollment.dayAssignments.find(
                        (a) => a.dayNumber === dayNumber
                      );
                      return (
                        <form
                          key={enrollment.id}
                          action={updateDayAssignment}
                          className="flex flex-wrap items-end gap-4 font-mono text-sm"
                        >
                          <input type="hidden" name="enrollmentId" value={enrollment.id} />
                          <input type="hidden" name="cohortId" value={cohort.id} />
                          <input type="hidden" name="dayNumber" value={dayNumber} />
                          <Link
                            href={`/admin/students/${enrollment.id}`}
                            className="font-sans text-ink min-w-32 hover:text-tooth-amber-deep hover:underline"
                          >
                            {enrollment.student.name}
                          </Link>
                          <label className="flex flex-col gap-1">
                            <span className="text-sage-grey text-xs uppercase tracking-wide">
                              Surgery number
                            </span>
                            <input
                              type="text"
                              name="surgeryNumber"
                              defaultValue={assignment?.surgeryNumber ?? ""}
                              placeholder="e.g. Surgery 2"
                              className="border border-line rounded-sm px-2 py-1 bg-paper w-36"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-sage-grey text-xs uppercase tracking-wide">
                              Paired with
                            </span>
                            <input
                              type="text"
                              name="pairedWithName"
                              defaultValue={assignment?.pairedWithName ?? ""}
                              placeholder="e.g. Dr. Osei"
                              className="border border-line rounded-sm px-2 py-1 bg-paper w-44"
                            />
                          </label>
                          <SubmitButton
                            pendingText="Saving…"
                            className="border border-line rounded-sm px-3 py-1.5 text-sm font-sans text-sage-grey hover:border-ink hover:text-ink transition-colors"
                          >
                            Save pairing
                          </SubmitButton>
                        </form>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </AppShell>
  );
}
