"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { setLocaleAction } from "@/lib/actions/session";
import { useTheme } from "@/components/theme/ThemeProvider";
import {
  GroupedListContainer,
  GroupedListSection,
  GroupedListItem,
} from "@/components/ios/GroupedList";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AppearancePage() {
  const t = useTranslations();
  const locale = useLocale();
  const { theme, setTheme } = useTheme();
  const [pending, startTransition] = useTransition();

  return (
    <GroupedListContainer>
      <GroupedListSection title={t("home.items.theme").toUpperCase()}>
        {(["light", "dark", "system"] as const).map((k) => (
          <button
            type="button"
            key={k}
            onClick={() => setTheme(k)}
            className="ios-cell-button block w-full text-start"
          >
            <GroupedListItem
              title={t(`theme.${k}`)}
              trailing={
                theme === k ? <Check className="h-5 w-5 text-ios-tint" /> : null
              }
            />
          </button>
        ))}
      </GroupedListSection>

      <GroupedListSection title={t("home.items.language").toUpperCase()}>
        {(["sv", "en"] as const).map((k) => (
          <button
            key={k}
            type="button"
            disabled={pending}
            onClick={() => {
              startTransition(async () => {
                const fd = new FormData();
                fd.set("locale", k);
                await setLocaleAction(fd);
                window.location.reload();
              });
            }}
            className={cn(
              "ios-cell-button block w-full text-start",
              pending && "opacity-60"
            )}
          >
            <GroupedListItem
              title={t(`language.${k}`)}
              trailing={
                locale === k ? <Check className="h-5 w-5 text-ios-tint" /> : null
              }
            />
          </button>
        ))}
      </GroupedListSection>
    </GroupedListContainer>
  );
}
