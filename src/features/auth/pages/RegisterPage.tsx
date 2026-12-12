import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormFields";
import { authApi } from "@/features/auth/api";
import { registerSchema, type RegisterFormData } from "@/features/auth/schemas";
import { getErrorMessage } from "@/utils/error";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });
  const submit = async (form: RegisterFormData) => {
    const data = { full_name: form.full_name, email: form.email, password: form.password };
    try {
      await authApi.register(data);
      toast.success("Account created. Check your email for the code.");
      navigate(`/verify-email?email=${encodeURIComponent(data.email)}`);
    } catch (error) { toast.error(getErrorMessage(error)); }
  };
  return (
    <div>
      <p className="text-sm font-semibold text-brand-700">Get started</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-2 text-base text-muted">Set up your profile in less than a minute.</p>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <Input label="Full name" autoComplete="name" placeholder="Your full name" error={errors.full_name?.message} {...register("full_name")} />
        <Input label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <Input label="Password" type="password" autoComplete="new-password" placeholder="At least 8 characters" error={errors.password?.message} {...register("password")} />
        <Input label="Confirm password" type="password" autoComplete="new-password" placeholder="Repeat your password" error={errors.confirm_password?.message} {...register("confirm_password")} />
        <Button className="w-full" type="submit" loading={isSubmitting}>Create account</Button>
      </form>
      <p className="mt-7 text-center text-sm text-muted">Already have an account? <Link className="font-semibold text-brand-700" to="/login">Sign in</Link></p>
    </div>
  );
}
