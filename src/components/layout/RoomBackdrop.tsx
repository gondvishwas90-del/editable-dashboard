"use client";

import React from "react";
import { useStudio } from "@/contexts/StudioContext";

export function RoomBackdrop() {
  const { settings } = useStudio();
  const isDefaultLoft = settings.backgroundImage === "/images/room-backdrop.jpg";
  const brightness = (settings.backdropBrightness / 100).toFixed(2);

  if (settings.backgroundMode === "solid" || settings.backgroundMode === "custom") {
    return (
      <div
        className="pointer-events-none fixed -inset-x-4 -top-12 -bottom-12 z-0 transform-gpu overflow-hidden select-none transition-colors duration-300"
        style={{ backgroundColor: settings.backgroundColor || "#d9c6b4" }}
        aria-hidden="true"
      />
    );
  }

  if (settings.backgroundMode === "pattern") {
    const base = settings.backgroundColor || "#e4d5c6";
    const patternStyles: Record<string, React.CSSProperties> = {
      dots: {
        backgroundColor: base,
        backgroundImage:
          "radial-gradient(rgba(40, 24, 20, 0.16) 1.5px, transparent 1.5px)",
        backgroundSize: "22px 22px",
      },
      grid: {
        backgroundColor: base,
        backgroundImage:
          "linear-gradient(to right, rgba(40, 24, 20, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(40, 24, 20, 0.08) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      },
      diagonal: {
        backgroundColor: base,
        backgroundImage:
          "repeating-linear-gradient(-45deg, rgba(40, 24, 20, 0.07) 0px, rgba(40, 24, 20, 0.07) 2px, transparent 2px, transparent 16px)",
      },
      mesh: {
        backgroundColor: base,
        backgroundImage:
          "radial-gradient(at 20% 25%, rgba(235, 95, 66, 0.28) 0px, transparent 55%), radial-gradient(at 80% 20%, rgba(139, 98, 245, 0.22) 0px, transparent 50%), radial-gradient(at 50% 85%, rgba(39, 184, 128, 0.22) 0px, transparent 55%)",
      },
    };
    return (
      <div
        className="pointer-events-none fixed -inset-x-4 -top-12 -bottom-12 z-0 transform-gpu overflow-hidden select-none transition-colors duration-300"
        style={patternStyles[settings.backgroundPattern] ?? patternStyles.dots}
        aria-hidden="true"
      />
    );
  }

  const toneFilter =
    settings.backdropTone === "natural"
      ? `brightness(${brightness}) contrast(1.03) saturate(1.02)`
      : settings.backdropTone === "golden"
        ? `sepia(0.42) saturate(1.32) brightness(${brightness}) contrast(1.05)`
        : isDefaultLoft
          ? `sepia(0.32) saturate(1.24) brightness(${brightness}) contrast(1.05)`
          : `sepia(0.14) saturate(1.12) brightness(${brightness}) contrast(1.04)`;

  return (
    <div
      className="pointer-events-none fixed -inset-x-4 -top-12 -bottom-12 z-0 transform-gpu overflow-hidden select-none"
      style={{ backfaceVisibility: "hidden" }}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={settings.backgroundImage || "/images/room-backdrop.jpg"}
        alt=""
        className={`h-full w-full object-cover object-center ${
          isDefaultLoft ? "scale-x-[-1]" : ""
        }`}
        style={{ filter: toneFilter, backfaceVisibility: "hidden" }}
      />
      {/* Warm architectural sunlight & shadow balance */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(960px 620px at 84% 20%, rgba(255, 240, 222, 0.25), transparent 68%), linear-gradient(95deg, rgba(58, 30, 18, 0.34) 0%, rgba(118, 76, 56, 0.12) 38%, transparent 72%)",
        }}
      />
    </div>
  );
}
