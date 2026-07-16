export function MarkToggle({
  rowId,
  defaultValue,
}: {
  rowId: string;
  defaultValue: "COMPETENT" | "TRAINING_NEEDED" | null;
}) {
  return (
    <div className="inline-flex border border-line rounded-sm overflow-hidden shrink-0">
      <label className="cursor-pointer">
        <input
          type="radio"
          name={`mark-${rowId}`}
          value="COMPETENT"
          defaultChecked={defaultValue === "COMPETENT"}
          className="peer sr-only"
        />
        <span className="block px-3 py-1.5 text-xs font-mono uppercase text-sage-grey peer-checked:bg-competent-green peer-checked:text-paper transition-colors">
          Competent
        </span>
      </label>
      <label className="cursor-pointer border-l border-line">
        <input
          type="radio"
          name={`mark-${rowId}`}
          value="TRAINING_NEEDED"
          defaultChecked={defaultValue === "TRAINING_NEEDED"}
          className="peer sr-only"
        />
        <span className="block px-3 py-1.5 text-xs font-mono uppercase text-sage-grey peer-checked:bg-attention-clay peer-checked:text-paper transition-colors">
          Training needed
        </span>
      </label>
    </div>
  );
}
