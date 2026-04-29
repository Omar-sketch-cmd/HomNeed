import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const schema = z.object({
  customer_name: z.string().trim().min(1, "Name required").max(120),
  customer_phone: z.string().trim().min(4, "Phone required").max(30),
  customer_address: z.string().trim().min(4, "Address required").max(500),
  notes: z.string().max(500).optional(),
});

export default function Checkout() {
  const { items, total, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ customer_name: "", customer_phone: "", customer_address: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="min-h-screen"><Navbar />
        <div className="container py-20 text-center">
          <p className="font-display text-2xl">Cart is empty.</p>
          <Button onClick={() => navigate("/")} className="mt-4">Back to shop</Button>
        </div>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0].message);
      return;
    }
    setSubmitting(true);
    const payload = {
      customer_name: parsed.data.customer_name,
      customer_phone: parsed.data.customer_phone,
      customer_address: parsed.data.customer_address,
      notes: parsed.data.notes ?? null,
      items: items as any,
      total,
      status: "pending" as const,
    };
    const { data, error } = await supabase.from("orders").insert(payload).select("id").single();
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    clear();
    navigate(`/order-confirmation/${data.id}`);
  };

  return (
    <div className="min-h-screen"><Navbar />
      <div className="container py-10">
        <h1 className="mb-8 font-display text-4xl">Checkout</h1>
        <div className="grid gap-8 lg:grid-cols-[1fr,380px]">
          <form onSubmit={submit} className="space-y-5 rounded-2xl border-4 border-foreground bg-card p-6 shadow-pop-sm">
            <div>
              <Label htmlFor="name">Full name *</Label>
              <Input id="name" required maxLength={120} className="mt-1 border-2 border-foreground"
                value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="phone">Phone *</Label>
              <Input id="phone" required maxLength={30} className="mt-1 border-2 border-foreground"
                value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="address">Delivery address *</Label>
              <Textarea id="address" required maxLength={500} rows={3} className="mt-1 border-2 border-foreground"
                value={form.customer_address} onChange={(e) => setForm({ ...form, customer_address: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="notes">Order notes (optional)</Label>
              <Textarea id="notes" maxLength={500} rows={2} className="mt-1 border-2 border-foreground"
                value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <Button type="submit" disabled={submitting} size="lg" className="w-full shadow-pop-sm">
              {submitting ? "Placing order…" : `Place order — $${total.toFixed(2)}`}
            </Button>
            <p className="text-center text-xs text-muted-foreground">Cash on delivery • No account needed</p>
          </form>

          <aside className="h-fit rounded-2xl border-4 border-foreground bg-secondary p-6 shadow-pop">
            <h2 className="font-display text-2xl">Order summary</h2>
            <ul className="my-4 space-y-2 text-sm">
              {items.map((i) => (
                <li key={`${i.productId}-${i.color}`} className="flex justify-between gap-2">
                  <span className="truncate">{i.quantity}× {i.name} <span className="text-muted-foreground">({i.color})</span></span>
                  <span className="font-semibold">${(i.price * i.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t-2 border-foreground pt-3 flex justify-between font-display text-xl">
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
