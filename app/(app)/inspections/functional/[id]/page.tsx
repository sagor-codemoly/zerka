import { notFound } from "next/navigation";
import { getMyFunctionalCheck } from "@/lib/actions/functionalChecks";
import { GroupedListContainer } from "@/components/ios/GroupedList";
import { FunctionalCheckDetail } from "@/components/inspection/FunctionalCheckDetail";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fc = await getMyFunctionalCheck(id);
  if (!fc) notFound();
  return (
    <GroupedListContainer>
      <FunctionalCheckDetail fc={fc} />
    </GroupedListContainer>
  );
}
