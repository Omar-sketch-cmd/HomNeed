import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Trash2, ArrowRight } from "lucide-react";

export default function Cart() {
  const { items, total, remove, setQty } = useCart();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-10">
        <h1 className="mb-8 font-display text-4xl">Your cart</h1>
        {items.length === 0 ? (
          <div className="rounded-2xl border-4 border-dashed border-foreground p-12 text-center">
            <p className="font-display text-2xl">It's empty in here</p>
            <Button asChild className="mt-4 shadow-pop-sm"><Link to="/">Start shopping</Link></Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr,360px]">
            <div className="space-y-4">
              {items.map((i) => (
                <div key={`${i.productId}-${i.color}`} className="flex items-center gap-4 rounded-2xl border-4 border-foreground bg-card p-4 shadow-pop-sm">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-foreground bg-muted">
                    {i.image_url ? <img src={i.image_url} alt={i.name} className="h-full w-full object-cover" /> : <div className="h-full w-full bg-hero-gradient" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display truncate">{i.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <span className="inline-block h-3 w-3 rounded-full border border-foreground" style={{ background: i.color }} />
                      {i.color}
                    </p>
                    <div className="mt-1 flex items-center rounded-md border-2 border-foreground w-fit">
                      <button className="px-2 font-bold" onClick={() => setQty(i.productId, i.color, i.quantity - 1)}>−</button>
                      <span className="w-6 text-center text-sm font-bold">{i.quantity}</span>
                      <button className="px-2 font-bold" onClick={() => setQty(i.productId, i.color, i.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg">${(i.price * i.quantity).toFixed(2)}</p>
                    <button onClick={() => remove(i.productId, i.color)} className="mt-1 text-sm text-destructive hover:underline inline-flex items-center gap-1">
                      <Trash2 className="h-3 w-3" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <aside className="h-fit rounded-2xl border-4 border-foreground bg-secondary p-6 shadow-pop">
              <h2 className="font-display text-2xl">Summary</h2>
              <div className="my-4 flex justify-between font-semibold">
                <span>Subtotal</span><span>${total.toFixed(2)}</span>
              </div>
              <div className="mb-4 flex justify-between text-sm text-muted-foreground">
                <span>Delivery</span><span>Calculated at delivery</span>
              </div>
              <div className="border-t-2 border-foreground pt-4 flex justify-between font-display text-xl">
                <span>Total</span><span>${total.toFixed(2)}</span>
              </div>
              <Button onClick={() => navigate("/checkout")} size="lg" className="mt-6 w-full shadow-pop-sm">
                Checkout <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
