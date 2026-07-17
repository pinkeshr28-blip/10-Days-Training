import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { sendInvite } from "@/lib/actions/auth";
import { toggleUserStatus, assignTutor } from "@/lib/actions/admin";
import { adminNavLinks } from "@/lib/adminNav";
import { SubmitButton } from "@/components/ui/SubmitButton";

export default async function AdminPeoplePage() {
  const currentUser = await requireUser("ADMIN");

  const [users, cohorts, tutors, enrollments] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.cohort.findMany({ orderBy: { startDate: "desc" } }),
    prisma.user.findMany({ where: { role: "TUTOR", status: "ACTIVE" } }),
    prisma.enrollment.findMany({ include: { student: true, cohort: true, tutor: true } }),
  ]);

  return (
    <AppShell
      roleLabel="Admin"
      userName={currentUser.name}
      navLinks={adminNavLinks("/admin/people")}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">People</p>
        <h1 className="font-display text-3xl text-ink">Users &amp; invites</h1>
      </div>

      <div className="border border-line rounded-sm p-6 mb-10">
        <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
          Invite
        </p>
        <h2 className="font-display text-xl text-ink mb-4">Invite a tutor or student</h2>
        <form action={sendInvite} className="flex flex-wrap items-end gap-4 font-mono text-sm">
          <label className="flex flex-col gap-1">
            <span className="text-sage-grey text-xs uppercase tracking-wide">Full name</span>
            <input
              type="text"
              name="name"
              required
              className="border border-line rounded-sm px-2 py-1.5 bg-paper w-48"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sage-grey text-xs uppercase tracking-wide">Email</span>
            <input
              type="email"
              name="email"
              required
              className="border border-line rounded-sm px-2 py-1.5 bg-paper w-64"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sage-grey text-xs uppercase tracking-wide">Role</span>
            <select name="role" required className="border border-line rounded-sm px-2 py-1.5 bg-paper">
              <option value="STUDENT">Student</option>
              <option value="TUTOR">Tutor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sage-grey text-xs uppercase tracking-wide">
              Cohort (students only)
            </span>
            <select name="cohortId" className="border border-line rounded-sm px-2 py-1.5 bg-paper">
              <option value="">—</option>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sage-grey text-xs uppercase tracking-wide">
              Tutor (students only)
            </span>
            <select name="tutorId" className="border border-line rounded-sm px-2 py-1.5 bg-paper">
              <option value="">—</option>
              {tutors.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <SubmitButton pendingText="Sending…" className="btn-primary rounded-sm px-4 py-1.5 font-sans">
            Send invite
          </SubmitButton>
        </form>
      </div>

      <div className="border border-line rounded-sm mb-10">
        <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey px-6 pt-5 pb-3">
          Roster ({users.length})
        </p>
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-t border-line text-left font-mono text-xs uppercase text-sage-grey">
              <th className="px-6 py-2 font-normal">Name</th>
              <th className="px-6 py-2 font-normal">Email</th>
              <th className="px-6 py-2 font-normal">Role</th>
              <th className="px-6 py-2 font-normal">Status</th>
              <th className="px-6 py-2 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t border-line">
                <td className="px-6 py-3">{user.name}</td>
                <td className="px-6 py-3 font-mono text-sage-grey">{user.email}</td>
                <td className="px-6 py-3 font-mono">{user.role}</td>
                <td className="px-6 py-3">
                  <span
                    className={
                      user.status === "ACTIVE"
                        ? "text-competent-green bg-competent-green-soft font-mono text-xs uppercase rounded-full px-3 py-1"
                        : "text-attention-clay bg-attention-clay-soft font-mono text-xs uppercase rounded-full px-3 py-1"
                    }
                  >
                    {user.status}
                  </span>
                </td>
                <td className="px-6 py-3 text-right">
                  {user.id !== currentUser.id && (
                    <form action={toggleUserStatus}>
                      <input type="hidden" name="userId" value={user.id} />
                      <SubmitButton
                        pendingText="Saving…"
                        className="border border-line rounded-sm px-3 py-1 text-xs font-mono text-sage-grey hover:border-ink hover:text-ink transition-colors"
                      >
                        {user.status === "ACTIVE" ? "Deactivate" : "Activate"}
                      </SubmitButton>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      <div className="border border-line rounded-sm">
        <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey px-6 pt-5 pb-3">
          Student — cohort &amp; tutor assignment
        </p>
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-t border-line text-left font-mono text-xs uppercase text-sage-grey">
              <th className="px-6 py-2 font-normal">Student</th>
              <th className="px-6 py-2 font-normal">Cohort</th>
              <th className="px-6 py-2 font-normal">Tutor</th>
              <th className="px-6 py-2 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((enrollment) => (
              <tr key={enrollment.id} className="border-t border-line">
                <td className="px-6 py-3">
                  <Link
                    href={`/admin/students/${enrollment.id}`}
                    className="hover:text-tooth-amber-deep hover:underline"
                  >
                    {enrollment.student.name}
                  </Link>
                </td>
                <td className="px-6 py-3 font-mono text-sage-grey">{enrollment.cohort.name}</td>
                <td className="px-6 py-3">
                  <form action={assignTutor} className="flex items-center gap-2">
                    <input type="hidden" name="enrollmentId" value={enrollment.id} />
                    <select
                      name="tutorId"
                      defaultValue={enrollment.tutorId ?? ""}
                      className="border border-line rounded-sm px-2 py-1 bg-paper font-mono text-xs"
                    >
                      <option value="">Unassigned</option>
                      {tutors.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                    <SubmitButton
                      pendingText="Saving…"
                      className="border border-line rounded-sm px-2 py-1 text-xs font-mono text-sage-grey hover:border-ink hover:text-ink transition-colors"
                    >
                      Save
                    </SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
            {enrollments.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-6 text-sage-grey">
                  No students enrolled yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>
    </AppShell>
  );
}
