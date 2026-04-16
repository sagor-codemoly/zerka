"use client";

import * as React from "react";

/**
 * Persist a wizard draft to localStorage. Does not persist blobs — callers
 * should keep uploaded photos as Cloudinary references and never store File objects.
 */
export function useWizardDraft<T>(key: string, value: T, loadedHandler: (v: T) => void) {
  // load once on mount
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw) as T;
      loadedHandler(parsed);
    } catch {
      // ignore parse errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // debounced persist
  React.useEffect(() => {
    const h = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // quota / serialization; swallow
      }
    }, 500);
    return () => clearTimeout(h);
  }, [key, value]);

  return React.useCallback(() => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* noop */
    }
  }, [key]);
}
