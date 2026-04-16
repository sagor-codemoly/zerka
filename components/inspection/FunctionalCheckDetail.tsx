"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  deleteFunctionalCheck,
  type FunctionalCheckDTO,
} from "@/lib/actions/functionalChecks";
import {
  FUNCTIONAL_CHECK_QUESTIONS,
  FUNCTIONAL_CHECK_OVERALL_RESULTS,
  FUNCTIONAL_CHECK_REASONS,
} from "@/lib/constants/inspection";
import { Button } from "@/components/ui/button";
import { generateFunctionalCheckPdf } from "@/lib/pdf/functionalCheckPdf";

export function FunctionalCheckDetail({ fc }: { fc: FunctionalCheckDTO }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  const resultLabel =
    FUNCTIONAL_CHECK_OVERALL_RESULTS.find((r) => r.value === fc.overallResult)
      ?.label ?? "—";
  const reasonLabel =
    FUNCTIONAL_CHECK_REASONS.find((r) => r.value === fc.reason)?.label ?? "—";

  const downloadPdf = () => {
    setBusy(true);
    try {
      const blob = generateFunctionalCheckPdf(fc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `zerka-funktionskontroll-${fc.createdAt.slice(0, 10)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm("Ta bort kontroll?")) return;
    await deleteFunctionalCheck(fc.id);
    router.push("/inspections/functional");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-ios-cellBg p-4">
        <div className="text-lg font-semibold">{fc.machineName}</div>
        <div className="text-sm text-ios-secondaryLabel">
          {fc.createdAt.slice(0, 10)} · {reasonLabel}
        </div>
      </div>

      <Section title="Maskin">
        <Row label="Serienr">{fc.serialNumber || "—"}</Row>
        <Row label="Serviceprotokoll">
          {fc.serviceProtocolUploaded ? "Ja" : "Nej"}
        </Row>
      </Section>

      <Section title="Kontrollfrågor">
        {FUNCTIONAL_CHECK_QUESTIONS.map((q) => {
          const v = fc.checkData[q.id];
          const mark = v === true ? "Ja" : v === false ? "Nej" : "—";
          return (
            <div
              key={q.id}
              className="flex justify-between gap-3 border-b border-ios-separator pb-2 last:border-0"
            >
              <span className="text-sm">{q.label}</span>
              <span
                className={
                  v === true
                    ? "text-sm text-primary"
                    : v === false
                      ? "text-sm text-ios-destructive"
                      : "text-sm text-ios-secondaryLabel"
                }
              >
                {mark}
              </span>
            </div>
          );
        })}
      </Section>

      <Section title="Resultat">
        <Row label="Övergripande">{resultLabel}</Row>
        {fc.deviationNotes ? (
          <div>
            <div className="text-xs text-ios-secondaryLabel">Avvikelser</div>
            <div className="whitespace-pre-wrap text-sm">{fc.deviationNotes}</div>
          </div>
        ) : null}
        {fc.actionTaken ? (
          <div>
            <div className="text-xs text-ios-secondaryLabel">Åtgärd</div>
            <div className="whitespace-pre-wrap text-sm">{fc.actionTaken}</div>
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-ios-separator pb-2 last:border-0">
      <span className="text-sm text-ios-secondaryLabel">{label}</span>
      <span className="text-right text-sm text-ios-label">{children}</span>
    </div>
  );
}
