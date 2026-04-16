export function normalizeOrgNumber(value: string): string {
  return value.replace(/\D/g, "");
}

export function isValidOrgNumber(value: string): boolean {
  if (!value) return true; // optional
  return normalizeOrgNumber(value).length === 10;
}
