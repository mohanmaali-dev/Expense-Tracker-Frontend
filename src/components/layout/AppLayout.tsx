import {
  LayoutDashboard,
  LogOut,
  Plus,
  ReceiptText,
  UserRound,
  UsersRound,
  Wallet,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/styles";

const navigation = [
  { to: "/dashboard", label: "Home", desktopLabel: "Overview", icon: LayoutDashboard },
  { to: "/expenses", label: "Expenses", desktopLabel: "My expenses", icon: ReceiptText },
  { to: "/groups", label: "Groups", desktopLabel: "Shared groups", icon: UsersRound },
  { to: "/profile", label: "Profile", desktopLabel: "Profile", icon: UserRound },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => {
    await logout();
    toast.success("Signed out");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[252px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-border bg-white lg:flex">
        <div className="flex h-18 items-center gap-2.5 px-5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-brand-700 text-white">
            <Wallet className="size-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-foreground">Spendly</span>
        </div>

        <div className="px-3 pt-3">
          <Link
            to="/expenses?new=1"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-brand-800"
          >
            <Plus className="size-4" /> Add expense
          </Link>
        </div>

        <nav className="mt-5 flex-1 space-y-1 px-3" aria-label="Main navigation">
          {navigation.map(({ to, desktopLabel, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold",
                isActive
                  ? "bg-brand-50 text-brand-800"
                  : "text-slate-600 hover:bg-slate-50 hover:text-foreground",
              )}
            >
              <Icon className="size-5" />
              {desktopLabel}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <Link to="/profile" className="mb-1 flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
            <Avatar name={user?.full_name ?? "User"} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.full_name}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-muted hover:bg-red-50 hover:text-danger"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur lg:hidden">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-700 text-white">
              <Wallet className="size-4" />
            </span>
            Spendly
          </Link>
          <Link to="/profile" aria-label="Open profile"><Avatar name={user?.full_name ?? "User"} /></Link>
        </header>

        <main className="mx-auto min-w-0 w-full max-w-[1440px] overflow-x-hidden px-4 pt-5 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-6 lg:overflow-visible lg:px-8 lg:py-8 xl:px-10">
          <Outlet />
        </main>

        <nav className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-white/97 px-1 pt-1.5 backdrop-blur lg:hidden" aria-label="Mobile navigation">
          {navigation.slice(0, 2).map(({ to, label, icon: Icon }) => (
            <MobileNavItem key={to} to={to} label={label} icon={Icon} />
          ))}
          <Link to="/expenses?new=1" className="flex flex-col items-center justify-end gap-1 pb-1 text-xs font-semibold text-brand-800" aria-label="Add expense">
            <span className="-mt-6 flex size-12 items-center justify-center rounded-full border-4 border-background bg-brand-700 text-white shadow-md">
              <Plus className="size-5" />
            </span>
            Add
          </Link>
          {navigation.slice(2).map(({ to, label, icon: Icon }) => (
            <MobileNavItem key={to} to={to} label={label} icon={Icon} />
          ))}
        </nav>
      </div>
    </div>
  );
}

function MobileNavItem({ to, label, icon: Icon }: { to: string; label: string; icon: typeof LayoutDashboard }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cn(
        "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium",
        isActive ? "text-brand-700" : "text-slate-500",
      )}
    >
      <Icon className="size-5" />
      {label}
    </NavLink>
  );
}
