import type { AdminUserRow } from "@/lib/actions/admin";

/**
 * UTF-8 BOM + semicolon-separated CSV, Swedish headers, CRLF line endings.
 * Matches the reference Zerka impl — opens cleanly in Swedish Excel.
 */
export function buildUsersCsv(rows: AdminUserRow[]): string {
  const headers = [
    "Förnamn",
    "Efternamn",
    "Företag",
    "Org.nummer",
    "Telefon",
    "Adress",
    "Registrerad",
  ];
  const lines: string[] = [headers.map(esc).join(";")];
  for (const r of rows) {
    lines.push(
      [
        r.firstName,
        r.lastName,
        r.companyName,
        r.orgNumber,
        r.phone,
        r.address,
        r.createdAt ? r.createdAt.slice(0, 10) : "",
      ]
        .map(esc)
        .join(";")
    );
  }
  // UTF-8 BOM + CRLF
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}

function esc(v: string): string {
  const s = v ?? "";
  if (/[";\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
