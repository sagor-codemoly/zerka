import * as React from "react";
import { cn } from "@/lib/utils";

export function GroupedListContainer({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[640px] space-y-6 p-4", className)}
      {...props}
    />
  );
}

export function GroupedListSection({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      {title ? <h2 className="ios-section-header">{title}</h2> : null}
      <div className="ios-group">{children}</div>
    </section>
  );
}

export type GroupedListItemProps = {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
  destructive?: boolean;
};

export const GroupedListItem = React.forwardRef<
  HTMLDivElement,
  GroupedListItemProps & React.HTMLAttributes<HTMLDivElement>
>(function GroupedListItem(
  { leading, title, subtitle, trailing, className, destructive, ...rest },
  ref
) {
  return (
    <div ref={ref} className={cn("ios-cell", className)} {...rest}>
      {leading ? (
        <span className="flex h-7 w-7 items-center justify-center text-ios-tint">
          {leading}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <span
          className={cn(
            "ios-cell-title truncate",
            destructive && "text-ios-destructive"
          )}
        >
          {title}
        </span>
        {subtitle ? (
          <span className="ios-cell-subtitle truncate">{subtitle}</span>
        ) : null}
      </div>
      {trailing ? <span className="ios-cell-chevron">{trailing}</span> : null}
    </div>
  );
});
