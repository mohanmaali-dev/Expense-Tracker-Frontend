import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/styles";

type BaseProps = { label: string; error?: string; hint?: string };

const fieldClass = "w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-base text-foreground shadow-sm placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-3 focus:ring-brand-100";

export function Input({ label, error, hint, className, id, ...props }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const inputId = id ?? props.name;
  return (
    <label className="block" htmlFor={inputId}>
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      <input id={inputId} className={cn(fieldClass, error && "border-red-400", className)} {...props} />
      {error ? <span className="mt-1 block text-sm text-danger">{error}</span> : hint ? <span className="mt-1 block text-sm text-muted">{hint}</span> : null}
    </label>
  );
}

export function Select({ label, error, children, className, id, ...props }: BaseProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const inputId = id ?? props.name;
  return (
    <label className="block" htmlFor={inputId}>
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      <select id={inputId} className={cn(fieldClass, "appearance-none bg-[linear-gradient(45deg,transparent_50%,#64748b_50%),linear-gradient(135deg,#64748b_50%,transparent_50%)] bg-[position:calc(100%-16px)_50%,calc(100%-11px)_50%] bg-[size:5px_5px,5px_5px] bg-no-repeat pr-9", error && "border-red-400", className)} {...props}>
        {children}
      </select>
      {error && <span className="mt-1 block text-sm text-danger">{error}</span>}
    </label>
  );
}

export function Textarea({ label, error, className, id, ...props }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const inputId = id ?? props.name;
  return (
    <label className="block" htmlFor={inputId}>
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      <textarea id={inputId} className={cn(fieldClass, "min-h-24 resize-y", error && "border-red-400", className)} {...props} />
      {error && <span className="mt-1 block text-sm text-danger">{error}</span>}
    </label>
  );
}
