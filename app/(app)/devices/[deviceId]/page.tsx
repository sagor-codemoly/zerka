import { notFound } from "next/navigation";
import { getMyDevice } from "@/lib/actions/devices";
import { GroupedListContainer } from "@/components/ios/GroupedList";
import { DeviceDetail } from "@/components/device/DeviceDetail";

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
      <DeviceDetail device={device} />
    </GroupedListContainer>
  );
}
