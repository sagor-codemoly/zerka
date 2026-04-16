import { jsPDF } from "jspdf";
import type { FunctionalCheckDraft } from "@/lib/actions/functionalChecks";
import {
  FUNCTIONAL_CHECK_QUESTIONS,
  FUNCTIONAL_CHECK_OVERALL_RESULTS,
  FUNCTIONAL_CHECK_REASONS,
} from "@/lib/constants/inspection";

export function generateFunctionalCheckPdf(
  draft: FunctionalCheckDraft
): Blob {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 16;
  let y = 18;

  const ensure = (need = 10) => {
    if (y + need > pageH - 18) {
      doc.addPage();
      y = 18;
    }
  };
  const line = (text: string, size = 10, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    for (const w of doc.splitTextToSize(text, pageW - marginX * 2) as string[]) {
      ensure(size * 0.45 + 1.5);
      doc.text(w, marginX, y);
      y += size * 0.45 + 1.5;
    }
  };
  const kv = (k: string, v: string) => line(`${k}: ${v}`);
  const section = (title: string) => {
    y += 2;
    line(title, 12, true);
    doc.setDrawColor(210);
    doc.line(marginX, y - 1, pageW - marginX, y - 1);
    y += 1;
  };

  line("Funktionskontroll", 18, true);
  line(`Genererad: ${new Date().toLocaleString("sv-SE")}`, 9);

  section("Maskin");
  kv("Maskin", draft.machineName || "—");
  if (draft.serialNumber) kv("Serienr", draft.serialNumber);
  const reasonLabel =
    FUNCTIONAL_CHECK_REASONS.find((r) => r.value === draft.reason)?.label ?? "—";
  kv("Anledning", reasonLabel);
  kv("Serviceprotokoll", draft.serviceProtocolUploaded ? "Ja" : "Nej");

  section("Kontrollfrågor");
  for (const q of FUNCTIONAL_CHECK_QUESTIONS) {
    const v = draft.checkData[q.id];
    const mark = v === true ? "Ja" : v === false ? "Nej" : "—";
    line(`${mark}  ${q.label}`);
  }

  section("Resultat");
  const overallLabel =
    FUNCTIONAL_CHECK_OVERALL_RESULTS.find(
      (r) => r.value === draft.overallResult
    )?.label ?? "—";
  kv("Övergripande resultat", overallLabel);
  if (draft.deviationNotes) {
    section("Avvikelser");
    line(draft.deviationNotes);
  }
  if (draft.actionTaken) {
    section("Åtgärd");
    line(draft.actionTaken);
  }

  return doc.output("blob");
}
