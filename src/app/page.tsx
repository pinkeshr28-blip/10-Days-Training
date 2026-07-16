import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6 text-center">
      <Wordmark height={40} />
      <div>
        <h1 className="font-display text-3xl text-ink">
          10-Day Intensive Dental Nurse Training Program
        </h1>
        <p className="text-sage-grey mt-2 max-w-md mx-auto">
          Day-by-day tracking, reflections, and feedback for trainees, tutors, and admins.
        </p>
      </div>
      <div className="flex gap-3 font-mono text-sm">
        <Link
          href="/student"
          className="border border-ink rounded-sm px-4 py-2 hover:bg-ink hover:text-paper transition-colors"
        >
          Student view
        </Link>
        <Link
          href="/admin/cohorts/seed-cohort-1"
          className="border border-line rounded-sm px-4 py-2 text-sage-grey hover:border-ink hover:text-ink transition-colors"
        >
          Admin cohort setup
        </Link>
      </div>
    </div>
  );
}
