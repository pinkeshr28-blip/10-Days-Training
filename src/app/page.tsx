import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="border border-tooth-amber/40 bg-paper-warm rounded-lg px-10 py-12 max-w-lg card-accent shadow-sm">
        <Wordmark height={44} className="mx-auto" />
        <h1 className="font-display text-3xl text-ink mt-6">
          10-Day Intensive Dental Nurse Training Program
        </h1>
        <p className="text-sage-grey mt-3 max-w-md mx-auto">
          Day-by-day tracking, reflections, and feedback for trainees, tutors, and admins.
        </p>
        <Link
          href="/login"
          className="btn-primary inline-block rounded-sm px-6 py-2.5 mt-7 font-mono text-sm"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
