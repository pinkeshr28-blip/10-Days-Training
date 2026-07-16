export function StatCard({
  value,
  label,
  tone = "default",
}: {
  value: string | number;
  label: string;
  tone?: "default" | "attention";
}) {
  return (
    <div className="border border-line bg-paper-warm rounded-lg p-4 border-t-[3px] border-t-tooth-amber">
      <div
        className={`font-display text-3xl leading-none ${
          tone === "attention" ? "text-attention-clay" : "text-ink"
        }`}
      >
        {value}
      </div>
      <div className="font-mono text-[10px] uppercase tracking-wider text-sage-grey mt-2">
        {label}
      </div>
    </div>
  );
}
