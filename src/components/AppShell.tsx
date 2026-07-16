import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { logout } from "@/lib/actions/auth";

export function AppShell({
  roleLabel,
  userName,
  navLinks,
  children,
}: {
  roleLabel: string;
  userName?: string;
  navLinks: { href: string; label: string; active?: boolean }[];
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b-2 border-tooth-amber bg-paper-warm/70 backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6">
          <div className="flex items-center gap-3">
            <Wordmark />
            <span className="font-mono text-xs uppercase tracking-wider text-ink bg-tooth-amber-soft border border-tooth-amber/40 rounded-full px-2.5 py-0.5">
              {roleLabel}
            </span>
          </div>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={
                  link.active
                    ? "text-ink font-medium border-b-2 border-tooth-amber-deep pb-0.5"
                    : "text-sage-grey hover:text-ink"
                }
              >
                {link.label}
              </Link>
            ))}
            {userName && <span className="text-sage-grey">{userName}</span>}
            <form action={logout}>
              <button type="submit" className="text-sage-grey hover:text-attention-clay transition-colors">
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-6 py-10">{children}</div>
      </main>
    </div>
  );
}
