import { AppShell } from "@/components/AppShell";
import { MarkToggle } from "@/components/checklist/MarkToggle";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { submitChecklist } from "@/lib/actions/checklist";

type SnapshotRow = {
  label: string;
  customLabel: string | null;
  mark: "COMPETENT" | "TRAINING_NEEDED" | null;
  comment: string | null;
};
type Snapshot = { templateName: string; sections: { title: string; rows: SnapshotRow[] }[] };

export default async function StudentChecklistPage() {
  const currentUser = await requireUser("STUDENT");

  const enrollment = await prisma.enrollment.findFirst({
    where: { studentId: currentUser.id },
    orderBy: { createdAt: "desc" },
    include: { dailyReflections: true, checklistSubmission: true },
  });

  const template = await prisma.skillsChecklistTemplate.findFirst({
    where: { isActive: true },
    include: { sections: { orderBy: { order: "asc" }, include: { rows: { orderBy: { order: "asc" } } } } },
  });

  if (!enrollment) {
    return (
      <AppShell
        roleLabel="Student"
        userName={currentUser.name}
        navLinks={[
          { href: "/student", label: "My training" },
          { href: "/student/checklist", label: "Skills checklist", active: true },
        ]}
      >
        <p className="text-sage-grey">You&apos;re not enrolled in a cohort yet.</p>
      </AppShell>
    );
  }

  const daysLogged = enrollment.dailyReflections.length;
  const existing = enrollment.checklistSubmission?.snapshot as Snapshot | undefined;

  function priorRow(sectionTitle: string, label: string): SnapshotRow | undefined {
    return existing?.sections.find((s) => s.title === sectionTitle)?.rows.find((r) => r.label === label);
  }

  return (
    <AppShell
      roleLabel="Student"
      userName={currentUser.name}
      navLinks={[
        { href: "/student", label: "My training" },
        { href: "/student/checklist", label: "Skills checklist", active: true },
      ]}
    >
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          Self-assessment
        </p>
        <h1 className="font-display text-3xl text-ink">{template?.name ?? "Skills checklist"}</h1>
        {daysLogged < 8 ? (
          <p className="text-sage-grey mt-1 max-w-2xl">
            Best completed after Day 8 — you&apos;ve logged {daysLogged}/10 days so far, but you
            can start filling this in whenever you&apos;re ready.
          </p>
        ) : (
          <p className="text-sage-grey mt-1 max-w-2xl">
            You&apos;re past Day 8 — a good time to complete this self-assessment.
          </p>
        )}
        {enrollment.checklistSubmission?.submittedAt && (
          <p className="font-mono text-xs text-competent-green uppercase mt-2">
            Submitted {new Date(enrollment.checklistSubmission.submittedAt).toLocaleDateString("en-GB")}
          </p>
        )}
      </div>

      {!template ? (
        <p className="text-sage-grey">No checklist template is available.</p>
      ) : (
        <form action={submitChecklist} className="space-y-8">
          <input type="hidden" name="enrollmentId" value={enrollment.id} />
          <input type="hidden" name="templateId" value={template.id} />

          {template.sections.map((section) => (
            <section key={section.id} className="border border-line rounded-sm">
              <h2 className="font-display text-lg text-ink px-5 py-4 border-b border-line">
                {section.title}
              </h2>
              <div className="divide-y divide-line">
                {section.rows.map((row) => {
                  const prior = priorRow(section.title, row.label);
                  return (
                    <div key={row.id} className="px-5 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-sm text-ink">
                          {row.label}
                          {row.allowsCustomLabel && (
                            <input
                              type="text"
                              name={`customLabel-${row.id}`}
                              defaultValue={prior?.customLabel ?? ""}
                              placeholder="Specify…"
                              className="ml-2 border border-line rounded-sm px-2 py-0.5 text-sm bg-paper w-40"
                            />
                          )}
                        </span>
                        <MarkToggle rowId={row.id} defaultValue={prior?.mark ?? null} />
                      </div>
                      <input
                        type="text"
                        name={`comment-${row.id}`}
                        defaultValue={prior?.comment ?? ""}
                        placeholder="Comments (optional)"
                        className="mt-2 w-full border border-line rounded-sm px-2 py-1.5 text-sm bg-paper"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          <div className="border border-line rounded-sm p-5">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
                Areas of training you&apos;d like to focus on to feel more confident
              </span>
              <textarea
                name="focusAreas"
                rows={3}
                defaultValue={enrollment.checklistSubmission?.focusAreas ?? ""}
                className="border border-line rounded-sm px-3 py-2 text-sm bg-paper resize-y"
              />
            </label>
          </div>

          <button
            type="submit"
            className="border border-ink rounded-sm px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
          >
            {enrollment.checklistSubmission?.submittedAt ? "Update checklist" : "Submit checklist"}
          </button>
        </form>
      )}
    </AppShell>
  );
}
