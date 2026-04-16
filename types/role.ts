export const ROLES = ["user", "admin", "superadmin"] as const;
export type Role = (typeof ROLES)[number];

export function isAdminRole(role: Role | null | undefined): boolean {
  return role === "admin" || role === "superadmin";
}

export function isSuperadminRole(role: Role | null | undefined): boolean {
  return role === "superadmin";
}
