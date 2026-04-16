import Link from "next/link";
import { listMyDevices } from "@/lib/actions/devices";
import { DEVICE_STATUSES } from "@/lib/constants/device";
import {
  GroupedListContainer,
  GroupedListSection,
  GroupedListItem,
} from "@/components/ios/GroupedList";
import { Chevron } from "@/components/ios/Chevron";
import { Button } from "@/components/ui/button";
import { Plus, HardDrive } from "lucide-react";

export default async function DevicesPage() {
  const devices = await listMyDevices();
  return (
    <GroupedListContainer>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ios-label">Dina maskiner</h1>
        <Button asChild size="sm">
          <Link href="/devices/new">
            <Plus className="h-4 w-4" /> Ny maskin
          </Link>
        </Button>
      </div>

      <GroupedListSection>
        {devices.length === 0 ? (
          <div className="ios-cell text-ios-secondaryLabel">
            Inga maskiner ännu.
          </div>
        ) : (
          devices.map((d) => {
            const statusLabel =
              DEVICE_STATUSES.find((s) => s.value === d.status)?.label ??
              d.status;
            const title =
              [d.identity.manufacturer, d.identity.model]
                .filter(Boolean)
                .join(" ") || "Maskin";
            const subtitle = [
              d.identity.serial && `SN ${d.identity.serial}`,
              statusLabel,
              d.location.clinic,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <Link
                key={d.id}
                href={`/devices/${d.id}`}
                className="ios-cell-button block"
              >
                <GroupedListItem
                  leading={<HardDrive className="h-5 w-5" />}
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
