import Link from "next/link";
import { listTreatmentsForClient } from "@/lib/actions/treatments";
import { Chevron } from "@/components/ios/Chevron";

export default async function Page({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const treatments = await listTreatmentsForClient(clientId, {
    consultations: false,
  });

  if (treatments.length === 0) {
    return (
      <div className="rounded-xl bg-ios-cellBg p-6 text-center text-sm text-ios-secondaryLabel">
        Inga behandlingar ännu.
      </div>
    );
  }

  return (
    <div className="ios-group">
      {treatments.map((t) => (
        <Link
          key={t.id}
          href={`/clients/${clientId}/treatments/${t.id}`}
          className="ios-cell ios-cell-button block"
        >
          <div className="flex-1">
            <div className="ios-cell-title">{t.treatmentType}</div>
            <div className="ios-cell-subtitle">
              {t.date.slice(0, 10)} · {t.practitionerName || "—"}
            </div>
          </div>
          <Chevron />
        </Link>
      ))}
    </div>
  );
}
