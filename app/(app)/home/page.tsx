import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  GroupedListContainer,
  GroupedListSection,
  GroupedListItem,
} from "@/components/ios/GroupedList";
import { Chevron } from "@/components/ios/Chevron";
import {
  Sparkles,
  MessageSquareText,
  Users,
  ClipboardCheck,
  Activity,
  HardDrive,
  Palette,
} from "lucide-react";

export default async function HomePage() {
  const t = await getTranslations("home");

  return (
    <GroupedListContainer>
      <GroupedListSection title={t("sections.treatment")}>
        <Link href="/treatments/new" className="ios-cell-button block">
          <GroupedListItem
            leading={<Sparkles className="h-5 w-5" />}
            title={t("items.newTreatment")}
            trailing={<Chevron />}
          />
        </Link>
        <Link href="/consultations/new" className="ios-cell-button block">
          <GroupedListItem
            leading={<MessageSquareText className="h-5 w-5" />}
            title={t("items.newConsultation")}
            trailing={<Chevron />}
          />
        </Link>
        <Link href="/clients" className="ios-cell-button block">
          <GroupedListItem
            leading={<Users className="h-5 w-5" />}
            title={t("items.yourClients")}
            trailing={<Chevron />}
          />
        </Link>
      </GroupedListSection>

      <GroupedListSection title={t("sections.controls")}>
        <Link href="/inspections/delivery" className="ios-cell-button block">
          <GroupedListItem
            leading={<ClipboardCheck className="h-5 w-5" />}
            title={t("items.deliveryInspection")}
            trailing={<Chevron />}
          />
        </Link>
        <Link href="/inspections/functional" className="ios-cell-button block">
          <GroupedListItem
            leading={<Activity className="h-5 w-5" />}
            title={t("items.functionalCheck")}
            trailing={<Chevron />}
          />
        </Link>
      </GroupedListSection>

      <GroupedListSection title={t("sections.register")}>
        <Link href="/devices" className="ios-cell-button block">
          <GroupedListItem
            leading={<HardDrive className="h-5 w-5" />}
            title={t("items.yourMachines")}
            trailing={<Chevron />}
          />
        </Link>
      </GroupedListSection>

      <GroupedListSection title={t("sections.appearance")}>
        <Link href="/appearance" className="ios-cell-button block">
          <GroupedListItem
            leading={<Palette className="h-5 w-5" />}
            title={t("items.theme")}
            trailing={<Chevron />}
          />
        </Link>
      </GroupedListSection>
    </GroupedListContainer>
  );
}
