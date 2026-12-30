"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Calendar,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  MousePointerClick,
  Play,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import type { AnimationItemMeta } from "@/config/animations";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { ToggleSwitch } from "../SettingsControls";

interface AnimationPreviewStageProps {
  item: AnimationItemMeta;
  enabled: boolean;
  onToggleEnabled: () => void;
  speedMultiplier: 0.5 | 0.75 | 1 | 1.25 | 1.5;
}

export function AnimationPreviewStage({
  item,
  enabled,
  onToggleEnabled,
  speedMultiplier,
}: AnimationPreviewStageProps) {
  const { settings } = useStudio();
  const [replayKey, setReplayKey] = useState(0);
  const [pulsePhase, setPulsePhase] = useState(false);

  // Interactive demo states inside preview
  const [activeTab, setActiveTab] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardExpanded, setCardExpanded] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [tableRows, setTableRows] = useState([
    { id: 1, name: "Initech Design", badge: "94%", checked: false },
    { id: 2, name: "Lumen Web App", badge: "88%", checked: true },
    { id: 3, name: "Globex Launch", badge: "72%", checked: false },
  ]);
  const [btnLoading, setBtnLoading] = useState(false);
  const [btnSuccess, setBtnSuccess] = useState(false);
  const [sampleSwitch, setSampleSwitch] = useState(true);
  const [sampleRadio, setSampleRadio] = useState(0);
  const [ripple, setRipple] = useState<{ x: number; y: number; id: number } | null>(null);
  const [magnetic, setMagnetic] = useState({ x: 0, y: 0 });
  const [scrollPos, setScrollPos] = useState(0);
  const [cursorFx, setCursorFx] = useState({ x: 50, y: 50 });
  const [formVal, setFormVal] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [badgeCount, setBadgeCount] = useState(3);
  const [userStatus, setUserStatus] = useState<"Online" | "Focus" | "Away">("Online");
  const [previewDark, setPreviewDark] = useState(false);
  const [countVal, setCountVal] = useState(0);

  const effectiveMs = Math.round(item.durationMs * speedMultiplier);

  // Periodic loop driver for preview transitions & counter easing
  useEffect(() => {
    const startTimer = window.setTimeout(() => setPulsePhase(true), 45);
    const interval = window.setInterval(() => {
      setPulsePhase((p) => !p);
    }, Math.max(1300, effectiveMs + 950));
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(interval);
    };
  }, [item.id, replayKey, effectiveMs]);

  useEffect(() => {
    if (
      item.id !== "number-count-up" &&
      item.id !== "number-count-down" &&
      item.id !== "animated-counter" &&
      item.id !== "number-counter-on-scroll"
    ) {
      return;
    }
    const targetStart = item.id === "number-count-down" ? 100 : 0;
    const targetEnd = item.id === "number-count-down" ? 18 : 124;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / Math.max(200, effectiveMs));
      const eased = 1 - Math.pow(1 - progress, 3);
      setCountVal(Math.round(targetStart + (targetEnd - targetStart) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [item.id, replayKey, effectiveMs]);

  const handleReplay = () => {
    setPulsePhase(false);
    setReplayKey((k) => k + 1);
  };

  const transitionStyle: React.CSSProperties = {
    transitionDuration: `${effectiveMs}ms`,
    transitionTimingFunction: item.easing,
  };

  const renderPreviewContent = () => {
    switch (item.categoryId) {
      case "page-navigation":
        return (
          <div className="flex h-[205px] w-full gap-3">
            {/* Animated Mini Sidebar */}
            <div
              className={cn(
                "studio-sidebar flex flex-col justify-between rounded-[16px] p-2.5 transition-all",
                sidebarOpen ? "w-[134px]" : "w-[50px]"
              )}
              style={transitionStyle}
            >
              <div className="space-y-1.5">
                {["Overview", "Projects", "Analytics", "Settings"].map((label, idx) => {
                  const active = activeTab === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      data-no-btn-override="true"
                      onClick={() => setActiveTab(idx)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-2 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-all",
                        active
                          ? "bg-white text-[#161412] shadow-sm translate-x-0.5"
                          : "text-white/80 hover:bg-white/12"
                      )}
                      style={transitionStyle}
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full bg-current" />
                      {sidebarOpen && <span className="truncate">{label}</span>}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                data-no-btn-override="true"
                onClick={() => setSidebarOpen((v) => !v)}
                className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-medium text-white hover:bg-white/25"
              >
                {sidebarOpen ? "Collapse" : "→"}
              </button>
            </div>

            {/* Right Interactive Stage */}
            <div className="glass-card relative flex flex-1 flex-col justify-between overflow-hidden p-4">
              <div
                className={cn(
                  "flex items-center justify-between gap-2 transition-all",
                  item.id === "header-reveal" && !pulsePhase
                    ? "-translate-y-2 opacity-40"
                    : "translate-y-0 opacity-100"
                )}
                style={transitionStyle}
              >
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                  <span>Studio</span>
                  <ChevronRight className="h-3 w-3" />
                  <span
                    key={`${activeTab}-${replayKey}`}
                    className="font-semibold text-[var(--ink)] intro-animate"
                  >
                    {["Overview", "Projects", "Analytics", "Settings"][activeTab]}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((t) => (
                    <button
                      key={t}
                      type="button"
                      data-no-btn-override="true"
                      onClick={() => setActiveTab(t)}
                      className={cn(
                        "cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-all",
                        activeTab === t
                          ? "bg-[var(--accent)] text-white"
                          : "bg-black/6 text-[var(--muted)]"
                      )}
                      style={transitionStyle}
                    >
                      Tab {t + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div
                key={`${activeTab}-${pulsePhase}-${replayKey}`}
                className={cn(
                  "glass-inset relative flex flex-1 items-center justify-between rounded-[14px] px-4 py-3 mt-3 transition-all",
                  item.id === "modal-popup" || item.id === "fullscreen-overlay"
                    ? pulsePhase
                      ? "scale-100 opacity-100"
                      : "scale-90 opacity-60"
                    : item.id === "dropdown-open-close"
                      ? pulsePhase
                        ? "translate-y-0 opacity-100"
                        : "-translate-y-2 opacity-70"
                      : "intro-animate"
                )}
                style={transitionStyle}
              >
                <div>
                  <div className="text-[13px] font-semibold text-[var(--ink)]">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                    Click tabs or sidebar items to preview transition at {effectiveMs}ms
                  </div>
                </div>
                <span
                  className="rounded-full px-2.5 py-1 text-[10.5px] font-semibold text-white"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  {effectiveMs}ms
                </span>
              </div>
            </div>
          </div>
        );

      case "dashboard-data": {
        const pct = pulsePhase ? 86 : 34;
        const ringCirc = 2 * Math.PI * 30;
        return (
          <div
            key={replayKey}
            className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3"
          >
            <div className="glass-card flex flex-col justify-between p-4">
              <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                <span>Live KPI Revenue</span>
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--green)] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--green)]" />
                </span>
              </div>
              <div
                className={cn(
                  "my-2 text-[28px] font-semibold tabular-nums text-[var(--ink)] transition-all",
                  item.id === "data-highlight" && pulsePhase && "text-[var(--accent)] scale-[1.03]"
                )}
                style={transitionStyle}
              >
                $
                {item.id.includes("count") || item.id === "animated-counter"
                  ? `${countVal}.5K`
                  : pulsePhase
                    ? "124.5K"
                    : "98.2K"}
              </div>
              <span
                className={cn(
                  "w-fit rounded-full bg-[var(--green-bg)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--green)] transition-transform",
                  pulsePhase ? "translate-y-0" : "translate-y-1"
                )}
                style={transitionStyle}
              >
                ↗ +24.8%
              </span>
            </div>

            <div className="glass-card flex flex-col justify-between p-4">
              <div className="text-[11px] font-medium text-[var(--muted)]">
                Sprint Completion Bar
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[12px] font-semibold tabular-nums text-[var(--ink)]">
                  <span>Milestone 4</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/10">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: "var(--accent)",
                      ...transitionStyle,
                    }}
                  />
                </div>
              </div>
              <div className="text-[10.5px] text-[var(--muted)]">
                Easing: {effectiveMs}ms
              </div>
            </div>

            <div className="glass-card flex items-center justify-center gap-3 p-4">
              <svg viewBox="0 0 76 76" className="h-20 w-20 -rotate-90">
                <circle
                  cx="38"
                  cy="38"
                  r="30"
                  fill="none"
                  stroke="rgba(40,24,20,0.12)"
                  strokeWidth="7"
                />
                <circle
                  cx="38"
                  cy="38"
                  r="30"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringCirc * (1 - pct / 100)}
                  style={{
                    transitionProperty: "stroke-dashoffset",
                    ...transitionStyle,
                  }}
                />
              </svg>
              <div>
                <div className="text-[18px] font-semibold tabular-nums text-[var(--ink)]">
                  {pct}%
                </div>
                <div className="text-[11px] text-[var(--muted)]">Circular Ring</div>
              </div>
            </div>
          </div>
        );
      }

      case "charts-graphs": {
        const bars = pulsePhase ? [48, 76, 60, 92, 70, 98] : [20, 32, 24, 44, 30, 48];
        return (
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="glass-card flex h-[190px] flex-col justify-between p-4 sm:col-span-7">
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="font-semibold text-[var(--ink)]">
                  {item.title}
                </span>
                <span className="studio-tooltip rounded-full px-2 py-0.5 text-[10px]">
                  Hover bar or wait for loop
                </span>
              </div>

              {item.id === "line-chart-draw" || item.id === "area-chart-reveal" ? (
                <svg viewBox="0 0 260 100" className="h-28 w-full overflow-visible">
                  <path
                    d="M 8 82 Q 52 38, 92 56 T 174 28 T 252 14 L 252 96 L 8 96 Z"
                    fill="color-mix(in srgb, var(--accent) 20%, transparent)"
                    className={cn(
                      "transition-opacity",
                      pulsePhase ? "opacity-100" : "opacity-25"
                    )}
                    style={transitionStyle}
                  />
                  <path
                    key={replayKey}
                    d="M 8 82 Q 52 38, 92 56 T 174 28 T 252 14"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray="320"
                    style={{
                      animation: `anim-draw-path ${effectiveMs}ms ${item.easing} forwards`,
                    }}
                  />
                  <circle
                    cx="252"
                    cy="14"
                    r={pulsePhase ? 6 : 4}
                    fill="#ffffff"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    style={transitionStyle}
                  />
                </svg>
              ) : (
                <div className="flex h-28 items-end gap-2.5 px-2 pt-3">
                  {bars.map((val, idx) => (
                    <div
                      key={idx}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                    >
                      <div
                        className="w-full rounded-t-[8px] transition-all"
                        style={{
                          height: `${val}%`,
                          backgroundColor:
                            idx === 5 ? "var(--accent)" : "var(--solid)",
                          transitionDelay: `${idx * 45}ms`,
                          ...transitionStyle,
                        }}
                      />
                      <span className="text-[9.5px] text-[var(--faint)]">
                        M{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card flex h-[190px] flex-col items-center justify-center gap-2 p-4 sm:col-span-5">
              <svg viewBox="0 0 110 110" className="h-28 w-28 -rotate-90">
                <circle
                  cx="55"
                  cy="55"
                  r="40"
                  fill="none"
                  stroke="rgba(40,24,20,0.1)"
                  strokeWidth="14"
                />
                <circle
                  cx="55"
                  cy="55"
                  r="40"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={251}
                  strokeDashoffset={pulsePhase ? 68 : 210}
                  style={{
                    transitionProperty: "stroke-dashoffset",
                    ...transitionStyle,
                  }}
                />
              </svg>
              <div className="text-[11.5px] font-medium text-[var(--muted)]">
                Donut / Pie Fill ({effectiveMs}ms)
              </div>
            </div>
          </div>
        );
      }

      case "cards":
        return (
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((idx) => {
              const isTilt = item.id === "card-3d-tilt" && idx === 1;
              const isFlip = item.id === "card-flip" && idx === 1;
              const isGrad = item.id === "gradient-movement" && idx === 0;
              return (
                <div
                  key={`${idx}-${replayKey}`}
                  onMouseMove={(e) => {
                    if (!isTilt) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
                    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
                    setTilt({ rx, ry });
                  }}
                  onMouseLeave={() => isTilt && setTilt({ rx: 0, ry: 0 })}
                  onClick={() => {
                    if (isFlip) setCardFlipped((v) => !v);
                    if (item.id === "card-expand-collapse") setCardExpanded((v) => !v);
                  }}
                  className={cn(
                    "glass-card cursor-pointer p-4 transition-all",
                    item.id === "card-hover-lift" && "hover:-translate-y-2 hover:shadow-2xl",
                    item.id === "card-border-reveal" &&
                      pulsePhase &&
                      "!border-[var(--accent)] ring-2 ring-[var(--accent)]/25"
                  )}
                  style={{
                    ...transitionStyle,
                    transitionDelay: `${idx * 65}ms`,
                    transform: isTilt
                      ? `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                      : isFlip && (cardFlipped || pulsePhase)
                        ? "perspective(600px) rotateY(180deg)"
                        : item.id === "staggered-card-entrance" && !pulsePhase
                          ? "translateY(10px)"
                          : undefined,
                    opacity:
                      item.id === "staggered-card-entrance" && !pulsePhase ? 0.45 : 1,
                    background: isGrad
                      ? "linear-gradient(125deg, color-mix(in srgb, var(--accent) 26%, white), color-mix(in srgb, var(--accent-2) 32%, white), rgba(255,255,255,0.85))"
                      : undefined,
                    backgroundSize: isGrad ? "220% 220%" : undefined,
                    animation: isGrad
                      ? `anim-gradient-drift ${Math.max(1400, effectiveMs * 2)}ms ease-in-out infinite`
                      : undefined,
                  }}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Card {idx + 1}
                  </div>
                  <div className="mt-1 text-[14px] font-semibold text-[var(--ink)]">
                    {isFlip
                      ? cardFlipped || pulsePhase
                        ? "Flipped Back View"
                        : "Front Surface"
                      : isTilt
                        ? "Hover to 3D Tilt"
                        : "Glass Bento Tile"}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--muted)]">
                    {item.id === "card-expand-collapse" && cardExpanded
                      ? "Expanded card details visible inside animated drawer."
                      : "Hover or click to interact."}
                  </div>
                </div>
              );
            })}
          </div>
        );

      case "tables-lists":
        return (
          <div className="glass-card w-full p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                Interactive Table Preview
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() =>
                    setTableRows((prev) => [
                      {
                        id: Date.now(),
                        name: `Sprint Item #${prev.length + 1}`,
                        badge: "100%",
                        checked: false,
                      },
                      ...prev.slice(0, 3),
                    ])
                  }
                  className="glass-pill cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)]"
                >
                  + Insert Row
                </button>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() =>
                    setTableRows((prev) => [...prev].reverse())
                  }
                  className="glass-pill cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)]"
                >
                  ⇅ Sort
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {tableRows.map((row, idx) => (
                <div
                  key={row.id}
                  className={cn(
                    "glass-inset flex items-center justify-between rounded-[12px] px-3 py-2 text-[12px] transition-all",
                    row.checked && "ring-1 ring-[var(--accent)]/40"
                  )}
                  style={{
                    ...transitionStyle,
                    transitionDelay: `${idx * 40}ms`,
                  }}
                >
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={row.checked}
                      onChange={() =>
                        setTableRows((prev) =>
                          prev.map((r) =>
                            r.id === row.id ? { ...r, checked: !r.checked } : r
                          )
                        )
                      }
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span className="font-semibold text-[var(--ink)]">
                      {row.name}
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white/75 px-2 py-0.5 text-[10.5px] font-semibold text-[#161412]">
                      {row.badge}
                    </span>
                    <button
                      type="button"
                      data-no-btn-override="true"
                      onClick={() =>
                        setTableRows((prev) =>
                          prev.length > 1
                            ? prev.filter((r) => r.id !== row.id)
                            : prev
                        )
                      }
                      className="cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] text-[var(--red)] hover:bg-[var(--red-bg)]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "buttons-micro":
        return (
          <div className="glass-card flex w-full flex-wrap items-center justify-around gap-4 p-5">
            <button
              type="button"
              data-no-btn-override="true"
              onMouseMove={(e) => {
                if (item.id !== "magnetic-button") return;
                const r = e.currentTarget.getBoundingClientRect();
                setMagnetic({
                  x: ((e.clientX - r.left) / r.width - 0.5) * 14,
                  y: ((e.clientY - r.top) / r.height - 0.5) * 10,
                });
              }}
              onMouseLeave={() => setMagnetic({ x: 0, y: 0 })}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setRipple({
                  x: e.clientX - r.left,
                  y: e.clientY - r.top,
                  id: Date.now(),
                });
                setBtnLoading(true);
                window.setTimeout(() => {
                  setBtnLoading(false);
                  setBtnSuccess(true);
                  window.setTimeout(() => setBtnSuccess(false), 1100);
                }, 450);
              }}
              className="relative flex cursor-pointer items-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-[13px] font-semibold text-white shadow-md transition-all active:scale-95"
              style={{
                backgroundColor: btnSuccess ? "var(--green)" : "var(--accent)",
                transform:
                  item.id === "magnetic-button"
                    ? `translate(${magnetic.x}px, ${magnetic.y}px)`
                    : undefined,
                ...transitionStyle,
              }}
            >
              {ripple && (
                <span
                  key={ripple.id}
                  className="pointer-events-none absolute h-20 w-20 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-white/35"
                  style={{ left: ripple.x, top: ripple.y }}
                />
              )}
              {btnLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : btnSuccess ? (
                <Check className="h-4 w-4" />
              ) : (
                <MousePointerClick className="h-4 w-4" />
              )}
              <span>
                {btnLoading ? "Working..." : btnSuccess ? "Completed!" : "Click / Hover Me"}
              </span>
            </button>

            <div className="flex items-center gap-3">
              <ToggleSwitch
                checked={sampleSwitch}
                onChange={setSampleSwitch}
                label="Preview switch"
              />
              <div className="flex items-center gap-1.5">
                {[0, 1].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    data-no-btn-override="true"
                    onClick={() => setSampleRadio(idx)}
                    className={cn(
                      "flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border-2 transition-all",
                      sampleRadio === idx
                        ? "border-[var(--accent)]"
                        : "border-[var(--line-2)]"
                    )}
                    style={transitionStyle}
                  >
                    <span
                      className={cn(
                        "h-2.5 w-2.5 rounded-full bg-[var(--accent)] transition-transform",
                        sampleRadio === idx ? "scale-100" : "scale-0"
                      )}
                      style={transitionStyle}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="studio-tooltip rounded-[10px] px-3 py-1.5 text-[11.5px] font-medium shadow-md">
              Tooltip Reveal ({effectiveMs}ms)
            </div>
          </div>
        );

      case "loading-feedback":
        return (
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="glass-card space-y-3 p-4">
              <div className="flex items-center justify-between text-[11.5px] font-semibold text-[var(--ink)]">
                <span>Skeleton &amp; Shimmer Loader</span>
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
              </div>
              <div className="relative h-4 w-3/4 overflow-hidden rounded-full bg-black/10">
                <div
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent"
                  style={{
                    animation: `anim-shimmer-sweep ${Math.max(850, effectiveMs * 1.4)}ms linear infinite`,
                  }}
                />
              </div>
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                <div
                  className="h-full w-1/3 rounded-full bg-[var(--accent)]"
                  style={{
                    animation: `anim-indeterminate ${Math.max(800, effectiveMs * 1.2)}ms infinite`,
                  }}
                />
              </div>
            </div>

            <div
              className="glass-card flex flex-col justify-between p-4"
              style={
                item.id === "error-shake" && pulsePhase
                  ? { animation: `anim-error-shake ${effectiveMs}ms ease-in-out` }
                  : undefined
              }
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white"
                  style={{
                    backgroundColor:
                      item.id === "error-shake" ? "var(--red)" : "var(--green)",
                  }}
                >
                  <Check className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[12.5px] font-semibold text-[var(--ink)]">
                    {item.id === "error-shake"
                      ? "Validation Error Shake"
                      : "Success & Toast State"}
                  </div>
                  <div className="text-[11px] text-[var(--muted)]">
                    Feedback timing: {effectiveMs}ms
                  </div>
                </div>
              </div>

              <div
                className={cn(
                  "mt-2 rounded-full bg-[#171513] px-3 py-1.5 text-[11px] text-white transition-all",
                  pulsePhase
                    ? "translate-y-0 opacity-100"
                    : "translate-y-2 opacity-60"
                )}
                style={transitionStyle}
              >
                Toast synced · Preferences saved
              </div>
            </div>
          </div>
        );

      case "scroll-based":
        return (
          <div className="glass-card w-full overflow-hidden p-4">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--ink)]">
                Scroll inside this frame to preview scroll animations
              </span>
              <span className="font-semibold tabular-nums text-[var(--accent)]">
                {scrollPos}% scrolled
              </span>
            </div>
            <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${Math.max(8, scrollPos)}%` }}
              />
            </div>
            <div
              onScroll={(e) => {
                const el = e.currentTarget;
                const maxScroll = el.scrollHeight - el.clientHeight;
                setScrollPos(
                  maxScroll > 0 ? Math.round((el.scrollTop / maxScroll) * 100) : 0
                );
              }}
              className="h-[132px] space-y-2 overflow-y-auto pr-1"
            >
              {[1, 2, 3, 4, 5].map((row) => (
                <div
                  key={row}
                  className="glass-inset flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[12px] transition-all"
                  style={transitionStyle}
                >
                  <span className="font-semibold text-[var(--ink)]">
                    Scroll Section #{row}
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case "advanced-premium":
        return (
          <div
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setCursorFx({
                x: Math.round(((e.clientX - r.left) / r.width) * 100),
                y: Math.round(((e.clientY - r.top) / r.height) * 100),
              });
            }}
            className="glass-card relative flex h-[200px] w-full items-center justify-between overflow-hidden p-5"
            style={{
              background:
                item.id === "animated-gradient-bg" || item.id === "interactive-mesh-bg"
                  ? `radial-gradient(240px 180px at ${cursorFx.x}% ${cursorFx.y}%, color-mix(in srgb, var(--accent) 42%, transparent), transparent 70%), linear-gradient(125deg, rgba(255,238,232,0.85), rgba(226,232,255,0.85))`
                  : undefined,
            }}
          >
            {item.id === "cursor-following-fx" && (
              <span
                className="pointer-events-none absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl transition-all duration-150"
                style={{
                  left: `${cursorFx.x}%`,
                  top: `${cursorFx.y}%`,
                  background: "color-mix(in srgb, var(--accent) 45%, transparent)",
                }}
              />
            )}

            <div className="relative z-10 max-w-[280px] space-y-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#161412]">
                <Sparkles className="h-3 w-3 text-[var(--accent)]" />
                {item.title}
              </span>
              <p className="text-[12px] text-[var(--ink-2)]">
                Move your pointer over the canvas or watch the organic motion stage ({effectiveMs}ms).
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-center pr-2">
              {item.id === "svg-path-drawing" ? (
                <svg viewBox="0 0 120 80" className="h-24 w-32">
                  <path
                    key={replayKey}
                    d="M 10 60 C 28 12, 54 12, 62 46 S 94 74, 112 18"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="320"
                    style={{
                      animation: `anim-draw-path ${effectiveMs}ms ${item.easing} forwards`,
                    }}
                  />
                </svg>
              ) : (
                <div
                  className="flex h-24 w-24 items-center justify-center text-white shadow-xl transition-all"
                  style={{
                    background:
                      "linear-gradient(135deg, var(--accent) 0%, var(--violet) 100%)",
                    animation:
                      item.id === "liquid-morph"
                        ? `anim-liquid-morph ${Math.max(1200, effectiveMs * 2)}ms ease-in-out infinite`
                        : item.id === "rive-character" || item.id === "lottie-illustration"
                          ? `anim-float-bob ${Math.max(1000, effectiveMs * 1.6)}ms ease-in-out infinite`
                          : undefined,
                    borderRadius:
                      item.id === "liquid-morph" ? "58% 42% 62% 38%" : "22px",
                    transform:
                      item.id === "interactive-3d-object" ||
                      item.id === "perspective-3d-transition"
                        ? `perspective(400px) rotateX(${(cursorFx.y - 50) * 0.4}deg) rotateY(${(cursorFx.x - 50) * 0.5}deg)`
                        : undefined,
                    ...transitionStyle,
                  }}
                >
                  <Sparkles className="h-8 w-8" />
                </div>
              )}
            </div>
          </div>
        );

      case "forms-inputs":
        return (
          <div className="glass-card grid w-full grid-cols-1 gap-4 p-4 sm:grid-cols-2">
            <div className="space-y-3">
              <div className="relative pt-2">
                <input
                  type={showPass ? "text" : "password"}
                  value={formVal}
                  onChange={(e) => setFormVal(e.target.value)}
                  placeholder=" "
                  aria-label="Preview input"
                  className="peer glass-inset w-full rounded-[12px] border border-[var(--line-2)] px-3 pt-4 pb-1.5 pr-9 text-[12.5px] text-[var(--ink)] outline-none transition-all focus:border-[var(--accent)]"
                  style={transitionStyle}
                />
                <span className="pointer-events-none absolute left-3 top-0.5 text-[10px] font-semibold text-[var(--accent)] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-[12px] peer-placeholder-shown:text-[var(--muted)] peer-focus:top-0.5 peer-focus:text-[10px] peer-focus:text-[var(--accent)]">
                  Studio Passkey / Search
                </span>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-4.5 cursor-pointer text-[var(--muted)]"
                >
                  {showPass ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="glass-inset flex items-center gap-2 rounded-full px-3 py-1.5 transition-all focus-within:flex-1">
                  <Search className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span className="text-[11px] text-[var(--muted)]">
                    Search bar expand ({effectiveMs}ms)
                  </span>
                </div>
              </div>
            </div>

            <div className="glass-inset flex flex-col justify-between rounded-[14px] p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ink)]">
                  <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Step {formStep} of 2
                </span>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => setFormStep((s) => (s === 1 ? 2 : 1))}
                  className="cursor-pointer rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[10.5px] font-semibold text-white"
                >
                  Next Step →
                </button>
              </div>
              <div
                key={formStep}
                className="mt-2 rounded-[10px] bg-white/55 p-2.5 text-[11px] text-[#161412] intro-animate"
              >
                {formStep === 1
                  ? "Step 1: Workspace Details & Date Picker"
                  : "Step 2: Confirmed! Form submission ready."}
              </div>
            </div>
          </div>
        );

      case "notifications-activity":
        return (
          <div className="glass-card flex w-full items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                data-no-btn-override="true"
                onClick={() => setBadgeCount((c) => c + 1)}
                className="glass-pill relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full text-[var(--ink)]"
                title="Click to increment badge"
              >
                <Bell
                  className="h-5 w-5"
                  style={{
                    animation: pulsePhase
                      ? `anim-bell-swing ${Math.max(450, effectiveMs * 1.4)}ms ease-in-out`
                      : undefined,
                  }}
                />
                <span
                  key={badgeCount}
                  className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#e0484d] px-1 text-[10px] font-bold text-white intro-animate"
                >
                  {badgeCount}
                </span>
              </button>
              <div>
                <div className="text-[12.5px] font-semibold text-[var(--ink)]">
                  Click bell to trigger count pop
                </div>
                <div className="text-[11px] text-[var(--muted)]">
                  Bell ring &amp; activity slide ({effectiveMs}ms)
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              {["Daniel left a comment", "Sophia uploaded assets"].map((msg, i) => (
                <div
                  key={`${msg}-${pulsePhase}-${i}`}
                  className="glass-inset rounded-full px-3 py-1.5 text-[11px] font-medium text-[var(--ink)] transition-all"
                  style={{
                    transform: pulsePhase ? "translateX(0)" : "translateX(8px)",
                    transitionDelay: `${i * 80}ms`,
                    ...transitionStyle,
                  }}
                >
                  {msg}
                </div>
              ))}
            </div>
          </div>
        );

      case "profile-user":
        return (
          <div
            className={cn(
              "flex w-full items-center justify-between gap-4 rounded-[22px] border p-4 transition-colors",
              previewDark
                ? "border-white/15 bg-[#1b1918] text-white"
                : "glass-card text-[var(--ink)]"
            )}
            style={transitionStyle}
          >
            <div className="flex items-center gap-3">
              <div className="group relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[var(--accent)] text-white ring-2 ring-white/80 transition-transform hover:scale-110">
                <User className="h-5 w-5" />
                <span
                  className={cn(
                    "absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white transition-colors",
                    userStatus === "Online"
                      ? "bg-[#1a9e5c]"
                      : userStatus === "Focus"
                        ? "bg-[#7b55e8]"
                        : "bg-[#e39b12]"
                  )}
                  style={transitionStyle}
                />
              </div>
              <div>
                <div className="text-[13.5px] font-semibold">
                  {settings.profile.displayName || "Code XR"}
                </div>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() =>
                    setUserStatus((s) =>
                      s === "Online" ? "Focus" : s === "Focus" ? "Away" : "Online"
                    )
                  }
                  className="mt-0.5 cursor-pointer rounded-full bg-black/8 px-2.5 py-0.5 text-[10.5px] font-medium"
                >
                  Status: {userStatus} (click)
                </button>
              </div>
            </div>

            <button
              type="button"
              data-no-btn-override="true"
              onClick={() => setPreviewDark((d) => !d)}
              className="cursor-pointer rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-[11.5px] font-semibold text-white shadow-sm transition-transform active:scale-95"
              style={transitionStyle}
            >
              Switch {previewDark ? "Light" : "Dark"} Mode
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-semibold text-[var(--ink)]">
            Animation Preview
          </h2>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            {item.title} · {item.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-no-btn-override="true"
            onClick={handleReplay}
            className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:bg-white"
          >
            <Play className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Replay</span>
          </button>

          <div className="flex items-center gap-2 pl-1">
            <span className="text-[11.5px] font-medium text-[var(--muted)]">
              {enabled ? "Active" : "Off"}
            </span>
            <ToggleSwitch
              checked={enabled}
              onChange={onToggleEnabled}
              label={`Toggle ${item.title}`}
            />
          </div>
        </div>
      </div>

      {/* Live Preview Stage */}
      <div className="relative flex min-h-[205px] items-center justify-center overflow-hidden rounded-[20px] border border-white/40 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={settings.backgroundImage || "/images/room-backdrop.jpg"}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ filter: "brightness(0.88) saturate(1.08)" }}
        />
        <div className="relative z-10 flex w-full items-center justify-center">
          {renderPreviewContent()}
        </div>
      </div>
    </div>
  );
}
