import { NewClientForm } from "@/components/client/NewClientForm";
import { GroupedListContainer } from "@/components/ios/GroupedList";

export default function NewClient() {
  return (
    <GroupedListContainer>
      <h1 className="text-2xl font-semibold text-ios-label">Ny kund</h1>
      <div className="rounded-xl bg-ios-cellBg p-4">
        <NewClientForm />
      </div>
    </GroupedListContainer>
  );
}
