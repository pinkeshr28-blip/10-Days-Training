import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export default async function TutorDashboardPage() {
  const currentUser = await requireUser("TUTOR");

  const enrollments = await prisma.enrollment.findMany({
    where: { tutorId: currentUser.id },
    orderBy: { createdAt: "desc" },
    include: {
      student: true,
      cohort: true,
      dailyReflections: true,
      tutorDayFeedback: true,
    },
  });

  const counts = {
    enrolled: enrollments.filter((e) => e.status === "ENROLLED").length,
    inProgress: enrollments.filter((e) => e.status === "IN_PROGRESS").length,
    completed: enrollments.filter((e) => e.status === "COMPLETED").length,
  };

  return (
    <AppShell
      roleLabel="Tutor"
      userName={currentUser.name}
      navLinks={[{ href: "/tutor", label: "My students", active: true }]}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          Welcome, {currentUser.name}
        </p>
        <h1 className="font-display text-3xl text-ink">My students</h1>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10 font-mono text-sm">
        <div className="border border-line rounded-sm p-4">
          <div className="text-2xl text-ink">{counts.enrolled}</div>
          <div className="text-sage-grey text-xs uppercase mt-1">Enrolled</div>
        </div>
        <div className="border border-line rounded-sm p-4">
          <div className="text-2xl text-ink">{counts.inProgress}</div>
          <div className="text-sage-grey text-xs uppercase mt-1">In progress</div>
        </div>
        <div className="border border-line rounded-sm p-4">
          <div className="text-2xl text-ink">{counts.completed}</div>
          <div className="text-sage-grey text-xs uppercase mt-1">Completed</div>
        </div>
      </div>

      <div className="border border-line rounded-sm">
        {enrollments.length === 0 && (
          <p className="px-6 py-6 text-sm text-sage-grey">No students assigned yet.</p>
        )}
        <div className="divide-y divide-line">
          {enrollments.map((enrollment) => {
            const submitted = enrollment.dailyReflections.length;
            const awaitingFeedback = enrollment.dailyReflections.filter(
              (r) => !enrollment.tutorDayFeedback.some((f) => f.dayNumber === r.dayNumber)
            ).length;

            return (
              <Link
                key={enrollment.id}
                href={`/tutor/students/${enrollment.id}`}
                className="flex items-center justify-between px-6 py-4 hover:bg-line/20 transition-colors"
              >
                <div>
                  <p className="font-display text-lg text-ink">{enrollment.student.name}</p>
                  <p className="text-sm text-sage-grey">{enrollment.cohort.name}</p>
                </div>
                <div className="flex items-center gap-4 font-mono text-xs text-sage-grey">
                  <span>{submitted}/10 submitted</span>
                  {awaitingFeedback > 0 && (
                    <span className="text-attention-clay uppercase">
                      {awaitingFeedback} awaiting feedback
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
