import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, ErrorState, PageLoader } from "@/components/ui/Feedback";
import { Input, Select } from "@/components/ui/FormFields";
import { Modal } from "@/components/ui/Modal";
import { groupsApi } from "@/features/groups/api";
import { queryClient } from "@/lib/queryClient";
import type { Group, GroupRole } from "@/types/api";
import { getErrorMessage } from "@/utils/error";

export function MembersPanel({ group }: { group: Group }) {
  const canManage = group.current_user_role !== "member";
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<GroupRole>("member");
  const members = useQuery({ queryKey: ["groups", group.id, "members"], queryFn: () => groupsApi.members(group.id) });
  const add = useMutation({ mutationFn: () => groupsApi.addMember(group.id, { email, role }), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["groups", group.id, "members"] }); queryClient.invalidateQueries({ queryKey: ["groups"] }); setOpen(false); setEmail(""); toast.success("Member added and notified"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  const remove = useMutation({ mutationFn: (id: string) => groupsApi.removeMember(group.id, id), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["groups", group.id, "members"] }); queryClient.invalidateQueries({ queryKey: ["groups"] }); toast.success("Member removed"); }, onError: (e) => toast.error(getErrorMessage(e)) });
  const removeMember = (id: string, name: string) => { if (window.confirm(`Remove ${name} from this group?`)) remove.mutate(id); };
  return (
    <Card>
      <CardHeader title="Group members" description="People who can view and share expenses." action={canManage ? <Button size="sm" onClick={() => setOpen(true)}><Plus className="size-4" /> Add member</Button> : undefined} />
      {members.isPending ? <PageLoader /> : members.isError ? <ErrorState message={getErrorMessage(members.error)} onRetry={() => members.refetch()} /> : !members.data.length ? <EmptyState icon={<UserPlus />} title="No members yet" description="Invite someone to start sharing expenses." /> : <div className="divide-y divide-border">{members.data.map((member) => <div key={member.user_id} className="flex items-center gap-3 px-5 py-4 sm:px-6"><Avatar name={member.full_name} /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{member.full_name}</p><p className="truncate text-sm text-muted">{member.email}</p></div><Badge tone={member.role === "owner" ? "brand" : "neutral"}>{member.role}</Badge>{canManage && member.role !== "owner" && <button className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-danger" onClick={() => removeMember(member.user_id, member.full_name)} aria-label={`Remove ${member.full_name}`}><Trash2 className="size-4" /></button>}</div>)}</div>}
      <Modal open={open} onClose={() => setOpen(false)} title="Add a member" description="The user must already have a verified Spendly account.">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}><Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="member@example.com" /><Select label="Role" value={role} onChange={(e) => setRole(e.target.value as GroupRole)}><option value="member">Member</option><option value="admin">Admin</option></Select><div className="flex justify-end gap-3 pt-2"><Button variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" loading={add.isPending}>Add member</Button></div></form>
      </Modal>
    </Card>
  );
}
