import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormFields";
import type { GroupInput } from "@/features/groups/api";

const schema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters").max(120),
  description: z.string().max(1000).optional(),
  currency: z.string().length(3),
});

type FormData = z.infer<typeof schema>;

export function GroupForm({ onSubmit, loading, onCancel }: { onSubmit: (data: GroupInput) => Promise<void>; loading: boolean; onCancel: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { currency: "INR" } });
  return (
    <form className="space-y-4" onSubmit={handleSubmit(async (data) => onSubmit({ ...data, description: data.description || null }))}>
      <Input label="Group name" placeholder="Goa trip, Flat 302…" error={errors.name?.message} {...register("name")} />
      <Textarea label="Description (optional)" placeholder="What is this group for?" error={errors.description?.message} {...register("description")} />
      <Select label="Currency" error={errors.currency?.message} {...register("currency")}>
        <option value="INR">INR — Indian Rupee</option><option value="USD">USD — US Dollar</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — British Pound</option><option value="AED">AED — UAE Dirham</option>
      </Select>
      <div className="flex justify-end gap-3 pt-2"><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit" loading={loading}>Create group</Button></div>
    </form>
  );
}
