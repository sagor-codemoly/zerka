import { notFound } from "next/navigation";
import { getMyClient } from "@/lib/actions/clients";
import { ClientInfoEditor } from "@/components/client/ClientInfoEditor";

export default async function Page({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const client = await getMyClient(clientId);
  if (!client) notFound();
  return <ClientInfoEditor client={client} />;
}
