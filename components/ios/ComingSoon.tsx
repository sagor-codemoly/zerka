import { GroupedListContainer } from "./GroupedList";

export function ComingSoon({
  title,
  note,
}: {
  title: string;
  note?: string;
}) {
  return (
    <GroupedListContainer>
      <div className="ios-group p-6 text-center">
        <h1 className="text-lg font-semibold text-ios-label">{title}</h1>
        {note ? (
          <p className="mt-2 text-sm text-ios-secondaryLabel">{note}</p>
        ) : null}
      </div>
    </GroupedListContainer>
  );
}
