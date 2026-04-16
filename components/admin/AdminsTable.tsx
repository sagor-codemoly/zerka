"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { AdminUserRow } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";

type Props = {
  admins: AdminUserRow[];
  currentUserId: string;
};

export function AdminsTable({ admins, currentUserId }: Props) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  const demote = async (userId: string) => {
    if (!confirm("Ta bort admin-rättigheter?")) return;
    setBusy(userId);
    try {
      const res = await fetch(`/api/admin/roles?userId=${userId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("failed");
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="border-b border-border bg-muted/40 text-xs uppercase text-ios-secondaryLabel">
          <tr>
            <Th>Namn</Th>
            <Th>E-post</Th>
            <Th>Företag</Th>
            <Th>Roll</Th>
            <Th>Åtgärd</Th>
          </tr>
        </thead>
        <tbody>
          {admins.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-6 text-center text-ios-secondaryLabel"
              >
                Inga admins.
              </td>
            </tr>
          ) : (
            admins.map((a) => {
              const isSelf = a.userId === currentUserId;
              const isSuper = a.role === "superadmin";
              return (
                <tr
                  key={a.userId}
                  className="border-b border-border last:border-0 hover:bg-muted/30"
                >
                  <Td>
                    {a.firstName} {a.lastName}
                  </Td>
                  <Td>{a.email}</Td>
                  <Td>{a.companyName || "—"}</Td>
                  <Td>
                    <span
                      className={
                        isSuper
                          ? "rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary"
                          : "rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-400"
                      }
                    >
                      {a.role}
                    </span>
                  </Td>
                  <Td>
                    {isSuper ? (
                      <span className="text-xs text-ios-secondaryLabel">
                        {isSelf ? "dig själv" : "skyddad"}
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={busy === a.userId}
                        onClick={() => demote(a.userId)}
                      >
                        Ta bort admin
                      </Button>
                    )}
                  </Td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-2 text-start font-medium">{children}</th>;
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-4 py-3 align-top">{children}</td>;
}
