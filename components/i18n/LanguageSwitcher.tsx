"use client";

import { useLocale } from "next-intl";
import { useTransition } from "react";
import { Globe } from "lucide-react";
import { setLocaleAction } from "@/lib/actions/session";
import { LOCALES, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type Variant = "header" | "corner";

export function LanguageSwitcher({
  variant = "header",
  className,
}: {
  variant?: Variant;
  className?: string;
}) {
  const locale = useLocale() as Locale;
  const [pending, startTransition] = useTransition();

  const currentIndex = LOCALES.indexOf(locale);
  const nextLocale: Locale =
    LOCALES[(currentIndex + 1) % LOCALES.length] ?? LOCALES[0];

  const handleClick = () => {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("locale", nextLocale);
      await setLocaleAction(fd);
      window.location.reload();
    });
  };

  const label = locale.toUpperCase();
  const ariaLabel = `Switch language to ${nextLocale.toUpperCase()}`;

  const baseClasses =
    "inline-flex items-center justify-center gap-1 rounded-full bg-muted text-ios-label text-[12px] font-semibold tracking-wide transition-colors active:bg-ios-separator/60";

  if (variant === "corner") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-label={ariaLabel}
        className={cn(
          baseClasses,
          "fixed right-4 top-4 z-20 h-10 min-w-[56px] px-3 shadow-sm",
          pending && "opacity-60",
          className
        )}
      >
        <Globe className="h-4 w-4" aria-hidden />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label={ariaLabel}
      className={cn(
        baseClasses,
        "h-9 min-w-[52px] px-2.5",
        pending && "opacity-60",
        className
      )}
    >
      <Globe className="h-4 w-4" aria-hidden />
      <span>{label}</span>
    </button>
  );
}
