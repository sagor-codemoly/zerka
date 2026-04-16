import Link from "next/link";
import { listMyClients } from "@/lib/actions/clients";
import {
  GroupedListContainer,
  GroupedListSection,
  GroupedListItem,
} from "@/components/ios/GroupedList";
import { Chevron } from "@/components/ios/Chevron";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function ClientsPage() {
  const clients = await listMyClients();

  return (
    <GroupedListContainer>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ios-label">Dina kunder</h1>
        <Button asChild size="sm">
          <Link href="/clients/new">
            <Plus className="h-4 w-4" /> Ny kund
          </Link>
        </Button>
      </div>

      <GroupedListSection>
        {clients.length === 0 ? (
          <div className="ios-cell text-ios-secondaryLabel">
            Inga kunder ännu. Skapa din första kund ovan.
          </div>
        ) : (
          clients.map((c) => (
            <Link
              key={c.id}
              href={`/clients/${c.id}/info`}
              className="ios-cell-button block"
            >
              <GroupedListItem
                title={`${c.firstName} ${c.lastName}`}
                subtitle={c.phone || c.email || "—"}
                trailing={<Chevron />}
              />
            </Link>
          ))
        )}
      </GroupedListSection>
    </GroupedListContainer>
  );
}
