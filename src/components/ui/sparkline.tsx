interface SparklineProps {
  values: number[];
  className?: string;
  label?: string;
}

/** Minimal trend line with an end dot. Pure SVG, so it renders on the server. */
export function Sparkline({ values, className, label }: SparklineProps) {
  const width = 96;
  const height = 36;
  const pad = 3;
  const max = Math.max(...values, 1);
  const step = (width - pad * 2) / Math.max(values.length - 1, 1);
  const points = values.map((value, index) => [pad + index * step, height - pad - (value / max) * (height - pad * 2)] as const);
  const path = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const [lastX, lastY] = points[points.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="none">
      <path d={path} fill="none" stroke="#008080" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={lastX} cy={lastY} r={2.5} fill="#e08a0c" />
    </svg>
  );
}
