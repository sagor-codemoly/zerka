import Link from "next/link";
import { notFound } from "next/navigation";
import { getMyClient } from "@/lib/actions/clients";
import { listTreatmentsForClient } from "@/lib/actions/treatments";
import { GroupedListContainer } from "@/components/ios/GroupedList";
import { ClientTabs } from "@/components/client/ClientTabs";
import { DownloadClientCardButton } from "@/components/client/DownloadClientCardButton";

export default async function ClientLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const [client, treatments, consultations] = await Promise.all([
    getMyClient(clientId),
    listTreatmentsForClient(clientId, { consultations: false }),
    listTreatmentsForClient(clientId, { consultations: true }),
  ]);
  if (!client) notFound();

  return (
    <GroupedListContainer>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ios-label">
            {client.firstName} {client.lastName}
          </h1>
          <p className="text-sm text-ios-secondaryLabel">
            {client.phone || client.email || "—"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DownloadClientCardButton
            client={client}
            treatments={treatments}
            consultations={consultations}
          />
          <Link
            href={`/treatments/new?client=${clientId}`}
            className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
          >
            Ny behandling
          </Link>
        </div>
      </div>

      <ClientTabs clientId={clientId} />
      {children}
    </GroupedListContainer>
  );
}
