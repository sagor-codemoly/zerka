import Link from "next/link";
import { listMyFunctionalChecks } from "@/lib/actions/functionalChecks";
import { FUNCTIONAL_CHECK_OVERALL_RESULTS } from "@/lib/constants/inspection";
import {
  GroupedListContainer,
  GroupedListSection,
  GroupedListItem,
} from "@/components/ios/GroupedList";
import { Chevron } from "@/components/ios/Chevron";
import { Button } from "@/components/ui/button";
import { Plus, Activity } from "lucide-react";

export default async function FunctionalListPage() {
  const items = await listMyFunctionalChecks();
  return (
    <GroupedListContainer>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ios-label">Funktionskontroll</h1>
        <Button asChild size="sm">
          <Link href="/inspections/functional/new">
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
            const resultLabel =
              FUNCTIONAL_CHECK_OVERALL_RESULTS.find(
                (r) => r.value === it.overallResult
              )?.label ?? "—";
            const subtitle = [
              it.createdAt.slice(0, 10),
              resultLabel,
              it.serialNumber && `SN ${it.serialNumber}`,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <Link
                key={it.id}
                href={`/inspections/functional/${it.id}`}
                className="ios-cell-button block"
              >
                <GroupedListItem
                  leading={<Activity className="h-5 w-5" />}
                  title={it.machineName}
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
