import type { ReactNode } from "react";
import { cn } from "@/utils/styles";

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "brand" | "success" | "danger" }) {
  const colors = { neutral: "bg-slate-100 text-slate-700", brand: "bg-brand-50 text-brand-800", success: "bg-green-50 text-green-700", danger: "bg-red-50 text-red-700" };
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize", colors[tone])}>{children}</span>;
}
