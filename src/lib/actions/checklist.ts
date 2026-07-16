"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

// ---------- Admin: template editing ----------

export async function addSection(formData: FormData) {
  await requireUser("ADMIN");
  const templateId = String(formData.get("templateId"));
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const count = await prisma.checklistSection.count({ where: { templateId } });
  await prisma.checklistSection.create({
    data: { templateId, title, order: count + 1 },
  });

  revalidatePath("/admin/checklist");
}

export async function renameSection(formData: FormData) {
  await requireUser("ADMIN");
  const sectionId = String(formData.get("sectionId"));
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  await prisma.checklistSection.update({ where: { id: sectionId }, data: { title } });
  revalidatePath("/admin/checklist");
}

export async function deleteSection(formData: FormData) {
  await requireUser("ADMIN");
  const sectionId = String(formData.get("sectionId"));
  await prisma.checklistSection.delete({ where: { id: sectionId } });
  revalidatePath("/admin/checklist");
}

export async function moveSection(formData: FormData) {
  await requireUser("ADMIN");
  const sectionId = String(formData.get("sectionId"));
  const direction = String(formData.get("direction"));

  const section = await prisma.checklistSection.findUnique({ where: { id: sectionId } });
  if (!section) return;

  const neighbor = await prisma.checklistSection.findFirst({
    where: {
      templateId: section.templateId,
      order: direction === "up" ? { lt: section.order } : { gt: section.order },
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbor) return;

  await prisma.$transaction([
    prisma.checklistSection.update({ where: { id: section.id }, data: { order: neighbor.order } }),
    prisma.checklistSection.update({ where: { id: neighbor.id }, data: { order: section.order } }),
  ]);

  revalidatePath("/admin/checklist");
}

export async function addRow(formData: FormData) {
  await requireUser("ADMIN");
  const sectionId = String(formData.get("sectionId"));
  const label = String(formData.get("label") ?? "").trim();
  const allowsCustomLabel = formData.get("allowsCustomLabel") === "on";
  if (!label) return;

  const count = await prisma.checklistRow.count({ where: { sectionId } });
  await prisma.checklistRow.create({
    data: { sectionId, label, allowsCustomLabel, order: count + 1 },
  });

  revalidatePath("/admin/checklist");
}

export async function deleteRow(formData: FormData) {
  await requireUser("ADMIN");
  const rowId = String(formData.get("rowId"));
  await prisma.checklistRow.delete({ where: { id: rowId } });
  revalidatePath("/admin/checklist");
}

export async function moveRow(formData: FormData) {
  await requireUser("ADMIN");
  const rowId = String(formData.get("rowId"));
  const direction = String(formData.get("direction"));

  const row = await prisma.checklistRow.findUnique({ where: { id: rowId } });
  if (!row) return;

  const neighbor = await prisma.checklistRow.findFirst({
    where: {
      sectionId: row.sectionId,
      order: direction === "up" ? { lt: row.order } : { gt: row.order },
    },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbor) return;

  await prisma.$transaction([
    prisma.checklistRow.update({ where: { id: row.id }, data: { order: neighbor.order } }),
    prisma.checklistRow.update({ where: { id: neighbor.id }, data: { order: row.order } }),
  ]);

  revalidatePath("/admin/checklist");
}

// ---------- Student: fill-in & submit ----------

export async function submitChecklist(formData: FormData) {
  const currentUser = await requireUser("STUDENT");

  const enrollmentId = String(formData.get("enrollmentId"));
  const templateId = String(formData.get("templateId"));
  const focusAreas = String(formData.get("focusAreas") ?? "").trim();

  const enrollment = await prisma.enrollment.findUnique({ where: { id: enrollmentId } });
  if (!enrollment || enrollment.studentId !== currentUser.id) {
    throw new Error("Not authorized");
  }

  const template = await prisma.skillsChecklistTemplate.findUnique({
    where: { id: templateId },
    include: { sections: { orderBy: { order: "asc" }, include: { rows: { orderBy: { order: "asc" } } } } },
  });
  if (!template) throw new Error("Template not found");

  const snapshot = {
    templateName: template.name,
    sections: template.sections.map((section) => ({
      title: section.title,
      rows: section.rows.map((row) => ({
        label: row.label,
        customLabel: row.allowsCustomLabel
          ? String(formData.get(`customLabel-${row.id}`) ?? "").trim() || null
          : null,
        mark: String(formData.get(`mark-${row.id}`) ?? "") || null,
        comment: String(formData.get(`comment-${row.id}`) ?? "").trim() || null,
      })),
    })),
  };

  await prisma.skillsChecklistSubmission.upsert({
    where: { enrollmentId },
    update: { snapshot, focusAreas: focusAreas || null, submittedAt: new Date(), templateId },
    create: { enrollmentId, templateId, snapshot, focusAreas: focusAreas || null, submittedAt: new Date() },
  });

  revalidatePath("/student/checklist");
}
