import { ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * RTL-aware iOS-style chevron. Flips for Arabic automatically via CSS.
 */
export function Chevron({ className }: { className?: string }) {
  return (
    <>
      <ChevronRight className={cn("h-4 w-4 rtl:hidden", className)} />
      <ChevronLeft className={cn("h-4 w-4 hidden rtl:block", className)} />
    </>
  );
}
