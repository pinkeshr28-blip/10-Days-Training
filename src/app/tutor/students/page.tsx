import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireUser } from "@/lib/auth";
import { getTutorEnrollments } from "@/lib/queries/tutor";

export default async function TutorStudentsPage() {
  const currentUser = await requireUser("TUTOR");
  const enrollments = await getTutorEnrollments(currentUser.id);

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
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">Cohort</p>
        <h1 className="font-display text-3xl text-ink">My students</h1>
        <p className="text-sage-grey mt-1">{enrollments.length} total</p>
      </div>

      <div className="border border-line rounded-lg card-accent bg-paper">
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
                className="flex items-center justify-between px-6 py-4 hover:bg-tooth-amber-soft/40 transition-colors"
              >
                <div>
                  <p className="font-display text-lg text-ink">{enrollment.student.name}</p>
                  <p className="text-sm text-sage-grey">{enrollment.cohort.name}</p>
                </div>
                <div className="flex items-center gap-4 font-mono text-xs text-sage-grey">
                  <span>{submitted}/10 submitted</span>
                  {awaitingFeedback > 0 && (
                    <span className="text-attention-clay bg-attention-clay-soft rounded-full px-2.5 py-1 uppercase">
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
