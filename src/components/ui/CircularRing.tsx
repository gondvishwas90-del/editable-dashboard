import React from "react";

interface CircularRingProps {
  percent: number;
  size: number;
  strokeWidth: number;
  color: string;
  trackColor?: string;
  children?: React.ReactNode;
  showMarkerDot?: boolean;
}

export function CircularRing({
  percent,
  size,
  strokeWidth,
  color,
  trackColor = "rgba(40,24,20,0.08)",
  children,
  showMarkerDot = false,
}: CircularRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.55s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      {showMarkerDot && (
        <span
          className="absolute top-[2px] left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white shadow-sm"
          aria-hidden="true"
        />
      )}
      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {children}
        </div>
      )}
    </div>
  );
}
