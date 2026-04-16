"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { WizardShell, type WizardStep } from "@/components/wizards/WizardShell";
import { useWizardDraft } from "@/components/wizards/useWizardDraft";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Switch } from "@/components/ui/switch";
import {
  FUNCTIONAL_CHECK_QUESTIONS,
  FUNCTIONAL_CHECK_REASONS,
  FUNCTIONAL_CHECK_OVERALL_RESULTS,
  type FunctionalCheckOverallResult,
  type FunctionalCheckReason,
} from "@/lib/constants/inspection";
import { YesNoToggle } from "@/components/shared/YesNoToggle";
import {
  createFunctionalCheck,
  type FunctionalCheckDraft,
} from "@/lib/actions/functionalChecks";
import { generateFunctionalCheckPdf } from "@/lib/pdf/functionalCheckPdf";

const DRAFT_KEY = "zerka:functional-check-wizard";

function empty(): FunctionalCheckDraft {
  return {
    machineName: "",
    serialNumber: "",
    reason: "periodic",
    serviceProtocolUploaded: false,
    checkData: {},
    overallResult: "",
    deviationNotes: "",
    actionTaken: "",
  };
}

export function FunctionalCheckWizard() {
  const router = useRouter();
  const [draft, setDraft] = React.useState<FunctionalCheckDraft>(empty);
  const [finalized, setFinalized] = React.useState<{ id: string } | null>(null);

  const clearDraft = useWizardDraft<FunctionalCheckDraft>(
    DRAFT_KEY,
    draft,
    (loaded) => setDraft(loaded)
  );

  const allAnswered = FUNCTIONAL_CHECK_QUESTIONS.every(
    (q) => draft.checkData[q.id] !== undefined
  );

  const steps: WizardStep[] = [
    {
      id: "info",
      title: "Maskininfo",
      canAdvance: () => !!draft.machineName.trim(),
      render: () => (
        <div className="space-y-4">
          <div className="space-y-1">
            <Label>Maskin</Label>
            <Input
              value={draft.machineName}
              onChange={(e) =>
                setDraft((d) => ({ ...d, machineName: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Serienr</Label>
            <Input
              value={draft.serialNumber}
              onChange={(e) =>
                setDraft((d) => ({ ...d, serialNumber: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Anledning</Label>
            <Select
              value={draft.reason}
              onValueChange={(v) =>
                setDraft((d) => ({ ...d, reason: v as FunctionalCheckReason }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FUNCTIONAL_CHECK_REASONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <label className="flex items-center justify-between rounded-xl bg-ios-cellBg px-4 py-3">
            <span className="text-sm">Serviceprotokoll uppladdat</span>
            <Switch
              checked={draft.serviceProtocolUploaded}
              onCheckedChange={(v) =>
                setDraft((d) => ({ ...d, serviceProtocolUploaded: v }))
              }
            />
          </label>
        </div>
      ),
    },
    {
      id: "checks",
      title: "Kontrollfrågor",
      canAdvance: () => allAnswered,
      render: () => (
        <div className="space-y-2">
          {FUNCTIONAL_CHECK_QUESTIONS.map((q, idx) => {
            const current = draft.checkData[q.id];
            return (
              <div
                key={q.id}
                className={`flex items-center justify-between gap-3 rounded-xl bg-ios-cellBg px-4 py-3 ${
                  idx > 0 ? "" : ""
                }`}
              >
                <span className="text-sm">{q.label}</span>
                <YesNoToggle
                  value={current === undefined ? null : current}
                  onChange={(v) =>
                    setDraft((d) => ({
                      ...d,
                      checkData: { ...d.checkData, [q.id]: v },
                    }))
                  }
                />
              </div>
            );
          })}
        </div>
      ),
    },
    {
      id: "result",
      title: "Resultat",
      canAdvance: () => !!draft.overallResult,
      render: () => (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Övergripande resultat</Label>
            <RadioGroup
              value={draft.overallResult}
              onValueChange={(v) =>
                setDraft((d) => ({
                  ...d,
                  overallResult: v as FunctionalCheckOverallResult,
                }))
              }
              className="space-y-2"
            >
              {FUNCTIONAL_CHECK_OVERALL_RESULTS.map((r) => (
                <label
                  key={r.value}
                  className="flex cursor-pointer items-center gap-3 rounded-xl bg-ios-cellBg px-4 py-3"
                >
                  <RadioGroupItem value={r.value} />
                  <span className="text-sm">{r.label}</span>
                </label>
              ))}
            </RadioGroup>
          </div>
          <div className="space-y-1">
            <Label>Avvikelser</Label>
            <Textarea
              value={draft.deviationNotes}
              onChange={(e) =>
                setDraft((d) => ({ ...d, deviationNotes: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <Label>Åtgärd</Label>
            <Textarea
              value={draft.actionTaken}
              onChange={(e) =>
                setDraft((d) => ({ ...d, actionTaken: e.target.value }))
              }
            />
          </div>
        </div>
      ),
    },
  ];

  const onFinalize = async () => {
    const { id } = await createFunctionalCheck(draft);
    clearDraft();
    setFinalized({ id });
  };

  if (finalized) {
    return (
      <FinalizedScreen
        draft={draft}
        onGoToList={() => router.push("/inspections/functional")}
      />
    );
  }

  return (
    <WizardShell
      title="Funktionskontroll"
      steps={steps}
      onFinalize={onFinalize}
      finalizeLabel="Slutför"
      onExit={() => router.push("/inspections/functional")}
    />
  );
}

function FinalizedScreen({
  draft,
  onGoToList,
}: {
  draft: FunctionalCheckDraft;
  onGoToList: () => void;
}) {
  const [busy, setBusy] = React.useState(false);
  const downloadPdf = async () => {
    setBusy(true);
    try {
      const blob = generateFunctionalCheckPdf(draft);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `zerka-funktionskontroll-${new Date().toISOString().slice(0, 10)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto w-full max-w-[640px] p-4">
      <div className="rounded-xl bg-ios-cellBg p-6 text-center">
        <h1 className="text-lg font-semibold">Funktionskontroll sparad</h1>
        <div className="mt-5 flex flex-col gap-2">
          <Button onClick={downloadPdf} disabled={busy}>
            {busy ? "Förbereder …" : "Ladda ner PDF"}
          </Button>
          <Button variant="outline" onClick={onGoToList}>
            Till lista
          </Button>
        </div>
      </div>
    </div>
  );
}
