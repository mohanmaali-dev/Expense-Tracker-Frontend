import { ReceiptText, ShieldCheck, Wallet } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden bg-brand-800 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <Link to="/" className="flex items-center gap-3 text-xl font-bold"><span className="flex size-10 items-center justify-center rounded-lg bg-white/15"><Wallet /></span> Spendly</Link>
        <div className="max-w-xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-200">Your money, clearly organized</p>
          <h1 className="text-4xl font-bold leading-tight xl:text-5xl">Track personal spending and split shared costs.</h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-brand-100">Understand where your money goes, manage group expenses, and settle balances without spreadsheets.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-white/10 p-4"><ReceiptText className="mb-3 size-6 text-brand-200" /><p className="font-semibold">Personal insights</p><p className="mt-1 text-sm text-brand-100">See monthly spending by category.</p></div>
            <div className="rounded-xl bg-white/10 p-4"><ShieldCheck className="mb-3 size-6 text-brand-200" /><p className="font-semibold">Private and secure</p><p className="mt-1 text-sm text-brand-100">Verified accounts and protected access.</p></div>
          </div>
        </div>
        <p className="text-sm text-brand-200">A calmer way to manage everyday spending.</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-10 flex items-center gap-2 text-xl font-bold text-brand-800 lg:hidden"><ReceiptText /> Spendly</Link>
          <Outlet />
        </div>
      </section>
    </main>
  );
}
