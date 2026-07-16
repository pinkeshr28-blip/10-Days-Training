export function adminNavLinks(activeHref: string) {
  return [
    { href: "/admin", label: "Overview" },
    { href: "/admin/people", label: "People" },
    { href: "/admin/feedback", label: "Feedback release" },
    { href: "/admin/checklist", label: "Checklist" },
  ].map((link) => ({ ...link, active: link.href === activeHref }));
}
