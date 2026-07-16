import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { HeroBanner } from "@/components/ui/HeroBanner";
import { StatCard } from "@/components/ui/StatCard";
import { DonutChart } from "@/components/ui/DonutChart";
import { requireUser } from "@/lib/auth";
import { getTutorEnrollments } from "@/lib/queries/tutor";

export default async function TutorDashboardPage() {
  const currentUser = await requireUser("TUTOR");
  const enrollments = await getTutorEnrollments(currentUser.id);

  const counts = {
    enrolled: enrollments.filter((e) => e.status === "ENROLLED").length,
    inProgress: enrollments.filter((e) => e.status === "IN_PROGRESS").length,
    completed: enrollments.filter((e) => e.status === "COMPLETED").length,
  };

  const awaitingFeedback = enrollments.flatMap((e) =>
    e.dailyReflections
      .filter((r) => !e.tutorDayFeedback.some((f) => f.dayNumber === r.dayNumber))
      .map((r) => ({ student: e.student.name, dayNumber: r.dayNumber }))
  );
  const overallPending = enrollments.filter(
    (e) => e.overallFeedback && !e.overallFeedback.releasedToStudent
  );

  return (
    <AppShell
      roleLabel="Tutor"
      userName={currentUser.name}
      navLinks={[
        { href: "/tutor", label: "Dashboard", active: true },
        { href: "/tutor/students", label: "My students" },
      ]}
    >
      <HeroBanner
        eyebrow="Tutor dashboard"
        heading={`Welcome back, ${currentUser.name}`}
        subtitle="Here's how your cohort is progressing across the 10-day program."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard value={counts.enrolled} label="Enrolled" />
        <StatCard value={counts.inProgress} label="In progress" />
        <StatCard value={counts.completed} label="Completed" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="border border-line bg-paper-warm rounded-lg card-accent p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
            Cohort breakdown
          </p>
          <h2 className="font-display text-xl text-ink mb-4">Students by progress</h2>
          <div className="flex items-center gap-6 flex-wrap">
            <DonutChart
              segments={[
                { value: counts.completed, color: "var(--competent-green)" },
                { value: counts.inProgress, color: "var(--tooth-amber)" },
                { value: counts.enrolled, color: "var(--attention-clay)" },
              ]}
              centerBig={String(enrollments.length)}
              centerSmall="Students"
            />
            <div className="flex flex-col gap-2 text-sm font-mono">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-competent-green inline-block" />
                Completed <span className="ml-auto text-ink">{counts.completed}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-tooth-amber inline-block" />
                In progress <span className="ml-auto text-ink">{counts.inProgress}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-attention-clay inline-block" />
                Enrolled <span className="ml-auto text-ink">{counts.enrolled}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="border border-line bg-paper-warm rounded-lg card-accent p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
            Needs attention
          </p>
          <h2 className="font-display text-xl text-ink mb-4">Outstanding items</h2>
          {awaitingFeedback.length === 0 && overallPending.length === 0 ? (
            <p className="text-sm text-sage-grey">Nothing outstanding — you&apos;re all caught up.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {awaitingFeedback.slice(0, 6).map((item, i) => (
                <li key={i} className="border-b border-line pb-2 last:border-0">
                  <span className="text-ink">{item.student}</span> — Day {item.dayNumber}{" "}
                  reflection needs a comment
                </li>
              ))}
              {overallPending.map((e) => (
                <li key={e.id} className="border-b border-line pb-2 last:border-0">
                  <span className="text-ink">{e.student.name}</span> — overall feedback sent,
                  awaiting admin release
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <Link
        href="/tutor/students"
        className="btn-primary inline-block rounded-sm px-4 py-2 text-sm mt-6"
      >
        View my students
      </Link>
    </AppShell>
  );
}
