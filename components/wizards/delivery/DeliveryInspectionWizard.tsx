"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { WizardShell, type WizardStep } from "@/components/wizards/WizardShell";
import { useWizardDraft } from "@/components/wizards/useWizardDraft";
import { ChecklistGroup } from "@/components/shared/ChecklistGroup";
import { MultiSelectChips } from "@/components/shared/MultiSelectChips";
import { WavelengthMultiSelect } from "@/components/shared/WavelengthMultiSelect";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import {
  UNPACK_CHECKLIST,
  SAFETY_CHECKLIST,
  FUNCTIONALITY_CHECKLIST,
  INSPECTION_TYPES,
  INSPECTION_RESULTS,
  USE_DECISIONS,
} from "@/lib/constants/inspection";
import {
  EQUIPMENT_TYPES,
  RADIATION_SOURCE_TYPES,
  INTENDED_TREATMENTS,
} from "@/lib/constants/device";
import { saveInspection, type InspectionDraft } from "@/lib/actions/inspections";
import { generateDeliveryInspectionPdf } from "@/lib/pdf/deliveryInspectionPdf";

type Props = {
  initial?: InspectionDraft & { id?: string };
};

const DRAFT_KEY = "zerka:delivery-inspection-wizard";

/**
 * SSMFS 2026:1 requires the use-decision to be coupled to the inspection results.
 * - Any "not-approved" result  → must-not-use only
 * - Any "approved-with-remark" → may-use-after-action OR must-not-use
 * - Both empty                 → all three allowed (free choice before results set)
 * - Otherwise all approved     → may-use OR may-use-after-action
 */
function allowedUseDecisions(
  delivery: InspectionDraft["deliveryResult"],
  func: InspectionDraft["functionResult"]
): InspectionDraft["useDecision"][] {
  const results = [delivery, func];
  if (results.includes("not-approved")) return ["must-not-use"];
  if (results.includes("approved-with-remark"))
    return ["may-use-after-action", "must-not-use"];
  if (results.every((r) => r === "approved")) return ["may-use", "may-use-after-action"];
  return ["may-use", "may-use-after-action", "must-not-use"];
}

function emptyDraft(): InspectionDraft {
  const today = new Date().toISOString().slice(0, 10);
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return {
    basicInfo: {
      clinic: "",
      orgNumber: "",
      address: "",
      room: "",
      date: today,
      time,
      performedBy: "",
      inspectionType: "delivery",
      equipmentType: "",
      radiationSourceType: "",
      wavelengths: [],
      manufacturer: "",
      model: "",
      serial: "",
      supplier: "",
      deliveryDate: "",
      inServiceDate: "",
      intendedTreatments: [],
      handpiecesCount: null,
      isUsed: false,
      recallChecked: false,
    },
    steps: { unpack: {}, safety: {}, functionality: {} },
    deliveryResult: "",
    functionResult: "",
    useDecision: "",
    finalNotes: "",
    isDraft: true,
  };
}

export function DeliveryInspectionWizard({ initial }: Props) {
  const router = useRouter();
  const [draft, setDraft] = React.useState<InspectionDraft>(
    () => initial ?? emptyDraft()
  );
  const [existingId] = React.useState<string | undefined>(initial?.id);
  const [finalized, setFinalized] = React.useState<{ id: string } | null>(null);

  // Only keep wizard draft in localStorage when creating new
  const clearDraft = useWizardDraft<InspectionDraft>(
    DRAFT_KEY,
    draft,
    (loaded) => {
      if (!existingId) setDraft(loaded);
    }
  );

  const basic = draft.basicInfo;
  const patchBasic = (patch: Partial<typeof basic>) =>
    setDraft((d) => ({ ...d, basicInfo: { ...d.basicInfo, ...patch } }));

  const basicValid =
    !!basic.clinic.trim() && !!basic.performedBy.trim() && !!basic.date;

  // SSMFS 2026:1 — clear useDecision when results change and current choice is no longer allowed
  React.useEffect(() => {
    const allowed = allowedUseDecisions(draft.deliveryResult, draft.functionResult);
    if (draft.useDecision && !allowed.includes(draft.useDecision)) {
      setDraft((d) => ({ ...d, useDecision: "" }));
    }
  }, [draft.deliveryResult, draft.functionResult, draft.useDecision]);

  const steps: WizardStep[] = [
    {
      id: "basic",
      title: "Grunduppgifter",
      canAdvance: () => basicValid,
      render: () => (
        <div className="space-y-4">
          <FieldRow>
            <F label="Klinik">
              <Input
                value={basic.clinic}
                onChange={(e) => patchBasic({ clinic: e.target.value })}
              />
            </F>
            <F label="Org.nummer">
              <Input
                value={basic.orgNumber}
                onChange={(e) => patchBasic({ orgNumber: e.target.value })}
              />
            </F>
          </FieldRow>
          <F label="Adress">
            <Input
              value={basic.address}
              onChange={(e) => patchBasic({ address: e.target.value })}
            />
          </F>
          <FieldRow>
            <F label="Rum">
              <Input
                value={basic.room}
                onChange={(e) => patchBasic({ room: e.target.value })}
              />
            </F>
            <F label="Utförd av">
              <Input
                value={basic.performedBy}
                onChange={(e) => patchBasic({ performedBy: e.target.value })}
              />
            </F>
          </FieldRow>
          <FieldRow>
            <F label="Datum">
              <Input
                type="date"
                value={basic.date}
                onChange={(e) => patchBasic({ date: e.target.value })}
              />
            </F>
            <F label="Tid">
              <Input
                type="time"
                value={basic.time}
                onChange={(e) => patchBasic({ time: e.target.value })}
              />
            </F>
          </FieldRow>

          <F label="Typ av kontroll">
            <Select
              value={basic.inspectionType}
              onValueChange={(v) => patchBasic({ inspectionType: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INSPECTION_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </F>

          <FieldRow>
            <F label="Utrustningstyp">
              <Select
                value={basic.equipmentType}
                onValueChange={(v) => patchBasic({ equipmentType: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Välj" />
                </SelectTrigger>
                <SelectContent>
                  {EQUIPMENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </F>
            <F label="Strålkälla">
              <Select
                value={basic.radiationSourceType}
                onValueChange={(v) =>
                  patchBasic({ radiationSourceType: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Välj" />
                </SelectTrigger>
                <SelectContent>
                  {RADIATION_SOURCE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </F>
          </FieldRow>

          <F label="Våglängder">
            <WavelengthMultiSelect
              value={basic.wavelengths}
              onChange={(v) => patchBasic({ wavelengths: v })}
            />
          </F>

          <FieldRow>
            <F label="Tillverkare">
              <Input
                value={basic.manufacturer}
                onChange={(e) => patchBasic({ manufacturer: e.target.value })}
              />
            </F>
            <F label="Modell">
              <Input
                value={basic.model}
                onChange={(e) => patchBasic({ model: e.target.value })}
              />
            </F>
          </FieldRow>
          <F label="Serienr">
            <Input
              value={basic.serial}
              onChange={(e) => patchBasic({ serial: e.target.value })}
            />
          </F>
          <F label="Leverantör">
            <Input
              value={basic.supplier}
              onChange={(e) => patchBasic({ supplier: e.target.value })}
            />
          </F>
          <FieldRow>
            <F label="Leveransdatum">
              <Input
                type="date"
                value={basic.deliveryDate}
                onChange={(e) => patchBasic({ deliveryDate: e.target.value })}
              />
            </F>
            <F label="I drift sedan">
              <Input
                type="date"
                value={basic.inServiceDate}
                onChange={(e) => patchBasic({ inServiceDate: e.target.value })}
              />
            </F>
          </FieldRow>

          <F label="Avsedda behandlingar">
            <MultiSelectChips
              options={INTENDED_TREATMENTS}
              value={basic.intendedTreatments}
              onChange={(v) => patchBasic({ intendedTreatments: v })}
            />
          </F>

          <F label="Antal handstycken">
            <Input
              type="number"
              value={basic.handpiecesCount ?? ""}
              onChange={(e) =>
                patchBasic({
                  handpiecesCount:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
            />
          </F>

          <div className="space-y-2 rounded-xl bg-ios-cellBg p-4">
            <label className="flex items-center gap-3">
              <Checkbox
                checked={basic.isUsed}
                onCheckedChange={(v) => patchBasic({ isUsed: v === true })}
              />
              <span className="text-sm">
                Begagnad utrustning (extra dokumentationskrav)
              </span>
            </label>
            <label className="flex items-center gap-3">
              <Checkbox
                checked={basic.recallChecked}
                onCheckedChange={(v) =>
                  patchBasic({ recallChecked: v === true })
                }
              />
              <span className="text-sm">Återkallelsekontroll utförd</span>
            </label>
          </div>
        </div>
      ),
    },
    {
      id: "unpack",
      title: "Uppackning & kontroll",
      canAdvance: () => true,
      render: () => (
        <ChecklistGroup
          items={UNPACK_CHECKLIST}
          value={draft.steps.unpack}
          onChange={(v) =>
            setDraft((d) => ({ ...d, steps: { ...d.steps, unpack: v } }))
          }
        />
      ),
    },
    {
      id: "safety",
      title: "Start & säkerhetstest",
      canAdvance: () => true,
      render: () => (
        <ChecklistGroup
          items={SAFETY_CHECKLIST}
          value={draft.steps.safety}
          onChange={(v) =>
            setDraft((d) => ({ ...d, steps: { ...d.steps, safety: v } }))
          }
        />
      ),
    },
    {
      id: "function",
      title: "Funktionstest",
      canAdvance: () => true,
      render: () => (
        <ChecklistGroup
          items={FUNCTIONALITY_CHECKLIST}
          value={draft.steps.functionality}
          onChange={(v) =>
            setDraft((d) => ({
              ...d,
              steps: { ...d.steps, functionality: v },
            }))
          }
        />
      ),
    },
    {
      id: "summary",
      title: "Sammanfattning & beslut",
      canAdvance: () => true,
      render: () => (
        <div className="space-y-5">
          <ResultRadio
            title="Resultat leveranskontroll"
            value={draft.deliveryResult}
            onChange={(v) => setDraft((d) => ({ ...d, deliveryResult: v }))}
            options={INSPECTION_RESULTS}
          />
          <ResultRadio
            title="Resultat funktionskontroll"
            value={draft.functionResult}
            onChange={(v) => setDraft((d) => ({ ...d, functionResult: v }))}
            options={INSPECTION_RESULTS}
          />
          <ResultRadio
            title="Beslut om användning"
            value={draft.useDecision}
            onChange={(v) => setDraft((d) => ({ ...d, useDecision: v }))}
            options={USE_DECISIONS}
            allowedValues={allowedUseDecisions(
              draft.deliveryResult,
              draft.functionResult
            )}
          />
          <p className="text-xs text-ios-secondaryLabel">
            Beslut begränsas automatiskt av kontrollresultatet (SSMFS 2026:1).
          </p>
          <div className="space-y-1">
            <Label>Slutanteckningar</Label>
            <Textarea
              value={draft.finalNotes}
              onChange={(e) =>
                setDraft((d) => ({ ...d, finalNotes: e.target.value }))
              }
            />
          </div>
        </div>
      ),
    },
  ];

  const saveDraft = async () => {
    const { id } = await saveInspection(
      { ...draft, isDraft: true },
      existingId
    );
    clearDraft();
    router.push(`/inspections/delivery/${id}`);
  };

  const onFinalize = async () => {
    const { id } = await saveInspection(
      { ...draft, isDraft: false },
      existingId
    );
    clearDraft();
    setFinalized({ id });
  };

  if (finalized) {
    return (
      <FinalizedScreen
        draft={{ ...draft, isDraft: false }}
        onGoToList={() => router.push("/inspections/delivery")}
      />
    );
  }

  return (
    <div>
      <WizardShell
        title="Leveranskontroll"
        steps={steps}
        onFinalize={onFinalize}
        finalizeLabel="Slutför inspektion"
        onExit={() => router.push("/inspections/delivery")}
      />
      <div className="fixed left-4 bottom-20 z-10">
        <Button
          type="button"
          variant="outline"
          onClick={saveDraft}
          className="shadow-md"
        >
          Spara utkast
        </Button>
      </div>
    </div>
  );
}

function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

type ResultOption = { value: string; label: string };
function ResultRadio<T extends string>({
  title,
  value,
  onChange,
  options,
  allowedValues,
}: {
  title: string;
  value: T | "";
  onChange: (v: T) => void;
  options: readonly ResultOption[];
  allowedValues?: readonly string[];
}) {
  return (
    <div className="space-y-2">
      <Label>{title}</Label>
      <RadioGroup
        value={value}
        onValueChange={(v) => onChange(v as T)}
        className="space-y-2"
      >
        {options.map((o) => {
          const locked = allowedValues && !allowedValues.includes(o.value);
          return (
            <label
              key={o.value}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 ${
                locked
                  ? "cursor-not-allowed bg-muted/40 opacity-60"
                  : "cursor-pointer bg-ios-cellBg"
              }`}
            >
              <RadioGroupItem value={o.value} disabled={locked} />
              <span className="text-sm">{o.label}</span>
            </label>
          );
        })}
      </RadioGroup>
    </div>
  );
}

function FinalizedScreen({
  draft,
  onGoToList,
}: {
  draft: InspectionDraft;
  onGoToList: () => void;
}) {
  const [busy, setBusy] = React.useState(false);
  const downloadPdf = async () => {
    setBusy(true);
    try {
      const blob = generateDeliveryInspectionPdf(draft);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `zerka-leveranskontroll-${draft.basicInfo.date}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto w-full max-w-[640px] p-4">
      <div className="rounded-xl bg-ios-cellBg p-6 text-center">
        <h1 className="text-lg font-semibold">Leveranskontroll sparad</h1>
        <div className="mt-5 flex flex-col gap-2">
          <Button onClick={downloadPdf} disabled={busy}>
            {busy ? "Förbereder …" : "Ladda ner PDF"}
          </Button>
          <Button variant="outline" onClick={onGoToList}>
            Till kontrollista
          </Button>
        </div>
      </div>
    </div>
  );
}
