import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormFields";
import { loginSchema, type LoginFormData } from "@/features/auth/schemas";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/utils/error";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (data: LoginFormData) => {
    try {
      await login(data);
      toast.success("Welcome back");
      navigate((location.state as { from?: string } | null)?.from ?? "/dashboard", { replace: true });
    } catch (error) { toast.error(getErrorMessage(error)); }
  };

  return (
    <div>
      <p className="text-sm font-semibold text-brand-700">Welcome back</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Sign in to Spendly</h1>
      <p className="mt-2 text-base text-muted">Enter your details to continue to your dashboard.</p>
      <form className="mt-8 space-y-5" onSubmit={handleSubmit(submit)} noValidate>
        <Input label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <Input label="Password" type="password" autoComplete="current-password" placeholder="Your password" error={errors.password?.message} {...register("password")} />
        <Button className="w-full" type="submit" loading={isSubmitting}>Sign in</Button>
      </form>
      <p className="mt-7 text-center text-sm text-muted">New to Spendly? <Link className="font-semibold text-brand-700 hover:text-brand-800" to="/register">Create an account</Link></p>
    </div>
  );
}
