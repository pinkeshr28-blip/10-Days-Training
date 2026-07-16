type Segment = { value: number; color: string };

export function DonutChart({
  segments,
  size = 150,
  thickness = 20,
  centerBig,
  centerSmall,
}: {
  segments: Segment[];
  size?: number;
  thickness?: number;
  centerBig: string;
  centerSmall: string;
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const radius = size / 2 - thickness / 2;
  const circumference = 2 * Math.PI * radius;

  const arcs = segments.reduce<{ dash: number; offset: number; color: string }[]>(
    (acc, segment) => {
      const dash = (segment.value / total) * circumference;
      const offset = acc.length > 0 ? acc[acc.length - 1].offset + acc[acc.length - 1].dash : 0;
      return [...acc, { dash, offset, color: segment.color }];
    },
    []
  );

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--line)"
          strokeWidth={thickness}
        />
        {arcs.map((arc, i) => (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={arc.color}
            strokeWidth={thickness}
            strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
            strokeDashoffset={-arc.offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl text-ink">{centerBig}</span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-sage-grey">
          {centerSmall}
        </span>
      </div>
    </div>
  );
}
