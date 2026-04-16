// 22 common aesthetic-laser wavelengths in nm (sorted low-to-high)
export const WAVELENGTHS = [
  "355",
  "532",
  "585",
  "595",
  "694",
  "755",
  "808",
  "810",
  "940",
  "1064",
  "1320",
  "1440",
  "1470",
  "1540",
  "1550",
  "1560",
  "1927",
  "2940",
  "IPL 500-1200",
  "IPL 550-950",
  "IPL 650-1200",
  "Övrigt",
] as const;

export type Wavelength = (typeof WAVELENGTHS)[number];
