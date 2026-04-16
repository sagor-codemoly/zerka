export const AFTERCARE_ITEMS = [
  "Undvik direkt solexponering i minst 4 veckor",
  "Använd SPF 50+ dagligen",
  "Undvik heta bad, bastu eller intensiv träning i 48 timmar",
  "Applicera lugnande/återfuktande kräm vid behov",
  "Kontakta kliniken vid ovanliga reaktioner (blåsor, svullnad, infektionstecken)",
  "Peta/klia inte det behandlade området",
  "Undvik smink på behandlat område i 24 timmar",
  "Undvik självbrun i 4 veckor",
  "Eventuella biverkningar har kommunicerats",
] as const;

export type AftercareItem = (typeof AFTERCARE_ITEMS)[number];
