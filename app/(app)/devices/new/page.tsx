import { GroupedListContainer } from "@/components/ios/GroupedList";
import { DeviceForm } from "@/components/device/DeviceForm";

export default function NewDevicePage() {
  return (
    <GroupedListContainer>
      <h1 className="text-2xl font-semibold text-ios-label">Ny maskin</h1>
      <DeviceForm />
    </GroupedListContainer>
  );
}
