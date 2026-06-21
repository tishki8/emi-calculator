import React from 'react';

/**
 * Donut chart showing Principal vs Interest split.
 * Pure SVG — no charting library needed.
 */
export default function DonutChart({ principal, interest }) {
  const total = principal + interest;
  if (!total || total <= 0) return null;

  const principalPct = principal / total;
  const interestPct = interest / total;

  // SVG donut via stroke-dasharray on circles
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const principalDash = principalPct * circumference;
  const interestDash = interestPct * circumference;

  return (
    <div className="flex flex-col items-center gap-4">
      <svg width="200" height="200" viewBox="0 0 200 200" className="drop-shadow-lg">
        {/* Background ring */}
        <circle
          cx="100" cy="100" r={radius}
          fill="none"
          stroke="oklch(0.25 0.015 260)"
          strokeWidth="28"
        />
        {/* Interest arc (bottom layer) */}
        <circle
          cx="100" cy="100" r={radius}
          fill="none"
          stroke="oklch(0.70 0.22 25)"
          strokeWidth="28"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset="0"
          strokeLinecap="round"
          transform="rotate(-90 100 100)"
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
        {/* Principal arc (top layer) */}
        <circle
          cx="100" cy="100" r={radius}
          fill="none"
          stroke="oklch(0.60 0.20 250)"
          strokeWidth="28"
          strokeDasharray={`${principalDash} ${circumference - principalDash}`}
          strokeDashoffset="0"
          strokeLinecap="round"
          transform="rotate(-90 100 100)"
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
        {/* Center text */}
        <text x="100" y="94" textAnchor="middle" fill="oklch(0.85 0.01 260)" fontSize="12" fontWeight="600" fontFamily="Inter, sans-serif">
          Principal
        </text>
        <text x="100" y="113" textAnchor="middle" fill="oklch(0.55 0.01 260)" fontSize="11" fontFamily="Inter, sans-serif">
          {(principalPct * 100).toFixed(1)}%
        </text>
      </svg>

      {/* Legend */}
      <div className="flex gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: 'oklch(0.60 0.20 250)' }}></span>
          <span className="text-[oklch(0.7_0.01_260)]">Principal</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: 'oklch(0.70 0.22 25)' }}></span>
          <span className="text-[oklch(0.7_0.01_260)]">Interest</span>
        </div>
      </div>
    </div>
  );
}
