"use client";

import React from "react";
import { useStudio } from "@/contexts/StudioContext";
import { BackdropSurface } from "@/components/ui/BackdropSurface";

export function RoomBackdrop() {
  const { settings } = useStudio();

  return (
    <div
      className="pointer-events-none fixed -inset-x-4 -top-12 -bottom-12 z-0 transform-gpu overflow-hidden select-none"
      style={{ backfaceVisibility: "hidden" }}
      aria-hidden="true"
    >
      <BackdropSurface
        mode={settings.backgroundMode}
        color={settings.backgroundColor}
        pattern={settings.backgroundPattern}
        imageUrl={settings.backgroundImage}
        brightness={settings.backdropBrightness}
        tone={settings.backdropTone}
        sunlightOverlay
      />
    </div>
  );
}
