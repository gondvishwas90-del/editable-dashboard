"use client";

import React, { useRef, useState } from "react";
import { Camera, KeyRound, LogOut, ShieldCheck, Trash2 } from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";
import { AvatarBadge } from "@/components/ui/AvatarBadge";
import { PremiumDropdown } from "@/components/ui/PremiumDropdown";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ToggleSwitch } from "../SettingsControls";

export function ProfilePanel() {
  const { settings, updateProfile, pushToast, setActiveNav } = useStudio();
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateProfile({ avatarUrl: reader.result });
        pushToast("Profile photo updated", file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw || newPw.length < 6) {
      pushToast("Password check", "Enter current password and at least 6 characters.");
      return;
    }
    if (newPw !== confirmPw) {
      pushToast("Password mismatch", "New password and confirmation do not match.");
      return;
    }
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    pushToast("Password updated", "Your account password has been changed.");
  };

  return (
    <div className="space-y-5">
      {/* Personal Information & Profile Photo */}
      <section className="glass-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
          <div className="flex items-center gap-4">
            <AvatarBadge
              avatarId="owner"
              size={72}
              ringColor="var(--accent)"
              className="shrink-0"
            />
            <div>
              <div className="text-[18px] font-semibold text-[var(--ink)]">
                {settings.profile.displayName || "Code XR"}
              </div>
              <div className="text-[12.5px] text-[var(--muted)]">
                @{settings.profile.username || "codexr_studio"} ·{" "}
                {settings.profile.role || "Owner"}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium text-[var(--ink)] hover:bg-white"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>{settings.profile.avatarUrl ? "Change photo" : "Upload photo"}</span>
            </button>
            {settings.profile.avatarUrl !== "removed" && (
              <button
                type="button"
                onClick={() => {
                  updateProfile({ avatarUrl: "removed" });
                  pushToast("Profile photo removed", "Switched to initials avatar.");
                }}
                className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium text-[var(--red)] hover:bg-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
              Full name
            </span>
            <input
              type="text"
              value={settings.profile.displayName}
              onChange={(e) => updateProfile({ displayName: e.target.value })}
              className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
              Username
            </span>
            <input
              type="text"
              value={settings.profile.username}
              onChange={(e) => updateProfile({ username: e.target.value })}
              className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
              Email address
            </span>
            <input
              type="email"
              value={settings.profile.email}
              onChange={(e) => updateProfile({ email: e.target.value })}
              className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
              Phone number
            </span>
            <input
              type="tel"
              value={settings.profile.phone}
              onChange={(e) => updateProfile({ phone: e.target.value })}
              className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
              Workspace name
            </span>
            <input
              type="text"
              value={settings.profile.workspaceName}
              onChange={(e) => updateProfile({ workspaceName: e.target.value })}
              className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
              Role
            </span>
            <input
              type="text"
              value={settings.profile.role}
              onChange={(e) => updateProfile({ role: e.target.value })}
              className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
              Dashboard greeting prefix
            </span>
            <input
              type="text"
              value={settings.profile.greetingPrefix}
              onChange={(e) => updateProfile({ greetingPrefix: e.target.value })}
              className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>
      </section>

      {/* Change Password */}
      <section className="glass-card p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <KeyRound className="h-4 w-4 text-[var(--accent)]" />
          <div>
            <h2 className="text-[17px] font-semibold text-[var(--ink)]">
              Change Password
            </h2>
            <p className="text-[12px] text-[var(--muted)]">
              Update your personal account password
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordUpdate} className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <input
            type="password"
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
            placeholder="Current password"
            className="glass-inset rounded-[16px] px-4 py-2.5 text-[13.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          />
          <input
            type="password"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            placeholder="New password"
            className="glass-inset rounded-[16px] px-4 py-2.5 text-[13.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          />
          <div className="flex gap-2">
            <input
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              placeholder="Confirm new"
              className="glass-inset min-w-0 flex-1 rounded-[16px] px-4 py-2.5 text-[13.5px] text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              data-btn="accent"
              className="cursor-pointer rounded-[16px] px-4 py-2.5 text-[13px] font-semibold text-white shadow-xs"
              style={{ backgroundColor: "var(--accent)" }}
            >
              Update
            </button>
          </div>
        </form>
      </section>

      {/* Account Information & Logout */}
      <section className="glass-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[var(--green)]" />
            <div>
              <h2 className="text-[17px] font-semibold text-[var(--ink)]">
                Account Information
              </h2>
              <p className="text-[12px] text-[var(--muted)]">
                Workspace membership and session controls
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold text-[var(--red)] hover:bg-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>

          <ConfirmDialog
            open={logoutConfirmOpen}
            onClose={() => setLogoutConfirmOpen(false)}
            onConfirm={() => {
              pushToast("Signed out preview", "Session cleared. Returned to Dashboard.");
              setActiveNav("dashboard");
            }}
            variant="danger"
            title="Sign out of studio?"
            description="Your unsaved session drafts will close and you will return to the workspace overview."
            confirmLabel="Sign out"
            icon={<LogOut className="h-5 w-5" data-no-icon-override="true" />}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Account ID", value: settings.profile.accountId },
            { label: "Plan", value: settings.profile.plan },
            { label: "Member since", value: settings.profile.memberSince },
            { label: "Status", value: "Active" },
          ].map((item) => (
            <div key={item.label} className="glass-inset rounded-[16px] p-3.5">
              <div className="text-[11px] font-medium text-[var(--muted)]">
                {item.label}
              </div>
              <div className="mt-1 text-[14px] font-semibold text-[var(--ink)]">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function NotificationsPanel() {
  const { settings, updateNotifications, pushToast } = useStudio();
  const n = settings.notifications;

  const toggles: Array<{
    key: Exclude<keyof typeof n, "frequency">;
    title: string;
    subtitle: string;
  }> = [
    {
      key: "emailAlerts",
      title: "Email Notifications",
      subtitle: "Receive important studio updates and invoice summaries via email",
    },
    {
      key: "inAppAlerts",
      title: "In-App Notifications",
      subtitle: "Show live unread badges and alert cards inside the workspace",
    },
    {
      key: "pushAlerts",
      title: "Push Notifications",
      subtitle: "Send desktop browser notifications when mentions arrive",
    },
    {
      key: "soundEnabled",
      title: "Sound Notifications",
      subtitle: "Play a subtle chime for incoming alerts and timer milestones",
    },
    {
      key: "taskAlerts",
      title: "Task Notifications",
      subtitle: "Notify when tasks are assigned, completed or nearing due date",
    },
    {
      key: "reminderAlerts",
      title: "Reminder Notifications",
      subtitle: "Upcoming meeting and client call reminders",
    },
    {
      key: "systemAlerts",
      title: "System Notifications",
      subtitle: "Software updates, billing receipts and workspace maintenance",
    },
  ];

  return (
    <section className="glass-card divide-y divide-[var(--line)] p-6">
      {toggles.map((item) => (
        <div
          key={item.key}
          className="flex items-center justify-between gap-4 py-4 first:pt-0"
        >
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              {item.title}
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              {item.subtitle}
            </div>
          </div>
          <ToggleSwitch
            checked={n[item.key]}
            onChange={(val) => {
              updateNotifications({ [item.key]: val });
              if (
                item.key === "pushAlerts" &&
                val &&
                typeof window !== "undefined" &&
                "Notification" in window &&
                Notification.permission === "default"
              ) {
                void Notification.requestPermission();
              }
              pushToast(item.title, val ? "Enabled" : "Muted");
            }}
            label={item.title}
          />
        </div>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Notification Frequency
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Control how often non-urgent digests are delivered
          </div>
        </div>
        <PremiumDropdown<"instant" | "daily" | "weekly">
          size="sm"
          value={n.frequency}
          onChange={(frequency) => updateNotifications({ frequency })}
          options={[
            { value: "instant", label: "Instant" },
            { value: "daily", label: "Daily Summary" },
            { value: "weekly", label: "Weekly Summary" },
          ]}
        />
      </div>
    </section>
  );
}
