import { initials } from "@/utils/format";
import { cn } from "@/utils/styles";

export function Avatar({ name, className }: { name: string; className?: string }) {
  return <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800", className)}>{initials(name)}</span>;
}
