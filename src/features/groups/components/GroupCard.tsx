import { UsersRound, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { Group } from "@/types/api";

export function GroupCard({ group }: { group: Group }) {
  return (
    <Link to={`/groups/${group.id}`} className="group block rounded-xl focus:outline-none">
      <Card className="h-full p-4 transition hover:border-brand-200 hover:shadow-[0_5px_18px_rgb(15_23_42/0.07)] sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <WalletCards className="size-5" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wide text-muted">{group.currency}</span>
        </div>
        <h3 className="mt-4 truncate text-lg font-bold group-hover:text-brand-800">{group.name}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-muted">
          {group.description || "Shared expenses for this group."}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3">
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <UsersRound className="size-4" /> {group.member_count} {group.member_count === 1 ? "member" : "members"}
          </span>
          <Badge tone="brand">{group.current_user_role}</Badge>
        </div>
      </Card>
    </Link>
  );
}
