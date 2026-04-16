import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-ios-groupedBg p-4">
      <LanguageSwitcher variant="corner" />
      <div className="w-full max-w-[420px] rounded-2xl bg-ios-cellBg p-6 shadow-sm">
        {children}
      </div>
    </main>
  );
}
