import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { createCohort } from "@/lib/actions/admin";
import { adminNavLinks } from "@/lib/adminNav";

export default async function AdminOverviewPage() {
  const currentUser = await requireUser("ADMIN");

  const [cohorts, templates, userCounts, pendingFeedbackCount] = await Promise.all([
    prisma.cohort.findMany({
      orderBy: { startDate: "desc" },
      include: { courseTemplate: true, enrollments: true },
    }),
    prisma.courseTemplate.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.user.groupBy({ by: ["role"], _count: true }),
    prisma.overallFeedback.count({ where: { releasedToStudent: false } }),
  ]);

  const countFor = (role: string) =>
    userCounts.find((c) => c.role === role)?._count ?? 0;

  return (
    <AppShell
      roleLabel="Admin"
      userName={currentUser.name}
      navLinks={adminNavLinks("/admin")}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          Overview
        </p>
        <h1 className="font-display text-3xl text-ink">Sage Academy Admin</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10 font-mono text-sm">
        <div className="border border-line rounded-sm p-4">
          <div className="text-2xl text-ink">{countFor("STUDENT")}</div>
          <div className="text-sage-grey text-xs uppercase mt-1">Students</div>
        </div>
        <div className="border border-line rounded-sm p-4">
          <div className="text-2xl text-ink">{countFor("TUTOR")}</div>
          <div className="text-sage-grey text-xs uppercase mt-1">Tutors</div>
        </div>
        <div className="border border-line rounded-sm p-4">
          <div className="text-2xl text-ink">{cohorts.length}</div>
          <div className="text-sage-grey text-xs uppercase mt-1">Cohorts</div>
        </div>
        <div className="border border-line rounded-sm p-4">
          <div className="text-2xl text-attention-clay">{pendingFeedbackCount}</div>
          <div className="text-sage-grey text-xs uppercase mt-1">Feedback awaiting release</div>
        </div>
      </div>

      <div className="border border-line rounded-sm p-6 mb-10">
        <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
          New cohort
        </p>
        <h2 className="font-display text-xl text-ink mb-4">Create a cohort from the template</h2>
        <form action={createCohort} className="flex flex-wrap items-end gap-4 font-mono text-sm">
          <label className="flex flex-col gap-1">
            <span className="text-sage-grey text-xs uppercase tracking-wide">Cohort name</span>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Cohort — September 2026"
              className="border border-line rounded-sm px-2 py-1.5 bg-paper w-64"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sage-grey text-xs uppercase tracking-wide">Course template</span>
            <select name="courseTemplateId" required className="border border-line rounded-sm px-2 py-1.5 bg-paper">
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sage-grey text-xs uppercase tracking-wide">Day 1 date</span>
            <input
              type="date"
              name="startDate"
              required
              className="border border-line rounded-sm px-2 py-1.5 bg-paper"
            />
          </label>
          <button
            type="submit"
            className="border border-ink rounded-sm px-4 py-1.5 font-sans hover:bg-ink hover:text-paper transition-colors"
          >
            Create cohort
          </button>
        </form>
      </div>

      <div className="border border-line rounded-sm">
        <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey px-6 pt-5">
          Cohorts
        </p>
        <div className="divide-y divide-line">
          {cohorts.length === 0 && (
            <p className="px-6 py-6 text-sm text-sage-grey">
              No cohorts yet — create one above.
            </p>
          )}
          {cohorts.map((cohort) => (
            <Link
              key={cohort.id}
              href={`/admin/cohorts/${cohort.id}`}
              className="flex items-center justify-between px-6 py-4 hover:bg-line/20 transition-colors"
            >
              <div>
                <p className="font-display text-lg text-ink">{cohort.name}</p>
                <p className="text-sm text-sage-grey">{cohort.courseTemplate.name}</p>
              </div>
              <span className="font-mono text-sm text-sage-grey">
                {cohort.enrollments.length} enrolled
              </span>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
