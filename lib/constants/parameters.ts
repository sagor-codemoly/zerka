// Parameter-row definitions for the Treatment Wizard Step 5.

export const PARAMETER_ROWS = [
  {
    key: "fluence",
    label: "Energitäthet (J/cm²)",
    options: generateRange(1, 400),
  },
  {
    key: "pulseEnergy",
    label: "Pulsenergi (mJ)",
    options: generateRange(1, 1000),
  },
  {
    key: "spotSize",
    label: "Spotstorlek (mm)",
    options: generateRange(1, 50),
  },
  {
    key: "frequency",
    label: "Frekvens (Hz)",
    options: generateRange(1, 20),
  },
] as const;

export const PULSE_WIDTH_UNITS = ["s", "ms", "µs", "ns", "ps"] as const;
export type PulseWidthUnit = (typeof PULSE_WIDTH_UNITS)[number];

export const PULSE_COUNTS = [1, 2, 3, 4, 5, 6] as const;

function generateRange(min: number, max: number): string[] {
  const result: string[] = [];
  for (let i = min; i <= max; i++) result.push(String(i));
  return result;
}
