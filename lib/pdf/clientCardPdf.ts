import { jsPDF } from "jspdf";
import { PDF_SV } from "./strings.sv";
import type { ClientDTO } from "@/lib/actions/clients";
import type { TreatmentDTO } from "@/lib/actions/treatments";

type Input = {
  client: ClientDTO;
  treatments: TreatmentDTO[];
  consultations: TreatmentDTO[];
};

/**
 * Full client-card summary PDF (Swedish). Lists all treatments + consultations,
 * intended as the "Ladda ner kundkort" export on the client detail screen.
 */
export function generateClientCardPdf({
  client,
  treatments,
  consultations,
}: Input): Blob {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 16;
  let y = 18;

  const ensureSpace = (need = 10) => {
    if (y + need > pageH - 18) {
      doc.addPage();
      y = 18;
    }
  };

  const line = (text: string, size = 10, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    const wrapped = doc.splitTextToSize(text, pageW - marginX * 2);
    for (const w of wrapped as string[]) {
      ensureSpace(size * 0.45 + 1.5);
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

  // Header
  line("Kundkort", 18, true);
  line(`${PDF_SV.generated}: ${new Date().toLocaleString("sv-SE")}`, 9);
  y += 2;

  // Client info
  section(PDF_SV.client);
  kv("Namn", `${client.firstName} ${client.lastName}`);
  if (client.dateOfBirth)
    kv(PDF_SV.dateOfBirth, client.dateOfBirth.slice(0, 10));
  if (client.phone) kv(PDF_SV.phone, client.phone);
  if (client.email) kv(PDF_SV.email, client.email);
  if (client.skinType) kv("Hudtyp", client.skinType);
  if (client.allergies) kv("Allergier", client.allergies);
  if (client.medicalConditions) kv("Sjukdomar", client.medicalConditions);
  if (client.medications) kv("Medicinering", client.medications);
  if (client.notes) kv("Anteckningar", client.notes);

  // Treatments
  section(`Behandlingar (${treatments.length})`);
  if (treatments.length === 0) {
    line("Inga behandlingar.", 10);
  } else {
    for (const t of treatments) {
      ensureSpace(16);
      line(`• ${t.date.slice(0, 10)} — ${t.treatmentType}`, 10, true);
      if (t.treatmentArea.length)
        line(`  Område: ${t.treatmentArea.join(", ")}`);
      if (t.wavelengths.length)
        line(`  Våglängder: ${t.wavelengths.join(", ")}`);
      if (t.practitionerName) line(`  Utförare: ${t.practitionerName}`);
    }
  }

  // Consultations
  section(`Konsultationer (${consultations.length})`);
  if (consultations.length === 0) {
    line("Inga konsultationer.", 10);
  } else {
    for (const t of consultations) {
      ensureSpace(16);
      line(`• ${t.date.slice(0, 10)} — ${t.treatmentType}`, 10, true);
      if (t.treatmentArea.length)
        line(`  Område: ${t.treatmentArea.join(", ")}`);
      if (t.practitionerName) line(`  Utförare: ${t.practitionerName}`);
    }
  }

  return doc.output("blob");
}
