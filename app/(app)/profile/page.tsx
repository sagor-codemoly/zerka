import { getTranslations } from "next-intl/server";
import { getMyProfile } from "@/lib/actions/profile";
import { listMyStaff } from "@/lib/actions/staff";
import { signOutAction } from "@/lib/actions/session";
import {
  GroupedListContainer,
  GroupedListSection,
} from "@/components/ios/GroupedList";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { StaffMembersSection } from "@/components/profile/StaffMembersSection";

export default async function ProfilePage() {
  const t = await getTranslations("common");
  const [profile, staff] = await Promise.all([
    getMyProfile(),
    listMyStaff(),
  ]);

  const initialProfile = profile ?? {
    firstName: "",
    lastName: "",
    companyName: "",
    orgNumber: "",
    phone: "",
    address: "",
    city: "",
    clinicName: "",
    managerName: "",
  };

  return (
    <GroupedListContainer>
      <GroupedListSection>
        <div className="p-4">
          <ProfileForm initial={initialProfile} />
        </div>
      </GroupedListSection>

      <StaffMembersSection initial={staff} />

      <form action={signOutAction}>
        <Button type="submit" variant="destructive" className="w-full">
          {t("signOut")}
        </Button>
      </form>
    </GroupedListContainer>
  );
}
