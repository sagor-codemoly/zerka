import { jsPDF } from "jspdf";
import { PDF_SV } from "./strings.sv";
import { PARAMETER_ROWS } from "@/lib/constants/parameters";
import {
  CONTRAINDICATION_QUESTIONS,
  INFO_CHECKS,
} from "@/lib/constants/contraindications";
import { AFTERCARE_ITEMS } from "@/lib/constants/aftercare";
import type { TreatmentFormState } from "@/components/wizards/treatment/types";

type Input = {
  form: TreatmentFormState;
  isConsultation: boolean;
};

/**
 * Client-side Swedish PDF for a treatment / consultation.
 * jsPDF's default Helvetica covers Latin-1 (å/ä/ö render correctly).
 */
export async function generateTreatmentPdf({ form, isConsultation }: Input): Promise<Blob> {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 16;
  let y = 18;

  const line = (text: string, size = 10, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    const wrapped = doc.splitTextToSize(text, pageW - marginX * 2);
    for (const w of wrapped as string[]) {
      if (y > pageH - 20) {
        doc.addPage();
        y = 18;
      }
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

  // Title
  line(isConsultation ? PDF_SV.consultationTitle : PDF_SV.title, 18, true);
  line(`${PDF_SV.generated}: ${new Date().toLocaleString("sv-SE")}`, 9);
  y += 2;

  // Clinic
  section(PDF_SV.clinic);
  kv(PDF_SV.clinic, form.clinicName || "—");
  if (form.clinicOrgNumber) kv(PDF_SV.orgNumber, form.clinicOrgNumber);
  if (form.practitionerName) kv(PDF_SV.practitioner, form.practitionerName);

  // Treatment
  section(isConsultation ? PDF_SV.consultationTitle : PDF_SV.title);
  kv(PDF_SV.date, form.date);
  kv(PDF_SV.treatmentType, form.treatmentType || "—");
  kv(PDF_SV.treatmentArea, form.treatmentArea.join(", ") || "—");
  kv(PDF_SV.skinType, form.skinType || "—");
  if (form.wavelengths.length)
    kv(PDF_SV.wavelengths, form.wavelengths.join(", "));

  if (!isConsultation) {
    section("Parametrar");
    if (form.pulseCount !== null) kv(PDF_SV.pulseCount, String(form.pulseCount));
    kv(PDF_SV.cooling, form.cooling ? PDF_SV.yes : PDF_SV.no);

    for (let i = 0; i < PARAMETER_ROWS.length; i++) {
      const row = form.rows[i];
      const def = PARAMETER_ROWS[i];
      if (!row) continue;
      if (!row.recommended && !row.actual) continue;
      kv(
        def.label,
        `${PDF_SV.recommended}: ${row.recommended || "—"}, ${PDF_SV.actual}: ${row.actual || "—"}`
      );
    }

    if (form.pulseWidth.value !== null) {
      kv(PDF_SV.pulseWidth, `${form.pulseWidth.value} ${form.pulseWidth.unit}`);
    }
  }

  // Contraindications & info
  section("Bedömning");
  if (form.contraindications.length) {
    const labels = form.contraindications
      .map(
        (id) =>
          CONTRAINDICATION_QUESTIONS.find((q) => q.id === id)?.label ?? id
      )
      .join(", ");
    kv(PDF_SV.contraindications, labels);
  } else {
    kv(PDF_SV.contraindications, PDF_SV.none);
  }
  if (form.medicationNotes) kv(PDF_SV.medicationNotes, form.medicationNotes);

  kv(PDF_SV.photoConsent, form.photoConsent ? PDF_SV.yes : PDF_SV.no);
  kv(PDF_SV.riskApproved, form.riskApproved ? PDF_SV.yes : PDF_SV.no);

  const given = INFO_CHECKS.filter((i) => form.infoChecks[i.id])
    .map((i) => i.label)
    .join(", ");
  if (given) kv(PDF_SV.infoGiven, given);

  // Aftercare
  section(PDF_SV.aftercare);
  for (let i = 0; i < AFTERCARE_ITEMS.length; i++) {
    if (form.aftercareItems[i]) line(`• ${AFTERCARE_ITEMS[i]}`);
  }
  if (form.aftercareNotes) kv(PDF_SV.notes, form.aftercareNotes);

  // Signature
  section(PDF_SV.signature);
  if (form.signature && form.signature.startsWith("data:image/")) {
    try {
      doc.addImage(form.signature, "PNG", marginX, y, 70, 24);
      y += 26;
    } catch {
      line("— signatur kunde ej renderas —");
    }
  } else {
    line("—");
  }

  // Photos
  const renderPhotos = async (
    title: string,
    photos: TreatmentFormState["photosBefore"]
  ) => {
    if (!photos.length) return;
    section(title);
    let x = marginX;
    const w = 50;
    const h = 50;
    for (const p of photos) {
      if (y + h > pageH - 16) {
        doc.addPage();
        y = 18;
        x = marginX;
      }
      try {
        const dataUrl = await fetchAsDataUrl(p.url);
        doc.addImage(dataUrl, "JPEG", x, y, w, h, undefined, "FAST");
      } catch {
        // skip failing image
      }
      x += w + 4;
      if (x + w > pageW - marginX) {
        x = marginX;
        y += h + 4;
      }
    }
    y += h + 4;
  };

  await renderPhotos(PDF_SV.photosBefore, form.photosBefore);
  if (!isConsultation) {
    await renderPhotos(PDF_SV.photosAfter, form.photosAfter);
  }

  return doc.output("blob");
}

async function fetchAsDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}
