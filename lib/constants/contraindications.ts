export const CONTRAINDICATION_QUESTIONS = [
  { id: "pregnancy", label: "Graviditet eller amning" },
  { id: "active_infection", label: "Aktiv infektion i behandlingsområdet" },
  { id: "sunburn", label: "Solbränna eller nyligen solexponering" },
  { id: "selftan", label: "Nyligen använt självbrun / sprayed tan" },
  { id: "isotretinoin", label: "Isotretinoin (Accutane) de senaste 6 månaderna" },
  { id: "photosensitizing", label: "Fotosensibiliserande medicinering" },
  { id: "epilepsy", label: "Epilepsi" },
  { id: "pacemaker", label: "Pacemaker eller metallimplantat" },
  { id: "keloid", label: "Tendens till keloidbildning" },
  { id: "herpes", label: "Aktiv herpes i behandlingsområdet" },
  { id: "blood_thinner", label: "Blodförtunnande medicinering" },
  { id: "immunosuppressive", label: "Immunosuppressiv behandling" },
  { id: "cancer", label: "Cancer (pågående eller tidigare)" },
  { id: "medication", label: "Tar du någon medicinering?" },
  { id: "tattoo", label: "Tatuering i behandlingsområdet" },
] as const;

export type ContraindicationId = (typeof CONTRAINDICATION_QUESTIONS)[number]["id"];

export const INFO_CHECKS = [
  { id: "risks", label: "Kunden är informerad om risker och fördelar" },
  { id: "alternatives", label: "Kunden är informerad om alternativ" },
  { id: "aftercare", label: "Kunden är informerad om eftervård" },
  { id: "results", label: "Kunden är informerad om förväntade resultat" },
  { id: "sessions", label: "Kunden är informerad om antal behandlingar" },
  { id: "cost", label: "Kunden är informerad om kostnad" },
] as const;

export type InfoCheckId = (typeof INFO_CHECKS)[number]["id"];
