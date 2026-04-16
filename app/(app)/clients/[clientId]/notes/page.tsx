import { notFound } from "next/navigation";
import { getMyClient } from "@/lib/actions/clients";

export default async function Page({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const client = await getMyClient(clientId);
  if (!client) notFound();
  return (
    <div className="rounded-xl bg-ios-cellBg p-4 text-sm">
      {client.notes ? (
        <p className="whitespace-pre-wrap leading-relaxed">{client.notes}</p>
      ) : (
        <p className="text-ios-secondaryLabel">Inga anteckningar ännu.</p>
      )}
    </div>
  );
}
