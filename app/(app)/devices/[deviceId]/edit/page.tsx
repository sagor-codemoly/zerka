import { notFound } from "next/navigation";
import { getMyDevice } from "@/lib/actions/devices";
import { GroupedListContainer } from "@/components/ios/GroupedList";
import { DeviceForm } from "@/components/device/DeviceForm";

export default async function Page({
  params,
}: {
  params: Promise<{ deviceId: string }>;
}) {
  const { deviceId } = await params;
  const device = await getMyDevice(deviceId);
  if (!device) notFound();
  return (
    <GroupedListContainer>
      <h1 className="text-2xl font-semibold text-ios-label">Redigera maskin</h1>
      <DeviceForm initial={device} />
    </GroupedListContainer>
  );
}
