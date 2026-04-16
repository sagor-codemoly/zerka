import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminUserDetail } from "@/lib/actions/admin";
import { ChevronLeft } from "lucide-react";

export default async function Page({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const data = await getAdminUserDetail(userId);
  if (!data) notFound();
  const { user, consent } = data;

  return (
    <div className="space-y-5">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1 text-sm text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Tillbaka till användare
      </Link>

      <div className="rounded-xl bg-card p-5 shadow-sm">
        <div className="text-xl font-semibold">
          {user.firstName} {user.lastName}
        </div>
        <div className="text-sm text-ios-secondaryLabel">{user.email}</div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Panel title="Företagsinfo">
          <Row label="Företag">{user.companyName || "—"}</Row>
          <Row label="Org.nummer">{user.orgNumber || "—"}</Row>
          <Row label="Telefon">{user.phone || "—"}</Row>
          <Row label="Adress">
            {[user.address, user.city].filter(Boolean).join(", ") || "—"}
          </Row>
          <Row label="Klinik">{user.clinicName || "—"}</Row>
          <Row label="Ansvarig">{user.managerName || "—"}</Row>
        </Panel>
        <Panel title="Konto">
          <Row label="Användar-ID">
            <code className="text-xs">{user.userId}</code>
          </Row>
          <Row label="Roll">{user.role}</Row>
          <Row label="Registrerad">
            {user.createdAt ? user.createdAt.slice(0, 10) : "—"}
          </Row>
        </Panel>

        <Panel title="GDPR">
          {consent ? (
            <>
              <Row label="Version">{consent.consentVersion}</Row>
              <Row label="Samtyckt">
                {new Date(consent.consentedAt).toLocaleString("sv-SE")}
              </Row>
            </>
          ) : (
            <div className="text-sm text-ios-secondaryLabel">
              Inget samtycke registrerat.
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl bg-card p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold uppercase text-ios-secondaryLabel">
        {title}
      </h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-3 border-b border-border pb-2 last:border-0">
      <span className="text-sm text-ios-secondaryLabel">{label}</span>
      <span className="text-right text-sm text-ios-label">{children}</span>
    </div>
  );
}
