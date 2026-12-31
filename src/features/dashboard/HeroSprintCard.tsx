"use client";

import React from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { HERO_ORBIT_AVATAR_IDS } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { StudioAvatar } from "@/components/layout/StudioAvatar";
import { CircularRing } from "@/components/ui/CircularRing";

export function HeroSprintCard({ slotMode = false }: { slotMode?: boolean }) {
  const { setActiveNav, pushToast } = useStudio();

  return (
    <section
      data-hover-name="Hero · Studio Sprint Overview"
      className={cn(
        "hero-card flex h-full flex-col justify-between gap-5 p-4 text-white sm:gap-6 sm:p-6 lg:flex-row lg:items-center lg:p-7",
        !slotMode && "col-span-12 lg:col-span-8"
      )}
    >
      {/* Left Content */}
      <div className="flex max-w-[440px] flex-col justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/16 px-3 py-1 text-[11.5px] font-medium text-white/95">
            <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_8px_#fff]" />
            Sprint 26 · 4 teammates online
          </span>

          <h2 className="mt-4 text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[38px]">
            Your studio is on a{" "}
            <span className="relative inline-block px-1">
              <span
                className="absolute inset-x-0 bottom-1 h-[62%] rounded-[4px] bg-white/24"
                aria-hidden="true"
              />
              <em className="font-serif-accent relative italic font-normal">roll</em>
            </span>{" "}
            this week
          </h2>

          <p className="typo-desc mt-2.5 text-[13.5px] leading-relaxed !text-white/86">
            100% of the sprint is shipped and two launches are ready to go live.
          </p>
        </div>

        {/* Inline Metrics */}
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-6">
          <div>
            <div className="typo-kpi text-[24px] font-semibold leading-none tracking-tight !text-white">6</div>
            <div className="typo-caption mt-1 text-[11.5px] !text-white/78">projects live</div>
          </div>
          <div className="h-8 w-px bg-white/25" />
          <div>
            <div className="typo-kpi text-[24px] font-semibold leading-none tracking-tight !text-white">0</div>
            <div className="typo-caption mt-1 text-[11.5px] !text-white/78">due this week</div>
          </div>
          <div className="h-8 w-px bg-white/25" />
          <div>
            <div className="typo-kpi text-[24px] font-semibold leading-none tracking-tight !text-white">91%</div>
            <div className="typo-caption mt-1 text-[11.5px] !text-white/78">on time</div>
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-btn="primary"
            data-hover-name="Button · View sprint"
            onClick={() => setActiveNav("projects")}
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-[#161412] shadow-sm transition-transform hover:scale-[1.02]"
          >
            <span>View sprint</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            data-hover-name="Button · Add member"
            onClick={() =>
              pushToast("Invite teammate", "New studio seat modal triggered.")
            }
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-white/35 bg-white/14 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-white/22"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add member</span>
          </button>
        </div>
      </div>

      {/* Right Ring & Orbiting Avatars */}
      <div
        data-hover-name="Sprint Progress Ring (100%)"
        className="relative mx-auto flex h-[210px] w-[210px] shrink-0 scale-[0.86] items-center justify-center sm:scale-100 lg:mr-3"
      >
        <CircularRing
          percent={100}
          size={168}
          strokeWidth={10}
          color="#ffffff"
          trackColor="rgba(255,255,255,0.22)"
          showMarkerDot
        >
          <span className="text-[28px] font-semibold leading-none tracking-tight text-white">
            100%
          </span>
          <span className="mt-1 text-[11.5px] text-white/80">shipped</span>
        </CircularRing>

        {/* Orbiting 6 Avatars */}
        {HERO_ORBIT_AVATAR_IDS.map((avatarId, index) => {
          const angleDeg = -90 + index * 60;
          const rad = (angleDeg * Math.PI) / 180;
          const radius = 92;
          const x = 105 + Math.cos(rad) * radius;
          const y = 105 + Math.sin(rad) * radius;
          return (
            <div
              key={avatarId}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full shadow-md"
              style={{ left: x, top: y }}
            >
              <StudioAvatar avatarId={avatarId} size={32} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
