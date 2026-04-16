import Link from "next/link";
import { requireRole } from "@/lib/auth/requireRole";
import { isSuperadminRole } from "@/types/role";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole(["admin", "superadmin"]);
  const isSuperadmin = isSuperadminRole(session.user.role);

  return (
    <div className="min-h-screen bg-ios-groupedBg">
      <header className="sticky top-0 z-10 border-b border-ios-separator bg-ios-cellBg/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[1100px] items-center gap-3 px-4">
          <Link href="/home" className="shrink-0 text-[17px] font-semibold">
            Zerka · Admin
          </Link>
          <nav className="ml-auto flex items-center gap-4 overflow-x-auto whitespace-nowrap text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <LanguageSwitcher variant="header" />
            <Link href="/admin/users" className="text-ios-label hover:text-primary">
              Users
            </Link>
            {isSuperadmin ? (
              <Link
                href="/admin/admins"
                className="text-ios-label hover:text-primary"
              >
                Admins
              </Link>
            ) : null}
            <Link href="/home" className="text-ios-secondaryLabel hover:text-primary">
              Back to app
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1100px] p-4">{children}</main>
    </div>
  );
}
