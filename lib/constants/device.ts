export const EQUIPMENT_TYPES = [
  "Laser",
  "IPL",
  "RF",
  "EMF",
  "Ultraljud",
  "Kombination",
  "Annat",
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const RADIATION_SOURCE_TYPES = [
  "Klass 4 laser",
  "Klass 3B laser",
  "Klass 3R laser",
  "Klass 2 laser",
  "Klass 1 laser",
  "IPL",
  "RF",
  "EMF",
  "Ultraljud",
  "Annat",
] as const;
export type RadiationSourceType = (typeof RADIATION_SOURCE_TYPES)[number];

export const DEVICE_STATUSES = [
  { value: "active", label: "Aktiv" },
  { value: "inactive", label: "Inaktiv" },
  { value: "decommissioned", label: "Uttagen ur drift" },
] as const;
export type DeviceStatus = (typeof DEVICE_STATUSES)[number]["value"];

export const INTENDED_TREATMENTS = [
  "Hårborttagning",
  "Pigmentbehandling",
  "Kärlbehandling",
  "Hudföryngring",
  "Akne",
  "Rynkor",
  "Fettreduktion",
  "Muskelstimulering",
  "Cellulitbehandling",
  "Tatueringsborttagning",
  "Annat",
] as const;

export const ACTION_TYPES = [
  "Service",
  "Kalibrering",
  "Reparation",
  "Uppgradering",
  "Annat",
] as const;

export const DEVIATION_STATUSES = [
  { value: "open", label: "Öppen" },
  { value: "investigating", label: "Under utredning" },
  { value: "resolved", label: "Åtgärdad" },
] as const;
export type DeviationStatus = (typeof DEVIATION_STATUSES)[number]["value"];
