export function studentNavLinks(activeHref: string) {
  return [
    { href: "/student", label: "Dashboard" },
    { href: "/student/course", label: "My course" },
    { href: "/student/checklist", label: "Skills checklist" },
    { href: "/student/feedback", label: "Feedback" },
  ].map((link) => ({ ...link, active: link.href === activeHref }));
}
