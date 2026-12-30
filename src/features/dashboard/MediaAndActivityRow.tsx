"use client";

import React from "react";
import {
  ArrowRight,
  Check,
  Eye,
  MessageSquare,
  Play,
  Star,
  Upload,
} from "lucide-react";
import { MEDIA_VIDEOS } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";

const MEDIA_IMAGE_PATHS = [
  "/images/media-featured.jpg",
  "/images/media-1.jpg",
  "/images/media-2.jpg",
  "/images/media-3.jpg",
  "/images/media-4.jpg",
];

export function LatestMediaCard({ slotMode = false }: { slotMode?: boolean }) {
  const { setActiveNav, pushToast } = useStudio();
  const featured = MEDIA_VIDEOS[0];
  const secondary = MEDIA_VIDEOS.slice(1);

  return (
      <section
        data-hover-name="Card · Latest Media Library"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-8"
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Latest media
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              5 videos in the library
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => pushToast("Upload media", "Select a studio video to upload.")}
              title="Upload video"
              className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveNav("media")}
              title="Open media library"
              className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Featured Video */}
          <div
            data-hover-name={`Video · ${featured.title}`}
            onClick={() => pushToast("Playing video", featured.title)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                pushToast("Playing video", featured.title);
              }
            }}
            className="group relative min-h-[260px] cursor-pointer overflow-hidden rounded-[22px] border border-white/45 shadow-sm md:col-span-7"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={MEDIA_IMAGE_PATHS[0]}
              alt={featured.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#161412] shadow-xl transition-transform group-hover:scale-108">
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              </span>
            </div>

            <div className="absolute inset-x-4 bottom-4 text-white">
              <div className="text-[11.5px] text-white/85">
                {featured.duration} · {featured.dateLabel}
              </div>
              <div className="mt-1 text-[17.5px] font-semibold leading-snug tracking-tight">
                {featured.title}
              </div>
            </div>
          </div>

          {/* 4 Video Rows */}
          <div className="flex flex-col justify-between gap-2 md:col-span-5">
            {secondary.map((video, idx) => (
              <button
                key={video.id}
                type="button"
                data-no-btn-override="true"
                data-hover-name={`Video · ${video.title}`}
                onClick={() => pushToast("Playing video", video.title)}
                className="flex cursor-pointer items-center gap-3 rounded-[16px] p-1.5 text-left transition-colors hover:bg-white/60"
              >
                <div className="relative h-14 w-22 shrink-0 overflow-hidden rounded-[12px] border border-white/50 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={MEDIA_IMAGE_PATHS[idx + 1]}
                    alt={video.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute right-1.5 bottom-1 rounded-[5px] bg-black/78 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    {video.duration}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 text-[12.5px] font-semibold leading-snug text-[var(--ink)]">
                    {video.title}
                  </div>
                  <div className="mt-1 flex items-center gap-2.5 text-[11px] text-[var(--faint)]">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {video.views}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {video.comments}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
  );
}

export function LiveActivityCard({ slotMode = false }: { slotMode?: boolean }) {
  const { activityItems, setActivityLogOpen } = useStudio();

  return (
      <section
        data-hover-name="Card · Live Activity Feed"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-4"
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Live activity
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              The latest across the workspace
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--red-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
              <span
                className="h-1.5 w-1.5 animate-pulse rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
              Live
            </span>
            <button
              type="button"
              onClick={() => setActivityLogOpen(true)}
              title="View full activity"
              className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3.5">
          {activityItems.slice(0, 5).map((item) => (
            <div
              key={item.id}
              data-hover-name={`Activity · ${item.actor}`}
              className="flex items-start justify-between gap-2.5"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <span
                  className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px]"
                  style={{ background: item.iconBg }}
                >
                  {item.iconType === "comment" && (
                    <MessageSquare className="h-3.5 w-3.5 text-[#5b6f8f]" />
                  )}
                  {item.iconType === "upload" && (
                    <Upload className="h-3.5 w-3.5 text-[#7b55e8]" />
                  )}
                  {item.iconType === "star" && (
                    <Star className="h-3.5 w-3.5 text-[#e39b12]" />
                  )}
                  {item.iconType === "check" && (
                    <Check className="h-3.5 w-3.5 text-[#1a9e5c]" />
                  )}
                </span>

                <p className="text-[12.5px] leading-snug text-[var(--ink-2)]">
                  <strong className="font-semibold text-[var(--ink)]">
                    {item.actor}
                  </strong>{" "}
                  {item.action}
                </p>
              </div>

              <span className="shrink-0 pt-0.5 text-[11px] text-[var(--faint)]">
                {item.timeLabel}
              </span>
            </div>
          ))}
        </div>
      </section>
  );
}

export function MediaAndActivityRow() {
  return (
    <>
      <LatestMediaCard />
      <LiveActivityCard />
    </>
  );
}
