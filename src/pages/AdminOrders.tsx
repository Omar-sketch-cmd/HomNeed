import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tables, Database } from "@/integrations/supabase/types";
import AdminLayout from "@/components/AdminLayout";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

type Order = Tables<"orders">;
type Status = Database["public"]["Enums"]["order_status"];

const STATUSES: Status[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

const STATUS_STYLES: Record<Status, string> = {
  pending: "bg-secondary text-secondary-foreground",
  confirmed: "bg-accent text-accent-foreground",
  shipped: "bg-primary text-primary-foreground",
  delivered: "bg-success text-success-foreground",
  cancelled: "bg-destructive text-destructive-foreground",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<Status | "all">("all");

  const load = async () => {
    let q = supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data, error } = await q;
    if (error) toast.error(error.message);
    setOrders(data ?? []);
  };

  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (id: string, status: Status) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`Order → ${status}`);
    load();
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl">Orders</h1>
          <p className="text-sm text-muted-foreground">{orders.length} {filter === "all" ? "total" : filter}</p>
        </div>
        <Select value={filter} onValueChange={(v) => setFilter(v as Status | "all")}>
          <SelectTrigger className="w-44 border-2 border-foreground"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {orders.map((o) => {
          const items = (o.items as any[]) ?? [];
          return (
            <div key={o.id} className="rounded-2xl border-4 border-foreground bg-card p-5 shadow-pop-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8).toUpperCase()}</span>
                    <span className={`rounded-full border-2 border-foreground px-2.5 py-0.5 text-xs font-bold ${STATUS_STYLES[o.status]}`}>
                      {o.status}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-lg">{o.customer_name}</p>
                  <p className="text-sm text-muted-foreground">{o.customer_phone} · {new Date(o.created_at).toLocaleString()}</p>
                  <p className="mt-1 text-sm">{o.customer_address}</p>
                  {o.notes && <p className="mt-1 text-xs italic text-muted-foreground">"{o.notes}"</p>}
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl text-primary">${Number(o.total).toFixed(2)}</p>
                  <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v as Status)}>
                    <SelectTrigger className="mt-2 w-36 border-2 border-foreground"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-4 border-t-2 border-border pt-3">
                <ul className="space-y-1 text-sm">
                  {items.map((i: any, idx: number) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="inline-block h-3 w-3 rounded-full border border-foreground" style={{ background: i.color }} />
                      <span className="font-semibold">{i.quantity}×</span> {i.name}
                      <span className="text-muted-foreground">({i.color})</span>
                      <span className="ml-auto">${(Number(i.price) * Number(i.quantity)).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
        {orders.length === 0 && (
          <div className="rounded-2xl border-4 border-dashed border-foreground p-12 text-center text-muted-foreground">
            No orders yet.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
