'use client';

export function Sparkline({ change, width = 60, height = 24 }: {
  change: number;
  width?: number;
  height?: number;
}) {
  // Generate 7 data points that trend with the change direction
  const points = Array.from({ length: 7 }, (_, i) => {
    const noise = (Math.random() - 0.5) * 6;
    const trend = change > 0 ? i * 1.5 : change < 0 ? -i * 1.5 : 0;
    return Math.max(2, Math.min(height - 2, height / 2 + noise + trend * 0.4));
  });

  const coords = points.map((y, i) => `${(i / (points.length - 1)) * width},${y}`).join(' ');
  const color = change > 0 ? '#1B6B45' : change < 0 ? '#B22222' : '#aaa';

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <polyline
        points={coords}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
