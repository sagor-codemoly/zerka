import Link from "next/link";
import { listAllUsersForAdmin } from "@/lib/actions/admin";
import { AdminUsersSearchBar } from "@/components/admin/AdminUsersSearchBar";

export default async function AdminUsers({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const filters = {
    q: typeof sp.q === "string" ? sp.q : undefined,
    city: typeof sp.city === "string" ? sp.city : undefined,
    company: typeof sp.company === "string" ? sp.company : undefined,
  };
  const users = await listAllUsersForAdmin(filters);
  const filtered = !!(filters.q || filters.city || filters.company);

  return (
    <div className="space-y-4">
      <AdminUsersSearchBar />

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Träffar" value={users.length} />
        <Stat label={filtered ? "Filtrerat" : "Total"} value={users.length} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full min-w-[880px] text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs uppercase text-ios-secondaryLabel">
            <tr>
              <Th>Namn</Th>
              <Th>Företag</Th>
              <Th>Org.nr</Th>
              <Th>Telefon</Th>
              <Th>Adress</Th>
              <Th>Registrerad</Th>
              <Th>Roll</Th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-6 text-center text-ios-secondaryLabel"
                >
                  Inga användare matchar filtret.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr
                  key={u.userId}
                  className="border-b border-border last:border-0 hover:bg-muted/30"
                >
                  <Td>
                    <Link
                      href={`/admin/users/${u.userId}`}
                      className="text-primary"
                    >
                      {u.firstName} {u.lastName}
                    </Link>
                    <div className="text-xs text-ios-secondaryLabel">
                      {u.email}
                    </div>
                  </Td>
                  <Td>{u.companyName || "—"}</Td>
                  <Td>{u.orgNumber || "—"}</Td>
                  <Td>{u.phone || "—"}</Td>
                  <Td>
                    {[u.address, u.city].filter(Boolean).join(", ") || "—"}
                  </Td>
                  <Td>{u.createdAt ? u.createdAt.slice(0, 10) : "—"}</Td>
                  <Td>
                    <RoleBadge role={u.role} />
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-2 text-start font-medium">{children}</th>;
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-4 py-3 align-top">{children}</td>;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-card p-4 shadow-sm">
      <div className="text-xs text-ios-secondaryLabel">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-ios-label">{value}</div>
    </div>
  );
}

function RoleBadge({ role }: { role: "user" | "admin" | "superadmin" }) {
  const color =
    role === "superadmin"
      ? "bg-primary/15 text-primary"
      : role === "admin"
        ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
        : "bg-muted text-ios-secondaryLabel";
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs ${color}`}>{role}</span>
  );
}
