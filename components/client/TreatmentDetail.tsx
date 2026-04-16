"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { ClientDTO } from "@/lib/actions/clients";
import type { TreatmentDTO } from "@/lib/actions/treatments";
import { deleteTreatment } from "@/lib/actions/treatments";
import { Button } from "@/components/ui/button";
import { generateTreatmentPdf } from "@/lib/pdf/treatmentPdf";
import { shareTreatmentPdfViaMailto } from "@/lib/pdf/share";
import { AFTERCARE_ITEMS } from "@/lib/constants/aftercare";
import { CONTRAINDICATION_QUESTIONS } from "@/lib/constants/contraindications";
import type { TreatmentFormState } from "@/components/wizards/treatment/types";

type Props = {
  client: ClientDTO;
  treatment: TreatmentDTO;
};

export function TreatmentDetail({ client, treatment }: Props) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  const form = toFormState(treatment);
  const isConsultation = treatment.isConsultation;

  const downloadPdf = async () => {
    setBusy(true);
    try {
      const blob = await generateTreatmentPdf({ form, isConsultation });
      const a = document.createElement("a");
      const url = URL.createObjectURL(blob);
      a.href = url;
      a.download = `zerka-behandling-${form.date}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm("Ta bort behandling?")) return;
    await deleteTreatment(treatment.id);
    router.push(`/clients/${client.id}/treatments`);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-ios-cellBg p-4">
        <div className="text-lg font-semibold">{treatment.treatmentType}</div>
        <div className="text-sm text-ios-secondaryLabel">
          {treatment.date.slice(0, 10)} · {treatment.practitionerName || "—"}
        </div>
      </div>

      <Section title="Klinik">
        <Row label="Klinik">{treatment.clinicName || "—"}</Row>
        {treatment.clinicOrgNumber ? (
          <Row label="Org.nr">{treatment.clinicOrgNumber}</Row>
        ) : null}
      </Section>

      <Section title="Behandling">
        <Row label="Hudtyp">{treatment.skinType || "—"}</Row>
        <Row label="Område">{treatment.treatmentArea.join(", ") || "—"}</Row>
        <Row label="Våglängder">{treatment.wavelengths.join(", ") || "—"}</Row>
        {!isConsultation && treatment.settings.pulseCount !== null ? (
          <Row label="Antal pulser">{treatment.settings.pulseCount}</Row>
        ) : null}
        {!isConsultation ? (
          <Row label="Kylning">{treatment.settings.cooling ? "Ja" : "Nej"}</Row>
        ) : null}
      </Section>

      {!isConsultation && treatment.settings.rows.length ? (
        <Section title="Parametrar">
          {treatment.settings.rows.map((r) => (
            <Row key={r.key} label={r.key}>
              Rek: {r.recommended || "—"} · Fakt: {r.actual || "—"}
            </Row>
          ))}
          {treatment.settings.pulseWidth.value !== null ? (
            <Row label="Pulsbredd">
              {treatment.settings.pulseWidth.value}{" "}
              {treatment.settings.pulseWidth.unit}
            </Row>
          ) : null}
        </Section>
      ) : null}

      {treatment.preAssessment.contraindications.length ? (
        <Section title="Kontraindikationer">
          <Row label="Markerade">
            {treatment.preAssessment.contraindications
              .map(
                (id) =>
                  CONTRAINDICATION_QUESTIONS.find((q) => q.id === id)?.label ??
                  id
              )
              .join(", ")}
          </Row>
        </Section>
      ) : null}

      {treatment.photos.before.length || treatment.photos.after.length ? (
        <Section title="Foton">
          {treatment.photos.before.length ? (
            <>
              <div className="text-xs text-ios-secondaryLabel">Före</div>
              <PhotoGrid photos={treatment.photos.before} />
            </>
          ) : null}
          {treatment.photos.after.length ? (
            <>
              <div className="mt-3 text-xs text-ios-secondaryLabel">Efter</div>
              <PhotoGrid photos={treatment.photos.after} />
            </>
          ) : null}
        </Section>
      ) : null}

      {treatment.aftercare.items.some(Boolean) ||
      treatment.aftercare.notes ? (
        <Section title="Eftervård">
          {treatment.aftercare.items.map((on, idx) =>
            on ? (
              <div key={idx} className="text-sm">
                • {AFTERCARE_ITEMS[idx]}
              </div>
            ) : null
          )}
          {treatment.aftercare.notes ? (
            <div className="mt-2 text-sm text-ios-secondaryLabel">
              {treatment.aftercare.notes}
            </div>
          ) : null}
        </Section>
      ) : null}

      {treatment.signature ? (
        <Section title="Signatur">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={treatment.signature}
            alt="Signatur"
            className="h-24 rounded-lg border border-border bg-white object-contain p-2"
          />
        </Section>
      ) : null}

      <div className="flex flex-col gap-2">
        <Button onClick={downloadPdf} disabled={busy}>
          {busy ? "Förbereder …" : "Ladda ner PDF"}
        </Button>
        <Button
          variant="outline"
          onClick={() => shareTreatmentPdfViaMailto({ form, isConsultation })}
        >
          Dela via e-post
        </Button>
        <Button variant="destructive" onClick={remove}>
          Ta bort behandling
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

function PhotoGrid({
  photos,
}: {
  photos: { url: string; publicId: string }[];
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {photos.map((p) => (
        <a
          key={p.publicId}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className="relative block aspect-square overflow-hidden rounded-lg border border-border"
        >
          <Image
            src={p.url}
            alt=""
            fill
            sizes="180px"
            className="object-cover"
          />
        </a>
      ))}
    </div>
  );
}

function toFormState(t: TreatmentDTO): TreatmentFormState {
  return {
    clientId: t.clientId,
    date: t.date.slice(0, 10),
    treatmentType: t.treatmentType,
    treatmentArea: t.treatmentArea,
    skinType: t.skinType,
    contraindications: t.preAssessment.contraindications,
    medicationNotes: t.preAssessment.medicationNotes,
    infoChecks: t.preAssessment.infoChecks,
    riskApproved: t.preAssessment.riskApproved,
    photoConsent: t.preAssessment.photoConsent,
    clinicName: t.clinicName,
    clinicOrgNumber: t.clinicOrgNumber,
    clinicNotes: t.clinicNotes,
    signature: t.signature,
    practitionerName: t.practitionerName,
    treatmentOccasion: t.settings.treatmentOccasion,
    machineId: t.settings.machineId,
    wavelengths: t.wavelengths,
    pulseCount: t.settings.pulseCount,
    cooling: t.settings.cooling,
    rows: t.settings.rows,
    pulseWidth: t.settings.pulseWidth,
    photosBefore: t.photos.before.map((p) => ({
      url: p.url,
      publicId: p.publicId,
      takenAt: new Date().toISOString(),
    })),
    photosAfter: t.photos.after.map((p) => ({
      url: p.url,
      publicId: p.publicId,
      takenAt: new Date().toISOString(),
    })),
    aftercareItems: t.aftercare.items,
    aftercareNotes: t.aftercare.notes,
  };
}
