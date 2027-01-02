import React from "react";
import { cn } from "@/lib/cn";

export type BackdropMode = "default" | "solid" | "custom" | "pattern";
export type BackdropPattern = "dots" | "grid" | "diagonal" | "mesh";
export type BackdropTone = "warm" | "natural" | "golden";

export interface BackdropSurfaceProps {
  mode: BackdropMode;
  color?: string;
  pattern?: BackdropPattern;
  imageUrl?: string;
  brightness?: number;
  tone?: BackdropTone;
  sunlightOverlay?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const PATTERN_STYLES: Record<BackdropPattern, (base: string) => React.CSSProperties> = {
  dots: (base) => ({
    backgroundColor: base,
    backgroundImage:
      "radial-gradient(rgba(40, 24, 20, 0.16) 1.5px, transparent 1.5px)",
    backgroundSize: "22px 22px",
  }),
  grid: (base) => ({
    backgroundColor: base,
    backgroundImage:
      "linear-gradient(to right, rgba(40, 24, 20, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(40, 24, 20, 0.08) 1px, transparent 1px)",
    backgroundSize: "28px 28px",
  }),
  diagonal: (base) => ({
    backgroundColor: base,
    backgroundImage:
      "repeating-linear-gradient(-45deg, rgba(40, 24, 20, 0.07) 0px, rgba(40, 24, 20, 0.07) 2px, transparent 2px, transparent 16px)",
  }),
  mesh: (base) => ({
    backgroundColor: base,
    backgroundImage:
      "radial-gradient(at 20% 25%, rgba(235, 95, 66, 0.28) 0px, transparent 55%), radial-gradient(at 80% 20%, rgba(139, 98, 245, 0.22) 0px, transparent 50%), radial-gradient(at 50% 85%, rgba(39, 184, 128, 0.22) 0px, transparent 55%)",
  }),
};

/**
 * Reusable room wallpaper / solid colour / CSS pattern backdrop renderer
 * shared by full-screen RoomBackdrop and Settings Live Previews.
 */
export function BackdropSurface({
  mode,
  color = "#d9c6b4",
  pattern = "dots",
  imageUrl = "/images/room-backdrop.jpg",
  brightness = 95,
  tone = "warm",
  sunlightOverlay = false,
  className,
  style,
}: BackdropSurfaceProps) {
  if (mode === "solid" || mode === "custom") {
    return (
      <div
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden select-none transition-colors duration-300",
          className
        )}
        style={{ backgroundColor: color || "#d9c6b4", ...style }}
        aria-hidden="true"
      />
    );
  }

  if (mode === "pattern") {
    const base = color || "#e4d5c6";
    const resolvedStyle = (PATTERN_STYLES[pattern] ?? PATTERN_STYLES.dots)(base);
    return (
      <div
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden select-none transition-colors duration-300",
          className
        )}
        style={{ ...resolvedStyle, ...style }}
        aria-hidden="true"
      />
    );
  }

  const resolvedSrc = imageUrl || "/images/room-backdrop.jpg";
  const isDefaultLoft = resolvedSrc === "/images/room-backdrop.jpg";
  const brightnessNum = (brightness / 100).toFixed(2);

  const toneFilter =
    tone === "natural"
      ? `brightness(${brightnessNum}) contrast(1.03) saturate(1.02)`
      : tone === "golden"
        ? `sepia(0.42) saturate(1.32) brightness(${brightnessNum}) contrast(1.05)`
        : isDefaultLoft
          ? `sepia(0.32) saturate(1.24) brightness(${brightnessNum}) contrast(1.05)`
          : `sepia(0.14) saturate(1.12) brightness(${brightnessNum}) contrast(1.04)`;

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
      style={{ backfaceVisibility: "hidden", ...style }}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolvedSrc}
        alt=""
        className={`h-full w-full object-cover object-center ${
          isDefaultLoft ? "scale-x-[-1]" : ""
        }`}
        style={{ filter: toneFilter, backfaceVisibility: "hidden" }}
      />
      {sunlightOverlay && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(960px 620px at 84% 20%, rgba(255, 240, 222, 0.25), transparent 68%), linear-gradient(95deg, rgba(58, 30, 18, 0.34) 0%, rgba(118, 76, 56, 0.12) 38%, transparent 72%)",
          }}
        />
      )}
    </div>
  );
}
