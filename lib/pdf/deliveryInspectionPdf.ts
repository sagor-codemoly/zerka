import { jsPDF } from "jspdf";
import type { InspectionDraft } from "@/lib/actions/inspections";
import {
  UNPACK_CHECKLIST,
  SAFETY_CHECKLIST,
  FUNCTIONALITY_CHECKLIST,
  INSPECTION_RESULTS,
  USE_DECISIONS,
} from "@/lib/constants/inspection";

export function generateDeliveryInspectionPdf(
  draft: InspectionDraft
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

  line("Leveranskontroll", 18, true);
  line(`Genererad: ${new Date().toLocaleString("sv-SE")}`, 9);

  const b = draft.basicInfo;
  section("Grunduppgifter");
  kv("Klinik", b.clinic || "—");
  if (b.orgNumber) kv("Org.nummer", b.orgNumber);
  if (b.address) kv("Adress", b.address);
  if (b.room) kv("Rum", b.room);
  kv("Datum", b.date || "—");
  if (b.time) kv("Tid", b.time);
  kv("Utförd av", b.performedBy || "—");
  if (b.manufacturer) kv("Tillverkare", b.manufacturer);
  if (b.model) kv("Modell", b.model);
  if (b.serial) kv("Serienr", b.serial);
  if (b.supplier) kv("Leverantör", b.supplier);
  if (b.wavelengths.length) kv("Våglängder", b.wavelengths.join(", "));
  if (b.intendedTreatments.length)
    kv("Avsedda behandlingar", b.intendedTreatments.join(", "));
  kv("Begagnad utrustning", b.isUsed ? "Ja" : "Nej");
  kv("Återkallelsekontroll", b.recallChecked ? "Ja" : "Nej");

  const renderChecklist = (
    title: string,
    items: readonly { id: string; label: string }[],
    values: Record<string, boolean>
  ) => {
    section(title);
    for (const it of items) {
      const on = !!values[it.id];
      line(`${on ? "✓" : "—"}  ${it.label}`);
    }
  };

  renderChecklist("Uppackning & kontroll", UNPACK_CHECKLIST, draft.steps.unpack);
  renderChecklist("Start & säkerhetstest", SAFETY_CHECKLIST, draft.steps.safety);
  renderChecklist(
    "Funktionstest",
    FUNCTIONALITY_CHECKLIST,
    draft.steps.functionality
  );

  section("Resultat");
  const deliveryLabel =
    INSPECTION_RESULTS.find((r) => r.value === draft.deliveryResult)?.label ??
    "—";
  const functionLabel =
    INSPECTION_RESULTS.find((r) => r.value === draft.functionResult)?.label ??
    "—";
  const useLabel =
    USE_DECISIONS.find((r) => r.value === draft.useDecision)?.label ?? "—";
  kv("Leveranskontroll", deliveryLabel);
  kv("Funktionskontroll", functionLabel);
  kv("Beslut om användning", useLabel);
  if (draft.finalNotes) {
    section("Slutanteckningar");
    line(draft.finalNotes);
  }

  return doc.output("blob");
}
