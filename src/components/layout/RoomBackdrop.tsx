"use client";

import React from "react";
import { useStudio } from "@/contexts/StudioContext";

export function RoomBackdrop() {
  const { settings } = useStudio();
  const isDefaultLoft = settings.backgroundImage === "/images/room-backdrop.jpg";
  const brightness = (settings.backdropBrightness / 100).toFixed(2);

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
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={settings.backgroundImage || "/images/room-backdrop.jpg"}
        alt=""
        className={`h-full w-full object-cover object-center transition-all duration-300 ${
          isDefaultLoft ? "scale-x-[-1]" : ""
        }`}
        style={{ filter: toneFilter }}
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
