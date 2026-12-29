"use client";

import React from "react";
import { StudioShell } from "@/components/layout/StudioShell";
import { useStudio } from "@/contexts/StudioContext";
import { DashboardView } from "@/features/dashboard/DashboardView";
import { SettingsView } from "@/features/settings/SettingsView";
import { ThemesView } from "@/features/themes/ThemesView";

export default function HomePage() {
  const { activeNav, setActiveNav } = useStudio();

  return (
    <StudioShell>
      {activeNav === "dashboard" && <DashboardView />}
      {activeNav === "themes" && <ThemesView />}
      {activeNav === "settings" && <SettingsView />}
      {activeNav !== "dashboard" && activeNav !== "themes" && activeNav !== "settings" && (
        <section className="glass-card p-8 text-center">
          <h2 className="text-[22px] font-semibold tracking-tight text-[var(--ink)]">
            {activeNav.charAt(0).toUpperCase() + activeNav.slice(1)} view
          </h2>
          <p className="mx-auto mt-2 max-w-[460px] text-[13.5px] text-[var(--muted)]">
            We are currently focusing on the Dashboard, Themes, and Settings views first.
            Switch back to Dashboard or jump straight into Settings below.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setActiveNav("dashboard")}
              className="glass-pill cursor-pointer rounded-full px-5 py-2 text-[13px] font-semibold text-[var(--ink)] hover:bg-white"
            >
              Go to Dashboard
            </button>
            <button
              type="button"
              data-btn="accent"
              onClick={() => setActiveNav("settings")}
              className="cursor-pointer rounded-full px-5 py-2 text-[13px] font-semibold text-white shadow-sm"
              style={{ backgroundColor: "var(--accent)" }}
            >
              Go to Settings
            </button>
          </div>
        </section>
      )}
    </StudioShell>
  );
}
