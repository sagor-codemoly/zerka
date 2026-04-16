"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { slug: "info", label: "Info" },
  { slug: "treatments", label: "Behandlingar" },
  { slug: "consultations", label: "Konsultationer" },
  { slug: "log", label: "Händelselogg" },
  { slug: "notes", label: "Kommentarer" },
];

export function ClientTabs({ clientId }: { clientId: string }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto rounded-lg bg-muted p-1">
      {TABS.map((t) => {
        const href = `/clients/${clientId}/${t.slug}`;
        const active = pathname.startsWith(href);
        return (
          <Link
            key={t.slug}
            href={href}
            className={cn(
              "whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium",
              active
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground"
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
