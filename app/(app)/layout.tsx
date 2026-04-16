import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireSession } from "@/lib/auth/requireRole";
import { isAdminRole } from "@/types/role";
import { UserRound, ShieldCheck } from "lucide-react";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  const t = await getTranslations("common");
  const isAdmin = isAdminRole(session.user.role);

  return (
    <div className="min-h-screen bg-ios-groupedBg">
      <header className="sticky top-0 z-10 border-b border-ios-separator bg-ios-cellBg/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[640px] items-center justify-between px-4">
          <Link href="/home" className="text-[17px] font-semibold">
            {t("appName")}
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher variant="header" />
            {isAdmin ? (
              <Link
                href="/admin"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-ios-label"
                aria-label="Admin"
              >
                <ShieldCheck className="h-5 w-5" />
              </Link>
            ) : null}
            <Link
              href="/profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-ios-label"
              aria-label="Profile"
            >
              <UserRound className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
