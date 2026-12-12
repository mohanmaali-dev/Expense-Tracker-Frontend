import { useMutation } from "@tanstack/react-query";
import { Mail, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/FormFields";
import { profileApi } from "@/features/profile/api";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/utils/error";
import { formatDate } from "@/utils/format";

export function ProfilePage() {
  const { user, refreshUser } = useAuth(); const [name, setName] = useState(() => user?.full_name ?? "");
  const update = useMutation({ mutationFn: () => profileApi.update(name.trim()), onSuccess: async () => { await refreshUser(); toast.success("Profile updated"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  if (!user) return null;
  return (
    <div className="mx-auto max-w-4xl"><div className="mb-5 sm:mb-6"><p className="text-sm font-semibold text-brand-700">Account</p><h1 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">Profile</h1><p className="mt-1 text-muted">Manage your personal account information.</p></div>
      <Card className="mb-5 p-5 sm:p-6"><div className="flex flex-wrap items-center gap-4"><Avatar name={user.full_name} className="size-16 text-xl" /><div className="flex-1"><h2 className="text-xl font-bold">{user.full_name}</h2><p className="text-muted">{user.email}</p></div><Badge tone="success"><ShieldCheck className="mr-1 size-3" /> Verified</Badge></div></Card>
      <Card><CardHeader title="Personal information" description="This name is visible to people in your groups." /><form className="space-y-5 p-4 sm:p-5" onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 2) return toast.error("Name must contain at least 2 characters"); update.mutate(); }}><Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required /><div><span className="mb-1.5 block text-sm font-medium">Email address</span><div className="flex min-h-11 min-w-0 items-center gap-2 overflow-hidden rounded-lg border border-border bg-slate-50 px-3.5 text-muted"><Mail className="size-4 shrink-0" /><span className="min-w-0 truncate">{user.email}</span></div><p className="mt-1 text-sm text-muted">Email changes are not supported yet.</p></div><div className="flex items-center gap-2 text-sm text-muted"><UserRound className="size-4" /> Member since {formatDate(user.created_at)}</div><div className="flex justify-end"><Button type="submit" loading={update.isPending} disabled={name.trim() === user.full_name}>Save changes</Button></div></form></Card>
    </div>
  );
}
