import type { TreatmentFormState } from "@/components/wizards/treatment/types";

type Input = {
  form: TreatmentFormState;
  isConsultation: boolean;
};

/**
 * Opens the user's mail client with a pre-filled draft.
 * `mailto:` can't attach files — the user downloads the PDF separately and attaches manually.
 */
export function shareTreatmentPdfViaMailto({ form, isConsultation }: Input) {
  const subject = encodeURIComponent(
    `${isConsultation ? "Konsultation" : "Behandlingsjournal"} · ${form.date} · ${form.clinicName || "Zerka"}`
  );
  const body = encodeURIComponent(
    `Hej,\n\nBifogad finner du ${
      isConsultation ? "konsultationsunderlag" : "behandlingsjournal"
    } från ${form.clinicName || "kliniken"}, utförd ${form.date}.\n\nMed vänliga hälsningar,\n${form.practitionerName || ""}`
  );
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
}
