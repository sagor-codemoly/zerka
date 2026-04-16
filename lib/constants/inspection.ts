// Delivery inspection checklists (SSMFS 2026:1 §13-14)

export const UNPACK_CHECKLIST = [
  { id: "match_docs", label: "Utrustning matchar medföljande dokumentation" },
  { id: "components", label: "Alla komponenter är närvarande" },
  { id: "packaging", label: "Förpackning intakt" },
  { id: "visible_damage", label: "Ingen synlig skada" },
  { id: "handpieces", label: "Handstycken intakta" },
  { id: "cables", label: "Kablar intakta" },
  { id: "cooling_intact", label: "Kylsystem intakt" },
  { id: "safety_labels", label: "Säkerhetsmärkningar finns" },
] as const;

export const SAFETY_CHECKLIST = [
  { id: "starts_ok", label: "Utrustningen startar utan fel" },
  { id: "safety_response", label: "Säkerhetssystemet svarar korrekt" },
  { id: "emergency_stop", label: "Nödstopp fungerar" },
  { id: "interlocks", label: "Förreglingar fungerar" },
  { id: "cooling_ops", label: "Kylning fungerar" },
  { id: "alerts", label: "Hörbara/visuella varningar fungerar" },
] as const;

export const FUNCTIONALITY_CHECKLIST = [
  { id: "delivers_energy", label: "Levererar energi korrekt" },
  { id: "wavelength_select", label: "Val av våglängd fungerar" },
  { id: "pulse_settings", label: "Pulsinställningar fungerar" },
  { id: "contact_sensor", label: "Handstyckets kontaktsensor fungerar" },
  { id: "aiming_beam", label: "Siktstråle fungerar" },
] as const;

export const INSPECTION_TYPES = [
  { value: "delivery", label: "Leveranskontroll" },
  { value: "functional", label: "Funktionskontroll" },
  { value: "combined", label: "Kombinerad" },
] as const;

export const INSPECTION_RESULTS = [
  { value: "approved", label: "Godkänd" },
  { value: "approved-with-remark", label: "Godkänd med anmärkning" },
  { value: "not-approved", label: "Ej godkänd" },
] as const;
export type InspectionResult = (typeof INSPECTION_RESULTS)[number]["value"];

export const USE_DECISIONS = [
  { value: "may-use", label: "Får användas" },
  { value: "may-use-after-action", label: "Får användas efter åtgärd" },
  { value: "must-not-use", label: "Får ej användas" },
] as const;
export type UseDecision = (typeof USE_DECISIONS)[number]["value"];

// Functional Check (periodic) 9 Y/N questions
export const FUNCTIONAL_CHECK_QUESTIONS = [
  { id: "q1", label: "Startar utan fel" },
  { id: "q2", label: "Inga konstiga ljud" },
  { id: "q3", label: "Inga onormala vibrationer" },
  { id: "q4", label: "Inget läckage" },
  { id: "q5", label: "Nödstopp fungerar" },
  { id: "q6", label: "Säkerhetsförregling fungerar" },
  { id: "q7", label: "Avfyrar korrekt" },
  { id: "q8", label: "Energinivå korrekt" },
  { id: "q9", label: "Kylning fungerar" },
] as const;

export const FUNCTIONAL_CHECK_REASONS = [
  { value: "periodic", label: "Periodisk kontroll" },
  { value: "repair", label: "Efter reparation" },
  { value: "incident", label: "Efter incident" },
  { value: "other", label: "Annat" },
] as const;
export type FunctionalCheckReason =
  (typeof FUNCTIONAL_CHECK_REASONS)[number]["value"];

export const FUNCTIONAL_CHECK_OVERALL_RESULTS = [
  { value: "approved", label: "Godkänd" },
  { value: "not-approved", label: "Ej godkänd" },
] as const;
export type FunctionalCheckOverallResult =
  (typeof FUNCTIONAL_CHECK_OVERALL_RESULTS)[number]["value"];
