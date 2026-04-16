export const TREATMENT_TYPES = [
  "Laserbehandling",
  "IPL-behandling",
  "RF-behandling",
  "EMF-behandling",
  "Ultraljudsbehandling",
  "Kryobehandling",
  "Peeling",
  "Microneedling",
  "Injektionsbehandling",
  "Hårborttagning",
  "Annat",
] as const;

export type TreatmentType = (typeof TREATMENT_TYPES)[number];
