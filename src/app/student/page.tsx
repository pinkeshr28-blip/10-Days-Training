import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { HeroBanner } from "@/components/ui/HeroBanner";
import { StatCard } from "@/components/ui/StatCard";
import { DonutChart } from "@/components/ui/DonutChart";
import { requireUser } from "@/lib/auth";
import { getStudentEnrollment } from "@/lib/queries/student";
import { studentNavLinks } from "@/lib/studentNav";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

export default async function StudentDashboardPage() {
  const currentUser = await requireUser("STUDENT");
  const enrollment = await getStudentEnrollment(currentUser.id);

  if (!enrollment) {
    return (
      <AppShell roleLabel="Student" userName={currentUser.name} navLinks={studentNavLinks("/student")}>
        <p className="text-sage-grey">
          You&apos;re not enrolled in a cohort yet — ask your admin to enrol you.
        </p>
      </AppShell>
    );
  }

  const { cohort } = enrollment;
  const totalDays = cohort.courseTemplate.dayTemplates.length;
  const submitted = enrollment.dailyReflections.length;
  const tutorComments = enrollment.tutorDayFeedback.length;
  const overallStatus = enrollment.overallFeedback?.releasedToStudent
    ? "Released"
    : enrollment.overallFeedback
      ? "Pending"
      : "Not yet";

  const nextTemplate = cohort.courseTemplate.dayTemplates.find(
    (t) => !enrollment.dailyReflections.some((r) => r.dayNumber === t.dayNumber)
  );
  const nextCourseDay = nextTemplate
    ? cohort.courseDays.find((d) => d.dayNumber === nextTemplate.dayNumber)
    : null;
  const nextAssignment = nextTemplate
    ? enrollment.dayAssignments.find((a) => a.dayNumber === nextTemplate.dayNumber)
    : null;

  return (
    <AppShell roleLabel="Student" userName={currentUser.name} navLinks={studentNavLinks("/student")}>
      <HeroBanner
        eyebrow="Student dashboard"
        heading={`Welcome, ${enrollment.student.name}`}
        subtitle={`${cohort.courseTemplate.name} · ${enrollment.status.replace("_", " ").toLowerCase()}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard value={`${submitted}/${totalDays}`} label="Days submitted" />
        <StatCard value={tutorComments} label="Tutor comments received" />
        <StatCard value={overallStatus} label="Overall feedback" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-line bg-paper-warm rounded-lg card-accent p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
            Your progress
          </p>
          <h2 className="font-display text-xl text-ink mb-4">Course completion</h2>
          <div className="flex items-center gap-6 flex-wrap">
            <DonutChart
              segments={[
                { value: submitted, color: "var(--tooth-amber)" },
                { value: totalDays - submitted, color: "var(--line)" },
              ]}
              centerBig={`${Math.round((submitted / totalDays) * 100)}%`}
              centerSmall="Complete"
            />
            <div className="flex flex-col gap-2 text-sm font-mono">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-tooth-amber inline-block" />
                Submitted <span className="ml-auto text-ink">{submitted}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-line inline-block" />
                Remaining <span className="ml-auto text-ink">{totalDays - submitted}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="border border-line bg-paper-warm rounded-lg card-accent p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
            Up next
          </p>
          {nextTemplate ? (
            <>
              <h2 className="font-display text-xl text-ink mb-3">
                Day {nextTemplate.dayNumber}: {nextCourseDay?.topicOverride || nextTemplate.title}
              </h2>
              <div className="font-mono text-xs text-ink space-y-1 mb-3">
                <p>
                  <span className="text-sage-grey">Date — </span>
                  {nextCourseDay ? dateFormatter.format(new Date(nextCourseDay.date)) : "Not yet set"}
                </p>
                <p>
                  <span className="text-sage-grey">Surgery — </span>
                  {nextAssignment?.surgeryNumber ?? "Not yet assigned"}
                </p>
                <p>
                  <span className="text-sage-grey">Paired with — </span>
                  {nextAssignment?.pairedWithName ?? "Not yet assigned"}
                </p>
              </div>
              <Link href="/student/course" className="btn-primary inline-block rounded-sm px-4 py-2 text-sm">
                Go to My course
              </Link>
            </>
          ) : (
            <p className="text-sm text-sage-grey">
              All days submitted — check the Feedback tab to see if your overall review is
              ready.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
