export const FITZPATRICK_TYPES = [
  { value: "I", label: "Typ I — Mycket ljus, brinner alltid, bränner aldrig" },
  { value: "II", label: "Typ II — Ljus, brinner lätt, bränner lite" },
  { value: "III", label: "Typ III — Medelljus, brinner ibland, bränner gradvis" },
  { value: "IV", label: "Typ IV — Medel, brinner sällan, bränner alltid" },
  { value: "V", label: "Typ V — Mörk, brinner mycket sällan, bränner kraftigt" },
  { value: "VI", label: "Typ VI — Mycket mörk, brinner aldrig, djup pigmentering" },
] as const;

export type FitzpatrickType = (typeof FITZPATRICK_TYPES)[number]["value"];
