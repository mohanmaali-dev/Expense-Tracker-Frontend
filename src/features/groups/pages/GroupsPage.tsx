import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus, UsersRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { GroupCard } from "@/features/groups/components/GroupCard";
import { GroupForm } from "@/features/groups/components/GroupForm";
import { groupsApi, type GroupInput } from "@/features/groups/api";
import { queryClient } from "@/lib/queryClient";
import { getErrorMessage } from "@/utils/error";

export function GroupsPage() {
  const [open, setOpen] = useState(false);
  const groups = useQuery({ queryKey: ["groups"], queryFn: groupsApi.list });
  const create = useMutation({ mutationFn: groupsApi.create, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["groups"] }); setOpen(false); toast.success("Group created"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  const submit = async (data: GroupInput) => { await create.mutateAsync(data); };
  return (
    <>
      <div className="mb-5 flex items-start justify-between gap-3 sm:mb-6"><div className="min-w-0"><p className="text-sm font-semibold text-brand-700">Shared spending</p><h1 className="mt-0.5 truncate text-2xl font-bold tracking-tight sm:text-3xl">Groups</h1><p className="mt-1 hidden text-muted sm:block">Trips, households, and teams in one place.</p></div><Button className="shrink-0" size="sm" onClick={() => setOpen(true)}><Plus className="size-4" /> <span className="hidden sm:inline">New group</span><span className="sm:hidden">New</span></Button></div>
      {groups.isPending ? <PageLoader /> : groups.isError ? <ErrorState message={getErrorMessage(groups.error)} onRetry={() => groups.refetch()} /> : !groups.data.length ? <div className="rounded-xl border border-border bg-white"><EmptyState icon={<UsersRound />} title="Create your first group" description="Groups keep shared expenses and balances organized for everyone involved." action={<Button onClick={() => setOpen(true)}><Plus className="size-4" /> Create group</Button>} /></div> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{groups.data.map((group) => <GroupCard group={group} key={group.id} />)}</div>}
      <Modal open={open} onClose={() => setOpen(false)} title="Create a group" description="You can invite members after creating it."><GroupForm onSubmit={submit} loading={create.isPending} onCancel={() => setOpen(false)} /></Modal>
    </>
  );
}
