"use client";

import { useEffect } from "react";

interface ShortcutHandlers {
  onCommandPalette: () => void;
  onToggleSidebar: () => void;
  onEscape: () => void;
}

export function useKeyboardShortcuts({
  onCommandPalette,
  onToggleSidebar,
  onEscape,
}: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onCommandPalette();
        return;
      }

      if (event.key === "Escape") {
        onEscape();
        return;
      }

      if (!isEditable && event.key === "[" && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        onToggleSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCommandPalette, onToggleSidebar, onEscape]);
}
