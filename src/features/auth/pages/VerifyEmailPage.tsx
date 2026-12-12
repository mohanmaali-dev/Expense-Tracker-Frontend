import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormFields";
import { authApi } from "@/features/auth/api";
import { otpSchema, type OtpFormData } from "@/features/auth/schemas";
import { getErrorMessage } from "@/utils/error";

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const email = params.get("email") ?? "";
  const [resending, setResending] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<OtpFormData>({ resolver: zodResolver(otpSchema) });
  const submit = async (data: OtpFormData) => {
    if (!email) return toast.error("Email address is missing. Please register again.");
    try { await authApi.verifyEmail({ email, otp: data.otp }); toast.success("Email verified. You can now sign in."); navigate("/login"); }
    catch (error) { toast.error(getErrorMessage(error)); }
  };
  const resend = async () => {
    if (!email) return;
    setResending(true);
    try { const result = await authApi.resendOtp(email); toast.success(result.message); }
    catch (error) { toast.error(getErrorMessage(error)); }
    finally { setResending(false); }
  };
  return (
    <div>
      <div className="mb-6 flex size-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><MailCheck /></div>
      <h1 className="text-3xl font-bold tracking-tight">Verify your email</h1>
      <p className="mt-2 text-base leading-6 text-muted">We sent a 6-digit code to <strong className="text-foreground">{email || "your email"}</strong>. It expires in 10 minutes.</p>
      <form className="mt-8 space-y-5" onSubmit={handleSubmit(submit)} noValidate>
        <Input label="Verification code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="text-center text-xl tracking-[0.35em]" placeholder="000000" error={errors.otp?.message} {...register("otp")} />
        <Button className="w-full" type="submit" loading={isSubmitting}>Verify email</Button>
      </form>
      <div className="mt-6 flex items-center justify-between text-sm"><button className="font-semibold text-brand-700 disabled:opacity-50" disabled={!email || resending} onClick={resend}>{resending ? "Sending…" : "Resend code"}</button><Link className="text-muted hover:text-foreground" to="/login">Back to sign in</Link></div>
    </div>
  );
}
