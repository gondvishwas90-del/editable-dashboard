"use client";

import { useCallback, useMemo, useState } from "react";

interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

/**
 * Tracks local draft edits with multi-step Undo / Redo and Discard,
 * automatically syncing when upstream saved settings change.
 */
export function useDraftHistory<T>(savedValue: T, maxHistory = 40) {
  const savedKey = useMemo(() => JSON.stringify(savedValue), [savedValue]);
  const [prevSavedKey, setPrevSavedKey] = useState(savedKey);
  const [history, setHistory] = useState<HistoryState<T>>({
    past: [],
    present: savedValue,
    future: [],
  });

  if (savedKey !== prevSavedKey) {
    setPrevSavedKey(savedKey);
    setHistory({ past: [], present: savedValue, future: [] });
  }

  const setDraft = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setHistory((curr) => {
        const next =
          typeof updater === "function"
            ? (updater as (prev: T) => T)(curr.present)
            : updater;
        if (JSON.stringify(next) === JSON.stringify(curr.present)) {
          return curr;
        }
        const nextPast =
          curr.past.length >= maxHistory
            ? [...curr.past.slice(curr.past.length - maxHistory + 1), curr.present]
            : [...curr.past, curr.present];
        return {
          past: nextPast,
          present: next,
          future: [],
        };
      });
    },
    [maxHistory]
  );

  const undo = useCallback(() => {
    setHistory((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      return {
        past: curr.past.slice(0, -1),
        present: previous,
        future: [curr.present, ...curr.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((curr) => {
      if (curr.future.length === 0) return curr;
      const [next, ...rest] = curr.future;
      return {
        past: [...curr.past, curr.present],
        present: next,
        future: rest,
      };
    });
  }, []);

  const discard = useCallback(() => {
    setHistory({ past: [], present: savedValue, future: [] });
  }, [savedValue]);

  const hasChanges = useMemo(
    () => JSON.stringify(history.present) !== savedKey,
    [history.present, savedKey]
  );

  return {
    draft: history.present,
    setDraft,
    undo,
    redo,
    discard,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    hasChanges,
  };
}
