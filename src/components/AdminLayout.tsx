import { ReactNode } from "react";
import { Link, NavLink, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { LogOut, Package, ShoppingBag, Sparkles } from "lucide-react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div className="grid min-h-screen place-items-center">Loading…</div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div className="rounded-2xl border-4 border-foreground bg-card p-8 shadow-pop max-w-md">
          <h1 className="font-display text-2xl">Not an admin</h1>
          <p className="mt-2 text-muted-foreground">This account doesn't have admin access.</p>
          <Button onClick={async () => { await signOut(); navigate("/admin/login"); }} className="mt-4">Sign out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b-4 border-foreground bg-card">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2 font-display text-xl">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-gradient text-primary-foreground shadow-pop-sm">
              <Sparkles className="h-5 w-5" />
            </span>
            POPSHOP · Admin
          </Link>
          <nav className="flex items-center gap-1">
            <NavTab to="/admin" icon={<Package className="h-4 w-4" />} label="Products" />
            <NavTab to="/admin/orders" icon={<ShoppingBag className="h-4 w-4" />} label="Orders" />
            <Button variant="ghost" size="sm" onClick={async () => { await signOut(); navigate("/admin/login"); }}>
              <LogOut className="h-4 w-4" />
            </Button>
          </nav>
        </div>
      </header>
      <main className="container py-8">{children}</main>
    </div>
  );
}

function NavTab({ to, icon, label }: { to: string; icon: ReactNode; label: string }) {
  return (
    <NavLink to={to} end
      className={({ isActive }) =>
        `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
          isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted"
        }`
      }>
      {icon} <span className="hidden sm:inline">{label}</span>
    </NavLink>
  );
}
