import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, Sparkles, Lock } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b-4 border-foreground bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-gradient text-primary-foreground shadow-pop-sm">
            <Sparkles className="h-5 w-5" />
          </span>
          POPSHOP
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={({ isActive }) => `font-semibold transition-colors hover:text-primary ${isActive ? "text-primary" : ""}`}>
            Shop
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => `flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground ${isActive ? "text-foreground" : ""}`}>
            <Lock className="h-3.5 w-3.5" /> Admin
          </NavLink>
        </nav>
        <Button asChild variant="default" size="lg" className="relative shadow-pop-sm">
          <Link to="/cart">
            <ShoppingBag className="h-5 w-5" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && (
              <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground border-2 border-foreground animate-pop-in">
                {count}
              </span>
            )}
          </Link>
        </Button>
      </div>
    </header>
  );
}
