import { notFound } from "next/navigation";
import { getTreatment } from "@/lib/actions/treatments";
import { getMyClient } from "@/lib/actions/clients";
import { TreatmentDetail } from "@/components/client/TreatmentDetail";

export default async function Page({
  params,
}: {
  params: Promise<{ clientId: string; treatmentId: string }>;
}) {
  const { clientId, treatmentId } = await params;
  const [client, treatment] = await Promise.all([
    getMyClient(clientId),
    getTreatment(treatmentId),
  ]);
  if (!client || !treatment || String(treatment.clientId) !== clientId) {
    notFound();
  }
  return <TreatmentDetail client={client} treatment={treatment} />;
}
