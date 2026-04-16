import Link from "next/link";
import { listMyInspections } from "@/lib/actions/inspections";
import { INSPECTION_RESULTS } from "@/lib/constants/inspection";
import {
  GroupedListContainer,
  GroupedListSection,
  GroupedListItem,
} from "@/components/ios/GroupedList";
import { Chevron } from "@/components/ios/Chevron";
import { Button } from "@/components/ui/button";
import { Plus, ClipboardCheck } from "lucide-react";

export default async function DeliveryListPage() {
  const items = await listMyInspections();

  return (
    <GroupedListContainer>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ios-label">Leveranskontroll</h1>
        <Button asChild size="sm">
          <Link href="/inspections/delivery/new">
            <Plus className="h-4 w-4" /> Ny kontroll
          </Link>
        </Button>
      </div>

      <GroupedListSection>
        {items.length === 0 ? (
          <div className="ios-cell text-ios-secondaryLabel">
            Inga kontroller ännu.
          </div>
        ) : (
          items.map((it) => {
            const deliveryLabel =
              INSPECTION_RESULTS.find(
                (r) => r.value === it.deliveryResult
              )?.label ?? (it.isDraft ? "Utkast" : "—");
            const title =
              [it.basicInfo.manufacturer, it.basicInfo.model]
                .filter(Boolean)
                .join(" ") || "Kontroll";
            const subtitle = [
              it.basicInfo.date || it.createdAt.slice(0, 10),
              it.isDraft ? "Utkast" : deliveryLabel,
              it.basicInfo.clinic,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <Link
                key={it.id}
                href={`/inspections/delivery/${it.id}`}
                className="ios-cell-button block"
              >
                <GroupedListItem
                  leading={<ClipboardCheck className="h-5 w-5" />}
                  title={title}
                  subtitle={subtitle || "—"}
                  trailing={<Chevron />}
                />
              </Link>
            );
          })
        )}
      </GroupedListSection>
    </GroupedListContainer>
  );
}
