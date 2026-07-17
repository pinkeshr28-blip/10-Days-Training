import { AppShell } from "@/components/AppShell";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { adminNavLinks } from "@/lib/adminNav";
import {
  addSection,
  renameSection,
  deleteSection,
  moveSection,
  addRow,
  deleteRow,
  moveRow,
} from "@/lib/actions/checklist";
import { SubmitButton } from "@/components/ui/SubmitButton";

export default async function AdminChecklistPage() {
  const currentUser = await requireUser("ADMIN");

  const template = await prisma.skillsChecklistTemplate.findFirst({
    where: { isActive: true },
    include: { sections: { orderBy: { order: "asc" }, include: { rows: { orderBy: { order: "asc" } } } } },
  });

  return (
    <AppShell roleLabel="Admin" userName={currentUser.name} navLinks={adminNavLinks("/admin/checklist")}>
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-sage-grey mb-1">
          Checklist template
        </p>
        <h1 className="font-display text-3xl text-ink">{template?.name ?? "Skills checklist"}</h1>
        <p className="text-sage-grey mt-1 max-w-2xl">
          Editing this template only affects future submissions — each student&apos;s completed
          checklist is a frozen snapshot from when they submitted it.
        </p>
      </div>

      {!template ? (
        <p className="text-sage-grey">No active checklist template found.</p>
      ) : (
        <div className="space-y-6">
          {template.sections.map((section, sectionIndex) => (
            <section key={section.id} className="border border-line rounded-sm">
              <div className="flex items-center justify-between gap-4 p-5 border-b border-line">
                <form action={renameSection} className="flex items-center gap-2 flex-1">
                  <input type="hidden" name="sectionId" value={section.id} />
                  <input
                    type="text"
                    name="title"
                    defaultValue={section.title}
                    className="font-display text-lg text-ink border border-transparent hover:border-line focus:border-line rounded-sm px-2 py-1 flex-1 bg-transparent"
                  />
                  <SubmitButton
                    pendingText="Saving…"
                    className="font-mono text-xs text-sage-grey border border-line rounded-sm px-2 py-1 hover:border-ink hover:text-ink transition-colors"
                  >
                    Save name
                  </SubmitButton>
                </form>
                <div className="flex items-center gap-1 shrink-0">
                  <form action={moveSection}>
                    <input type="hidden" name="sectionId" value={section.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button
                      type="submit"
                      disabled={sectionIndex === 0}
                      className="font-mono text-xs border border-line rounded-sm px-2 py-1 text-sage-grey hover:border-ink hover:text-ink transition-colors disabled:opacity-30"
                    >
                      ↑
                    </button>
                  </form>
                  <form action={moveSection}>
                    <input type="hidden" name="sectionId" value={section.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button
                      type="submit"
                      disabled={sectionIndex === template.sections.length - 1}
                      className="font-mono text-xs border border-line rounded-sm px-2 py-1 text-sage-grey hover:border-ink hover:text-ink transition-colors disabled:opacity-30"
                    >
                      ↓
                    </button>
                  </form>
                  <form action={deleteSection}>
                    <input type="hidden" name="sectionId" value={section.id} />
                    <SubmitButton
                      pendingText="Deleting…"
                      className="font-mono text-xs border border-line rounded-sm px-2 py-1 text-attention-clay hover:border-attention-clay transition-colors"
                    >
                      Delete section
                    </SubmitButton>
                  </form>
                </div>
              </div>

              <div className="divide-y divide-line">
                {section.rows.map((row, rowIndex) => (
                  <div key={row.id} className="flex items-center justify-between gap-4 px-5 py-3">
                    <span className="text-sm text-ink">
                      {row.label}
                      {row.allowsCustomLabel && (
                        <span className="ml-2 font-mono text-[10px] uppercase text-sage-grey">
                          + free text
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <form action={moveRow}>
                        <input type="hidden" name="rowId" value={row.id} />
                        <input type="hidden" name="direction" value="up" />
                        <button
                          type="submit"
                          disabled={rowIndex === 0}
                          className="font-mono text-xs border border-line rounded-sm px-2 py-1 text-sage-grey hover:border-ink hover:text-ink transition-colors disabled:opacity-30"
                        >
                          ↑
                        </button>
                      </form>
                      <form action={moveRow}>
                        <input type="hidden" name="rowId" value={row.id} />
                        <input type="hidden" name="direction" value="down" />
                        <button
                          type="submit"
                          disabled={rowIndex === section.rows.length - 1}
                          className="font-mono text-xs border border-line rounded-sm px-2 py-1 text-sage-grey hover:border-ink hover:text-ink transition-colors disabled:opacity-30"
                        >
                          ↓
                        </button>
                      </form>
                      <form action={deleteRow}>
                        <input type="hidden" name="rowId" value={row.id} />
                        <SubmitButton
                          pendingText="Deleting…"
                          className="font-mono text-xs border border-line rounded-sm px-2 py-1 text-attention-clay hover:border-attention-clay transition-colors"
                        >
                          Delete
                        </SubmitButton>
                      </form>
                    </div>
                  </div>
                ))}
              </div>

              <form
                action={addRow}
                className="flex flex-wrap items-end gap-3 px-5 py-4 border-t border-line font-mono text-sm"
              >
                <input type="hidden" name="sectionId" value={section.id} />
                <label className="flex flex-col gap-1 flex-1 min-w-48">
                  <span className="text-sage-grey text-xs uppercase tracking-wide">New row</span>
                  <input
                    type="text"
                    name="label"
                    required
                    placeholder="e.g. Sedation monitoring"
                    className="border border-line rounded-sm px-2 py-1.5 bg-paper"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs text-sage-grey">
                  <input type="checkbox" name="allowsCustomLabel" />
                  Allow free-text label (&quot;Other&quot;)
                </label>
                <SubmitButton
                  pendingText="Adding…"
                  className="border border-line rounded-sm px-3 py-1.5 font-sans text-sage-grey hover:border-ink hover:text-ink transition-colors"
                >
                  Add row
                </SubmitButton>
              </form>
            </section>
          ))}

          <form
            action={addSection}
            className="flex flex-wrap items-end gap-3 border border-line rounded-sm p-5 font-mono text-sm"
          >
            <input type="hidden" name="templateId" value={template.id} />
            <label className="flex flex-col gap-1 flex-1 min-w-48">
              <span className="text-sage-grey text-xs uppercase tracking-wide">New section</span>
              <input
                type="text"
                name="title"
                required
                placeholder="e.g. Section E — Sedation"
                className="border border-line rounded-sm px-2 py-1.5 bg-paper"
              />
            </label>
            <SubmitButton pendingText="Adding…" className="btn-primary rounded-sm px-4 py-1.5 font-sans">
              Add section
            </SubmitButton>
          </form>
        </div>
      )}
    </AppShell>
  );
}
