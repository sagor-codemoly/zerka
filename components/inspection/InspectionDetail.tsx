"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type InspectionDTO,
  deleteInspection,
} from "@/lib/actions/inspections";
import {
  UNPACK_CHECKLIST,
  SAFETY_CHECKLIST,
  FUNCTIONALITY_CHECKLIST,
  INSPECTION_RESULTS,
  USE_DECISIONS,
} from "@/lib/constants/inspection";
import { Button } from "@/components/ui/button";
import { generateDeliveryInspectionPdf } from "@/lib/pdf/deliveryInspectionPdf";

export function InspectionDetail({ inspection }: { inspection: InspectionDTO }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  const deliveryLabel =
    INSPECTION_RESULTS.find((r) => r.value === inspection.deliveryResult)?.label ??
    "—";
  const functionLabel =
    INSPECTION_RESULTS.find((r) => r.value === inspection.functionResult)?.label ??
    "—";
  const useLabel =
    USE_DECISIONS.find((r) => r.value === inspection.useDecision)?.label ?? "—";

  const downloadPdf = () => {
    setBusy(true);
    try {
      const blob = generateDeliveryInspectionPdf(inspection);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `zerka-leveranskontroll-${inspection.basicInfo.date || inspection.createdAt.slice(0, 10)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm("Ta bort kontroll?")) return;
    await deleteInspection(inspection.id);
    router.push("/inspections/delivery");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-ios-cellBg p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold">
              {[inspection.basicInfo.manufacturer, inspection.basicInfo.model]
                .filter(Boolean)
                .join(" ") || "Kontroll"}
            </div>
            <div className="text-sm text-ios-secondaryLabel">
              {inspection.basicInfo.date} · {inspection.basicInfo.clinic || "—"}
            </div>
          </div>
          {inspection.isDraft ? (
            <span className="rounded-full bg-muted px-3 py-1 text-xs">
              Utkast
            </span>
          ) : null}
        </div>
      </div>

      {inspection.isDraft ? (
        <div className="rounded-xl bg-ios-cellBg p-4 text-center">
          <p className="text-sm text-ios-secondaryLabel">
            Denna kontroll är ett utkast. Du kan fortsätta där du slutade.
          </p>
          <Button asChild className="mt-3">
            <Link href={`/inspections/delivery/new?id=${inspection.id}`}>
              Fortsätt
            </Link>
          </Button>
        </div>
      ) : null}

      <Section title="Grunduppgifter">
        <Row label="Klinik">{inspection.basicInfo.clinic || "—"}</Row>
        <Row label="Utförd av">{inspection.basicInfo.performedBy || "—"}</Row>
        <Row label="Serienr">{inspection.basicInfo.serial || "—"}</Row>
        <Row label="Våglängder">
          {inspection.basicInfo.wavelengths.join(", ") || "—"}
        </Row>
      </Section>

      <ChecklistSection
        title="Uppackning & kontroll"
        items={UNPACK_CHECKLIST}
        values={inspection.steps.unpack}
      />
      <ChecklistSection
        title="Säkerhetstest"
        items={SAFETY_CHECKLIST}
        values={inspection.steps.safety}
      />
      <ChecklistSection
        title="Funktionstest"
        items={FUNCTIONALITY_CHECKLIST}
        values={inspection.steps.functionality}
      />

      <Section title="Resultat">
        <Row label="Leveranskontroll">{deliveryLabel}</Row>
        <Row label="Funktionskontroll">{functionLabel}</Row>
        <Row label="Beslut om användning">{useLabel}</Row>
        {inspection.finalNotes ? (
          <div className="mt-2 whitespace-pre-wrap text-sm text-ios-secondaryLabel">
            {inspection.finalNotes}
          </div>
        ) : null}
      </Section>

      <div className="flex flex-col gap-2">
        <Button onClick={downloadPdf} disabled={busy}>
          {busy ? "Förbereder …" : "Ladda ner PDF"}
        </Button>
        <Button variant="destructive" onClick={remove}>
          Ta bort kontroll
        </Button>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="ios-section-header">{title}</h2>
      <div className="space-y-2 rounded-xl bg-ios-cellBg p-4">{children}</div>
    </section>
  );
}

function ChecklistSection({
  title,
  items,
  values,
}: {
  title: string;
  items: readonly { id: string; label: string }[];
  values: Record<string, boolean>;
}) {
  return (
    <Section title={title}>
      {items.map((it) => {
        const on = !!values[it.id];
        return (
          <div
            key={it.id}
            className="flex justify-between gap-3 border-b border-ios-separator pb-2 last:border-0"
          >
            <span className="text-sm">{it.label}</span>
            <span
              className={
                on ? "text-sm text-primary" : "text-sm text-ios-secondaryLabel"
              }
            >
              {on ? "✓" : "—"}
            </span>
          </div>
        );
      })}
    </Section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-ios-separator pb-2 last:border-0">
      <span className="text-sm text-ios-secondaryLabel">{label}</span>
      <span className="text-right text-sm text-ios-label">{children}</span>
    </div>
  );
}
