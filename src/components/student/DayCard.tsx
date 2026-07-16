import { submitReflection } from "@/lib/actions/student";

type DayCardProps = {
  enrollmentId: string;
  dayNumber: number;
  category: string;
  title: string;
  summary: string;
  skillsTaught: string[];
  date: Date | null;
  surgeryNumber: string | null;
  pairedWithName: string | null;
  reflection: { learned: string; wantToImprove: string } | null;
  tutorFeedback: { comment: string; authorName: string } | null;
  status: "past" | "today" | "future";
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

export function DayCard({
  enrollmentId,
  dayNumber,
  category,
  title,
  summary,
  skillsTaught,
  date,
  surgeryNumber,
  pairedWithName,
  reflection,
  tutorFeedback,
  status,
}: DayCardProps) {
  const isUpcoming = status === "future";

  return (
    <article
      className={`rounded-lg card-accent border ${
        status === "today"
          ? "border-tooth-amber/50 bg-paper-warm shadow-sm"
          : "border-line bg-paper"
      }`}
    >
      <div className="flex items-start gap-6 p-6">
        <div className="w-16 shrink-0 text-right">
          <div
            className={`font-display text-5xl leading-none ${
              isUpcoming ? "text-line" : "text-tooth-amber"
            }`}
          >
            {String(dayNumber).padStart(2, "0")}
          </div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-sage-grey mt-1">
            Day
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
                {category}
              </p>
              <h2 className="font-display text-2xl text-ink mt-0.5">{title}</h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {status === "today" && (
                <span className="font-mono text-[10px] uppercase tracking-wider bg-tooth-amber text-ink rounded-full px-2 py-0.5">
                  Today
                </span>
              )}
              {date && (
                <p className="font-mono text-sm text-sage-grey">{dateFormatter.format(date)}</p>
              )}
            </div>
          </div>

          <p className="text-sm text-sage-grey mt-2 max-w-2xl">{summary}</p>

          <div className="flex flex-wrap gap-2 mt-4 font-mono text-xs">
            <span className="border border-line rounded-sm px-2 py-1 text-ink">
              {surgeryNumber ?? "Surgery — not yet assigned"}
            </span>
            <span className="border border-line rounded-sm px-2 py-1 text-ink">
              {pairedWithName ? `Paired with ${pairedWithName}` : "Pairing — not yet assigned"}
            </span>
          </div>

          {skillsTaught.length > 0 && (
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-ink/90">
              {skillsTaught.map((skill) => (
                <li key={skill} className="flex gap-2">
                  <span className="text-tooth-amber">·</span>
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          )}

          {isUpcoming ? (
            <p className="mt-6 font-mono text-xs text-sage-grey border-t border-line pt-4">
              Opens on {date ? dateFormatter.format(date) : "a date to be set"} — reflection
              can be filled in once the day arrives.
            </p>
          ) : (
            <div className="mt-6 border-t border-line pt-5">
              {reflection ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
                      What I learned today
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{reflection.learned}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
                      What I want to improve / work on
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{reflection.wantToImprove}</p>
                  </div>
                </div>
              ) : (
                <form action={submitReflection} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input type="hidden" name="enrollmentId" value={enrollmentId} />
                  <input type="hidden" name="dayNumber" value={dayNumber} />
                  <label className="flex flex-col gap-1">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
                      What I learned today
                    </span>
                    <textarea
                      name="learned"
                      required
                      rows={3}
                      className="border border-line rounded-sm px-2 py-1.5 text-sm bg-paper resize-y"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
                      What I want to improve / work on
                    </span>
                    <textarea
                      name="wantToImprove"
                      required
                      rows={3}
                      className="border border-line rounded-sm px-2 py-1.5 text-sm bg-paper resize-y"
                    />
                  </label>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="btn-primary rounded-sm px-3 py-1.5 text-sm"
                    >
                      Submit reflection
                    </button>
                  </div>
                </form>
              )}

              {reflection && (
                <div className="mt-5 pt-5 border-t border-line">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-sage-grey mb-1">
                    Tutor feedback
                  </p>
                  {tutorFeedback ? (
                    <p className="text-sm">
                      {tutorFeedback.comment}{" "}
                      <span className="text-sage-grey">— {tutorFeedback.authorName}</span>
                    </p>
                  ) : (
                    <p className="text-sm text-sage-grey italic">
                      Your tutor hasn&apos;t left feedback on this day yet.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
