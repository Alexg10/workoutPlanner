/** A small trend line. The values are also written next to it. */
export function Sparkline({ values }: { values: number[] }) {
  const width = 120;
  const height = 48;
  const pad = 6;
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  const x = (i: number) =>
    values.length === 1 ? width - pad : pad + (i * (width - 2 * pad)) / (values.length - 1);
  // A flat series sits in the middle
  const y = (v: number) =>
    range === 0 ? height / 2 : height - pad - ((v - min) / range) * (height - 2 * pad);
  const last = values.length - 1;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-12 w-30 shrink-0" aria-hidden="true">
      {values.length > 1 && (
        <polyline
          points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
          fill="none"
          stroke="#f6d44b"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <circle cx={x(last)} cy={y(values[last])} r="5" fill="#f6d44b" />
    </svg>
  );
}
