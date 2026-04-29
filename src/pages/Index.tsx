import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { Flame, Truck, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import grill from "@/assets/bbq-grill.jpg";
import tools from "@/assets/bbq-tools.jpg";
import charcoal from "@/assets/bbq-charcoal.jpg";
import sauce from "@/assets/bbq-sauce.jpg";
import apron from "@/assets/bbq-apron.jpg";
import smoker from "@/assets/bbq-smoker.jpg";

type Product = Tables<"products">;

const DELIVERY_PRICE = 7; // DT — frais de livraison fixes

const IMG: Record<string, string> = {
  "bbq-grill": grill, "bbq-tools": tools, "bbq-charcoal": charcoal,
  "bbq-sauce": sauce, "bbq-apron": apron, "bbq-smoker": smoker,
};
const resolveImg = (url: string | null) =>
  !url ? null : IMG[url] ?? (url.startsWith("http") ? url : null);

const fmt = (n: number) => `${n.toFixed(2)} DT`;

const orderSchema = z.object({
  customer_name: z.string().trim().min(2, "Nom trop court").max(120),
  customer_phone: z.string().trim().min(8, "Numéro invalide").max(20),
  customer_address: z.string().trim().min(5, "Adresse trop courte").max(500),
});

export default function Index() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Product | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Smokehouse — Produits BBQ premium";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Grills, outils, charbon et sauces BBQ. Livraison rapide en Tunisie. Paiement à la livraison.");
  }, []);

  useEffect(() => {
    supabase.from("products").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { setProducts(data ?? []); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen">
      <header className="border-b bg-background">
        <div className="container flex h-16 items-center gap-2">
          <Flame className="h-6 w-6 text-primary" />
          <h1 className="font-display text-2xl font-bold">Smokehouse</h1>
          <span className="ml-auto hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
            <Truck className="h-4 w-4" /> Livraison {DELIVERY_PRICE} DT
          </span>
        </div>
      </header>

      <section className="border-b bg-secondary/40">
        <div className="container py-12 text-center md:py-16">
          <h2 className="font-display text-4xl font-extrabold md:text-5xl">Produits BBQ premium</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Grills, outils, charbon et sauces — sélection pour les vrais pitmasters. Paiement à la livraison.
          </p>
        </div>
      </section>

      <section className="container py-12">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">Aucun produit disponible.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => {
              const src = resolveImg(p.image_url);
              return (
                <button
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className="group overflow-hidden rounded-lg border bg-card text-left transition-shadow hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <div className="aspect-square overflow-hidden bg-muted">
                    {src ? (
                      <img src={src} alt={p.name} loading="lazy" width={800} height={800}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-muted-foreground">
                        <Flame className="h-10 w-10" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-xl font-bold">{p.name}</h3>
                    {p.description && (
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary">{fmt(Number(p.price))}</span>
                      <span className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">
                        Commander
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <footer className="border-t bg-secondary/40 py-8">
        <div className="container text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Smokehouse — Tous droits réservés.
        </div>
      </footer>

      <OrderDialog
        product={selected}
        onClose={() => setSelected(null)}
        onSuccess={(id) => { setSelected(null); setConfirmedId(id); }}
      />

      <Dialog open={!!confirmedId} onOpenChange={(o) => !o && setConfirmedId(null)}>
        <DialogContent dir="rtl" className="max-w-sm text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-center font-display text-2xl">تم تأكيد طلبك !</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            شكرًا لك! سنتصل بك قريبًا لتأكيد التوصيل.
          </p>
          {confirmedId && (
            <p className="font-mono text-xs text-muted-foreground" dir="ltr">
              مرجع: #{confirmedId.slice(0, 8).toUpperCase()}
            </p>
          )}
          <Button onClick={() => setConfirmedId(null)} className="mt-2">إغلاق</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrderDialog({
  product, onClose, onSuccess,
}: { product: Product | null; onClose: () => void; onSuccess: (id: string) => void }) {
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (product) { setQty(1); setName(""); setPhone(""); setAddress(""); }
  }, [product]);

  const subtotal = useMemo(() => (product ? Number(product.price) * qty : 0), [product, qty]);
  const total = subtotal + (product ? DELIVERY_PRICE : 0);

  if (!product) return null;
  const src = resolveImg(product.image_url);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = orderSchema.safeParse({
      customer_name: name, customer_phone: phone, customer_address: address,
    });
    if (!parsed.success) { toast.error(parsed.error.errors[0].message); return; }

    setSubmitting(true);
    const items = [{
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: qty,
      delivery: DELIVERY_PRICE,
    }];
    const { data, error } = await supabase.from("orders").insert({
      customer_name: parsed.data.customer_name,
      customer_phone: parsed.data.customer_phone,
      customer_address: parsed.data.customer_address,
      items: items as any,
      total,
      status: "pending" as const,
      notes: `Livraison: ${DELIVERY_PRICE} DT`,
    }).select("id").single();
    setSubmitting(false);

    if (error) { toast.error(error.message); return; }
    onSuccess(data.id);
  };

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()}>
      <DialogContent dir="rtl" className="max-w-lg max-h-[90vh] overflow-y-auto text-right">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-right">إتمام الطلب</DialogTitle>
        </DialogHeader>

        <div className="flex gap-3 rounded-lg border bg-secondary/30 p-3">
          {src && <img src={src} alt="" className="h-16 w-16 rounded-md border object-cover" />}
          <div className="min-w-0 flex-1">
            <p className="font-semibold truncate">{product.name}</p>
            <p className="text-sm text-primary font-bold">{fmt(Number(product.price))}</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="qty">الكمية</Label>
            <div className="mt-1 flex w-fit items-center rounded-md border">
              <button type="button" className="px-3 py-2 font-bold" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span className="w-10 text-center font-semibold">{qty}</span>
              <button type="button" className="px-3 py-2 font-bold" onClick={() => setQty((q) => q + 1)}>+</button>
            </div>
          </div>
          <div>
            <Label htmlFor="name">الاسم الكامل *</Label>
            <Input id="name" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className="mt-1" placeholder="أدخل اسمك الكامل" />
          </div>
          <div>
            <Label htmlFor="phone">رقم الهاتف *</Label>
            <Input id="phone" type="tel" required maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" placeholder="مثال: 12 345 678" dir="ltr" />
          </div>
          <div>
            <Label htmlFor="addr">عنوان التوصيل *</Label>
            <Textarea id="addr" required rows={2} maxLength={500} value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1" placeholder="المدينة، الشارع، الطابق…" />
          </div>

          <div className="space-y-1.5 rounded-lg border bg-secondary/30 p-4 text-sm">
            <div className="flex justify-between">
              <span>المجموع الفرعي ({qty} × {fmt(Number(product.price))})</span>
              <span className="font-semibold">{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center gap-1.5"><Truck className="h-4 w-4" /> التوصيل</span>
              <span className="font-semibold">{fmt(DELIVERY_PRICE)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t pt-2 text-base font-bold">
              <span>المجموع الكلي</span>
              <span className="text-primary">{fmt(total)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">إلغاء</Button>
            <Button type="submit" disabled={submitting} className="flex-1">
              {submitting ? "جاري الإرسال…" : "تأكيد الطلب"}
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground">الدفع عند الاستلام • بدون حساب</p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
