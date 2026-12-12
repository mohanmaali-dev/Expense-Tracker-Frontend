import { Inbox, LoaderCircle, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";

export function PageLoader() {
  return <div className="flex min-h-64 items-center justify-center"><LoaderCircle className="size-7 animate-spin text-brand-700" aria-label="Loading" /></div>;
}

export function EmptyState({ title, description, action, icon }: { title: string; description: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-5 py-10 text-center sm:py-12">
      <div className="mb-4 flex size-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700">{icon ?? <Inbox className="size-6" />}</div>
      <h3 className="font-bold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center px-5 py-10 text-center sm:py-12">
      <div className="mb-3 flex size-11 items-center justify-center rounded-lg bg-red-50 text-danger">!</div>
      <p className="max-w-md text-sm text-muted">{message}</p>
      {onRetry && <Button className="mt-4" variant="secondary" size="sm" onClick={onRetry}><RotateCcw className="size-4" /> Try again</Button>}
    </div>
  );
}
