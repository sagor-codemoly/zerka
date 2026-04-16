"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { WizardShell, type WizardStep } from "@/components/wizards/WizardShell";
import { useWizardDraft } from "@/components/wizards/useWizardDraft";
import { emptyTreatmentForm, type TreatmentFormState } from "./types";
import { ClientPicker } from "@/components/shared/ClientPicker";
import { PhotoUploader } from "@/components/shared/PhotoUploader";
import { SignatureCanvas } from "@/components/shared/SignatureCanvas";
import { ChecklistGroup } from "@/components/shared/ChecklistGroup";
import { YesNoToggle } from "@/components/shared/YesNoToggle";
import { WavelengthMultiSelect } from "@/components/shared/WavelengthMultiSelect";
import { MultiSelectChips } from "@/components/shared/MultiSelectChips";
import { MachinePicker } from "@/components/shared/MachinePicker";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TREATMENT_TYPES } from "@/lib/constants/treatmentTypes";
import { TREATMENT_AREAS } from "@/lib/constants/treatmentAreas";
import { FITZPATRICK_TYPES } from "@/lib/constants/fitzpatrick";
import {
  CONTRAINDICATION_QUESTIONS,
  INFO_CHECKS,
} from "@/lib/constants/contraindications";
import { AFTERCARE_ITEMS } from "@/lib/constants/aftercare";
import {
  PARAMETER_ROWS,
  PULSE_COUNTS,
  PULSE_WIDTH_UNITS,
} from "@/lib/constants/parameters";
import { normalizeOrgNumber, isValidOrgNumber } from "@/lib/validators/orgNumber";
import {
  finalizeTreatment,
  getLastTreatmentForClientAndType,
  type TreatmentDraft,
} from "@/lib/actions/treatments";
import { generateTreatmentPdf } from "@/lib/pdf/treatmentPdf";
import { shareTreatmentPdfViaMailto } from "@/lib/pdf/share";

const DRAFT_KEY = "zerka:treatment-wizard";

type Props = {
  isConsultation?: boolean;
};

export function TreatmentWizard({ isConsultation = false }: Props) {
  const router = useRouter();
  const [form, setForm] = React.useState<TreatmentFormState>(() => emptyTreatmentForm());
  const [finalized, setFinalized] = React.useState<{ treatmentId: string } | null>(null);

  const patch = React.useCallback(
    <K extends keyof TreatmentFormState>(k: K, v: TreatmentFormState[K]) => {
      setForm((p) => ({ ...p, [k]: v }));
    },
    []
  );

  // Draft persistence (no photo blobs — already stored as Cloudinary refs)
  const clearDraft = useWizardDraft<TreatmentFormState>(
    DRAFT_KEY,
    form,
    (loaded) => {
      // Drop the signature on reload — see plan risk #4
      setForm({ ...loaded, signature: "" });
    }
  );

  // Pre-fill from last treatment with same type (spec 4.2)
  const lastTypeRef = React.useRef<{ clientId: string; type: string }>({
    clientId: "",
    type: "",
  });
  React.useEffect(() => {
    if (!form.clientId || !form.treatmentType) return;
    if (isConsultation) return;
    if (
      lastTypeRef.current.clientId === form.clientId &&
      lastTypeRef.current.type === form.treatmentType
    ) {
      return;
    }
    lastTypeRef.current = { clientId: form.clientId, type: form.treatmentType };
    getLastTreatmentForClientAndType(form.clientId, form.treatmentType).then(
      (prev) => {
        if (!prev) return;
        setForm((curr) => ({
          ...curr,
          // only prefill if user hasn't entered anything
          treatmentArea:
            curr.treatmentArea.length === 0
              ? prev.treatmentArea
              : curr.treatmentArea,
          wavelengths:
            curr.wavelengths.length === 0 ? prev.wavelengths : curr.wavelengths,
          machineId: curr.machineId || prev.settings.machineId || "",
          rows: curr.rows.every((r) => !r.recommended && !r.actual)
            ? prev.settings.rows.length
              ? prev.settings.rows
              : curr.rows
            : curr.rows,
        }));
      }
    );
  }, [form.clientId, form.treatmentType, isConsultation]);

  const infoAllChecked = React.useMemo(
    () => INFO_CHECKS.every((i) => form.infoChecks[i.id]),
    [form.infoChecks]
  );

  const steps: WizardStep[] = [];

  // Step 1 — select client
  steps.push({
    id: "client",
    title: "Välj kund",
    canAdvance: () => !!form.clientId,
    render: () => (
      <ClientPicker
        selectedId={form.clientId}
        onSelect={(id) => patch("clientId", id)}
      />
    ),
  });

  // Step 2 — type + skin
  steps.push({
    id: "type",
    title: "Behandlingstyp & hudtyp",
    canAdvance: () => !!form.treatmentType && !!form.skinType,
    render: () => (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Behandlingstyp</Label>
          <Select
            value={form.treatmentType}
            onValueChange={(v) => patch("treatmentType", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Välj typ" />
            </SelectTrigger>
            <SelectContent>
              {TREATMENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Behandlingsområden</Label>
          <MultiSelectChips
            options={TREATMENT_AREAS}
            value={form.treatmentArea}
            onChange={(v) => patch("treatmentArea", v)}
          />
        </div>

        <div className="space-y-2">
          <Label>Hudtyp (Fitzpatrick)</Label>
          <Select value={form.skinType} onValueChange={(v) => patch("skinType", v)}>
            <SelectTrigger>
              <SelectValue placeholder="Välj hudtyp" />
            </SelectTrigger>
            <SelectContent>
              {FITZPATRICK_TYPES.map((f) => (
                <SelectItem key={f.value} value={f.value}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    ),
  });

  // Step 3 — contraindications
  steps.push({
    id: "contra",
    title: "Kontraindikationer & information",
    canAdvance: () => infoAllChecked && form.riskApproved,
    render: () => (
      <div className="space-y-5">
        <div className="space-y-2">
          <Label>Kontraindikationer (markera vid &quot;Ja&quot;)</Label>
          <div className="overflow-hidden rounded-xl bg-ios-cellBg">
            {CONTRAINDICATION_QUESTIONS.map((q, idx) => (
              <label
                key={q.id}
                className={`flex items-start gap-3 px-4 py-3 ${
                  idx > 0 ? "border-t border-ios-separator" : ""
                }`}
              >
                <Checkbox
                  className="mt-0.5"
                  checked={form.contraindications.includes(q.id)}
                  onCheckedChange={(v) => {
                    const on = v === true;
                    patch(
                      "contraindications",
                      on
                        ? [...form.contraindications, q.id]
                        : form.contraindications.filter((x) => x !== q.id)
                    );
                  }}
                />
                <span className="text-sm leading-snug">{q.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Anteckningar kring medicinering</Label>
          <Textarea
            value={form.medicationNotes}
            onChange={(e) => patch("medicationNotes", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Kunden har informerats om:</Label>
          <ChecklistGroup
            items={INFO_CHECKS}
            value={form.infoChecks}
            onChange={(v) => patch("infoChecks", v)}
          />
        </div>

        <label className="flex items-center gap-3 rounded-xl bg-ios-cellBg px-4 py-3">
          <Checkbox
            checked={form.photoConsent}
            onCheckedChange={(v) => patch("photoConsent", v === true)}
          />
          <span className="text-sm">Samtycke till fotografering</span>
        </label>

        <label className="flex items-center gap-3 rounded-xl bg-ios-cellBg px-4 py-3">
          <Checkbox
            checked={form.riskApproved}
            onCheckedChange={(v) => patch("riskApproved", v === true)}
          />
          <span className="text-sm">Riskbedömning godkänd</span>
        </label>
      </div>
    ),
  });

  // Step 4 — consent + signature
  steps.push({
    id: "consent",
    title: "Samtycke & signatur",
    canAdvance: () =>
      !!form.clinicName.trim() &&
      (!form.clinicOrgNumber.trim() || isValidOrgNumber(form.clinicOrgNumber)) &&
      !!form.signature,
    render: () => (
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Klinik</Label>
          <Input
            value={form.clinicName}
            onChange={(e) => patch("clinicName", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Organisationsnummer</Label>
          <Input
            placeholder="XXXXXX-XXXX"
            value={form.clinicOrgNumber}
            onChange={(e) => patch("clinicOrgNumber", e.target.value)}
          />
          {form.clinicOrgNumber && !isValidOrgNumber(form.clinicOrgNumber) ? (
            <p className="text-xs text-destructive">
              Organisationsnumret ska innehålla exakt 10 siffror
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label>Anteckningar</Label>
          <Textarea
            value={form.clinicNotes}
            onChange={(e) => patch("clinicNotes", e.target.value)}
          />
        </div>
        <SignatureCanvas
          value={form.signature}
          onChange={(v) => patch("signature", v)}
        />
      </div>
    ),
  });

  // Step 5 — parameters (ONLY when it's a treatment, not a consultation)
  if (!isConsultation) {
    steps.push({
      id: "params",
      title: "Behandlingsparametrar",
      canAdvance: () => true, // no hard validation per spec
      render: () => (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Utförare</Label>
              <Input
                value={form.practitionerName}
                onChange={(e) => patch("practitionerName", e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Behandlingstillfälle</Label>
              <Input
                value={form.treatmentOccasion}
                onChange={(e) => patch("treatmentOccasion", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Datum</Label>
            <Input
              type="date"
              value={form.date}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => patch("date", e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label>Maskin</Label>
            <MachinePicker
              value={form.machineId}
              onChange={(v) => patch("machineId", v)}
            />
          </div>

          <div className="space-y-1">
            <Label>Våglängder (nm)</Label>
            <WavelengthMultiSelect
              value={form.wavelengths}
              onChange={(v) => patch("wavelengths", v)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Antal pulser</Label>
              <Select
                value={form.pulseCount ? String(form.pulseCount) : ""}
                onValueChange={(v) => patch("pulseCount", Number(v))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="–" />
                </SelectTrigger>
                <SelectContent>
                  {PULSE_COUNTS.map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Kylning</Label>
              <YesNoToggle
                value={form.cooling}
                onChange={(v) => patch("cooling", v)}
              />
            </div>
          </div>

          {PARAMETER_ROWS.map((row, idx) => (
            <ParameterRowEditor
              key={row.key}
              label={row.label}
              options={row.options}
              recommended={form.rows[idx]?.recommended ?? ""}
              actual={form.rows[idx]?.actual ?? ""}
              onChange={(rec, act) => {
                const next = [...form.rows];
                next[idx] = { key: row.key, recommended: rec, actual: act };
                patch("rows", next);
              }}
            />
          ))}

          <div className="space-y-1">
            <Label>Pulsbredd</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={form.pulseWidth.value ?? ""}
                onChange={(e) =>
                  patch("pulseWidth", {
                    value: e.target.value === "" ? null : Number(e.target.value),
                    unit: form.pulseWidth.unit,
                  })
                }
                className="flex-1"
              />
              <Select
                value={form.pulseWidth.unit}
                onValueChange={(u) =>
                  patch("pulseWidth", { value: form.pulseWidth.value, unit: u })
                }
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PULSE_WIDTH_UNITS.map((u) => (
                    <SelectItem key={u} value={u}>
                      {u}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      ),
    });
  }

  // Step 6 — photos (before + after for treatment; before-only for consultation)
  steps.push({
    id: "photos",
    title: isConsultation ? "Foton (före)" : "Foton (före & efter)",
    canAdvance: () => true,
    render: () => (
      <div className="space-y-4">
        <PhotoUploader
          label="Före"
          value={form.photosBefore}
          onChange={(v) => patch("photosBefore", v)}
        />
        {!isConsultation ? (
          <PhotoUploader
            label="Efter"
            value={form.photosAfter}
            onChange={(v) => patch("photosAfter", v)}
          />
        ) : null}
      </div>
    ),
  });

  // Step 7 — aftercare
  steps.push({
    id: "aftercare",
    title: "Eftervård",
    canAdvance: () => true,
    render: () => (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            const allOn = form.aftercareItems.every(Boolean);
            patch(
              "aftercareItems",
              new Array(AFTERCARE_ITEMS.length).fill(!allOn)
            );
          }}
          className="text-xs font-medium text-primary"
        >
          {form.aftercareItems.every(Boolean) ? "Avmarkera alla" : "Markera alla"}
        </button>
        <div className="overflow-hidden rounded-xl bg-ios-cellBg">
          {AFTERCARE_ITEMS.map((label, idx) => (
            <label
              key={idx}
              className={`flex items-start gap-3 px-4 py-3 ${
                idx > 0 ? "border-t border-ios-separator" : ""
              }`}
            >
              <Checkbox
                className="mt-0.5"
                checked={form.aftercareItems[idx]}
                onCheckedChange={(v) => {
                  const next = [...form.aftercareItems];
                  next[idx] = v === true;
                  patch("aftercareItems", next);
                }}
              />
              <span className="text-sm leading-snug">{label}</span>
            </label>
          ))}
        </div>
        <div className="space-y-1">
          <Label>Övriga anteckningar</Label>
          <Textarea
            value={form.aftercareNotes}
            onChange={(e) => patch("aftercareNotes", e.target.value)}
          />
        </div>
      </div>
    ),
  });

  // Step 8 — summary (finalize)
  steps.push({
    id: "summary",
    title: "Sammanfattning",
    canAdvance: () => true,
    render: () => <TreatmentSummary form={form} />,
  });

  const onFinalize = async () => {
    const draft: TreatmentDraft = {
      clientId: form.clientId,
      date: new Date(form.date).toISOString(),
      treatmentType: form.treatmentType,
      isConsultation,
      treatmentArea: form.treatmentArea,
      skinType: form.skinType,
      wavelengths: form.wavelengths,
      settings: {
        practitionerName: form.practitionerName,
        machineId: form.machineId,
        treatmentOccasion: form.treatmentOccasion,
        pulseCount: form.pulseCount,
        cooling: form.cooling,
        rows: form.rows,
        pulseWidth: form.pulseWidth,
      },
      photos: {
        before: form.photosBefore,
        after: form.photosAfter,
      },
      preAssessment: {
        contraindications: form.contraindications,
        medicationNotes: form.medicationNotes,
        infoChecks: form.infoChecks,
        riskApproved: form.riskApproved,
        photoConsent: form.photoConsent,
      },
      aftercare: {
        items: form.aftercareItems,
        notes: form.aftercareNotes,
      },
      signature: form.signature,
      practitionerName: form.practitionerName,
      clinicName: form.clinicName,
      clinicOrgNumber: form.clinicOrgNumber
        ? normalizeOrgNumber(form.clinicOrgNumber)
        : "",
      clinicNotes: form.clinicNotes,
    };

    const { treatmentId } = await finalizeTreatment(draft);
    clearDraft();
    setFinalized({ treatmentId });
  };

  if (finalized) {
    return (
      <FinalizedScreen
        form={form}
        isConsultation={isConsultation}
        treatmentId={finalized.treatmentId}
        onGoToClient={() => router.push(`/clients/${form.clientId}/treatments`)}
      />
    );
  }

  return (
    <WizardShell
      title={isConsultation ? "Ny konsultation" : "Ny behandling"}
      steps={steps}
      onFinalize={onFinalize}
      finalizeLabel="Slutför"
      onExit={() => router.push("/home")}
    />
  );
}

function ParameterRowEditor({
  label,
  options,
  recommended,
  actual,
  onChange,
}: {
  label: string;
  options: readonly string[];
  recommended: string;
  actual: string;
  onChange: (rec: string, act: string) => void;
}) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={recommended}
          onValueChange={(v) => onChange(v, actual)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Rek." />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={actual} onValueChange={(v) => onChange(recommended, v)}>
          <SelectTrigger>
            <SelectValue placeholder="Faktisk" />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function TreatmentSummary({ form }: { form: TreatmentFormState }) {
  return (
    <div className="space-y-4 text-sm">
      <SummaryRow label="Typ">{form.treatmentType || "—"}</SummaryRow>
      <SummaryRow label="Datum">{form.date}</SummaryRow>
      <SummaryRow label="Hudtyp">{form.skinType || "—"}</SummaryRow>
      <SummaryRow label="Område">
        {form.treatmentArea.join(", ") || "—"}
      </SummaryRow>
      <SummaryRow label="Våglängder">
        {form.wavelengths.join(", ") || "—"}
      </SummaryRow>
      <SummaryRow label="Utförare">{form.practitionerName || "—"}</SummaryRow>
      <SummaryRow label="Klinik">
        {form.clinicName} {form.clinicOrgNumber ? `(${form.clinicOrgNumber})` : ""}
      </SummaryRow>
      <SummaryRow label="Foton">
        {form.photosBefore.length} före · {form.photosAfter.length} efter
      </SummaryRow>
      <SummaryRow label="Signatur">
        {form.signature ? "✓ Signerad" : "—"}
      </SummaryRow>
    </div>
  );
}

function SummaryRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-3 border-b border-ios-separator pb-2">
      <span className="text-ios-secondaryLabel">{label}</span>
      <span className="text-right text-ios-label">{children}</span>
    </div>
  );
}

function FinalizedScreen({
  form,
  isConsultation,
  onGoToClient,
}: {
  form: TreatmentFormState;
  isConsultation: boolean;
  treatmentId: string;
  onGoToClient: () => void;
}) {
  const [busy, setBusy] = React.useState(false);
  const downloadPdf = async () => {
    setBusy(true);
    try {
      const blob = await generateTreatmentPdf({
        form,
        isConsultation,
      });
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
  const shareMailto = () => {
    shareTreatmentPdfViaMailto({ form, isConsultation });
  };
  return (
    <div className="mx-auto w-full max-w-[640px] p-4">
      <div className="rounded-xl bg-ios-cellBg p-6 text-center">
        <h1 className="text-lg font-semibold">Behandling sparad</h1>
        <p className="mt-1 text-sm text-ios-secondaryLabel">
          PDF genereras på svenska.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={downloadPdf}
            className="h-11 rounded-lg bg-primary text-primary-foreground"
          >
            {busy ? "Förbereder …" : "Ladda ner PDF"}
          </button>
          <button
            type="button"
            onClick={shareMailto}
            className="h-11 rounded-lg border border-input"
          >
            Dela via e-post
          </button>
          <button
            type="button"
            onClick={onGoToClient}
            className="h-11 text-primary"
          >
            Till kundens kort
          </button>
        </div>
      </div>
    </div>
  );
}
