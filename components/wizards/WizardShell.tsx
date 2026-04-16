"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type WizardStep = {
  id: string;
  title: string;
  /** returns true when the current state allows the user to advance */
  canAdvance: () => boolean;
  render: () => React.ReactNode;
};

type Props = {
  title: string;
  steps: WizardStep[];
  onFinalize: () => Promise<void> | void;
  finalizeLabel?: string;
  finalizeDisabled?: boolean;
  onExit?: () => void;
  /** optional controlled step (for testing) */
  initialStep?: number;
};

export function WizardShell({
  title,
  steps,
  onFinalize,
  finalizeLabel = "Slutför",
  finalizeDisabled = false,
  onExit,
  initialStep = 0,
}: Props) {
  const [idx, setIdx] = React.useState(initialStep);
  const [submitting, setSubmitting] = React.useState(false);

  const step = steps[idx];
  const isLast = idx === steps.length - 1;
  const canAdvance = step.canAdvance();

  const next = () => {
    if (!canAdvance) return;
    setIdx((i) => Math.min(i + 1, steps.length - 1));
  };

  const prev = () => {
    if (idx === 0) {
      onExit?.();
      return;
    }
    setIdx((i) => Math.max(i - 1, 0));
  };

  const finalize = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onFinalize();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-ios-groupedBg">
      <div className="sticky top-0 z-10 border-b border-ios-separator bg-ios-cellBg/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[640px] items-center justify-between px-4">
          <button
            type="button"
            onClick={prev}
            className="flex items-center gap-1 text-sm text-primary"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{idx === 0 ? "Avbryt" : "Tillbaka"}</span>
          </button>
          <div className="text-[17px] font-semibold">{title}</div>
          <div className="w-16 text-right text-xs text-ios-secondaryLabel">
            {idx + 1}/{steps.length}
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-[640px] gap-1 px-4 pb-3">
          {steps.map((s, i) => (
            <span
              key={s.id}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                i <= idx ? "bg-primary" : "bg-ios-separator"
              )}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[640px] flex-1 p-4 pb-32">
        <h2 className="ios-section-header">{step.title}</h2>
        <div className="space-y-4">{step.render()}</div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-ios-separator bg-ios-cellBg/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[640px] items-center gap-3 px-4 py-3">
          {isLast ? (
            <Button
              type="button"
              onClick={finalize}
              disabled={submitting || finalizeDisabled}
              className="w-full"
            >
              {submitting ? "Sparar …" : finalizeLabel}
            </Button>
          ) : (
            <Button
              type="button"
              onClick={next}
              disabled={!canAdvance}
              className="w-full"
            >
              Nästa
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
