import { notFound } from "next/navigation";
import { getMyInspection } from "@/lib/actions/inspections";
import { GroupedListContainer } from "@/components/ios/GroupedList";
import { InspectionDetail } from "@/components/inspection/InspectionDetail";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const inspection = await getMyInspection(id);
  if (!inspection) notFound();
  return (
    <GroupedListContainer>
      <InspectionDetail inspection={inspection} />
    </GroupedListContainer>
  );
}
