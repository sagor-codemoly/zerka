import Link from "next/link";
import { listTreatmentsForClient } from "@/lib/actions/treatments";
import { Chevron } from "@/components/ios/Chevron";

export default async function Page({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const [treatments, consultations] = await Promise.all([
    listTreatmentsForClient(clientId, { consultations: false }),
    listTreatmentsForClient(clientId, { consultations: true }),
  ]);
  const all = [...treatments, ...consultations].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  if (all.length === 0) {
    return (
      <div className="rounded-xl bg-ios-cellBg p-6 text-center text-sm text-ios-secondaryLabel">
        Inga händelser ännu.
      </div>
    );
  }
  return (
    <div className="ios-group">
      {all.map((t) => (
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
