import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, Upload, X } from "lucide-react";

type Product = Tables<"products">;
type Category = Tables<"categories">;

const PRESET_COLORS = ["#FF2D87", "#FFD60A", "#7C3AED", "#06B6D4", "#10B981", "#F97316", "#000000", "#FFFFFF"];

const schema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().max(2000).optional(),
  price: z.number().min(0).max(1000000),
  stock: z.number().int().min(0),
  category_id: z.string().uuid().nullable(),
  colors: z.array(z.string()).max(20),
  image_url: z.string().url().nullable(),
});

type FormState = z.infer<typeof schema>;

const empty: FormState = { name: "", description: "", price: 0, stock: 0, category_id: null, colors: [], image_url: null };

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [{ data: p }, { data: c }] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
    ]);
    setProducts(p ?? []);
    setCategories(c ?? []);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditingId(null); setForm(empty); setOpen(true); };
  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description ?? "",
      price: Number(p.price),
      stock: p.stock,
      category_id: p.category_id,
      colors: p.colors,
      image_url: p.image_url,
    });
    setOpen(true);
  };

  const handleImage = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file);
    if (error) { toast.error(error.message); setUploading(false); return; }
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    setForm((f) => ({ ...f, image_url: data.publicUrl }));
    setUploading(false);
    toast.success("Image uploaded");
  };

  const toggleColor = (c: string) => {
    setForm((f) => ({ ...f, colors: f.colors.includes(c) ? f.colors.filter((x) => x !== c) : [...f.colors, c] }));
  };

  const save = async () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.errors[0].message); return; }
    setSaving(true);
    const d = parsed.data;
    const payload = {
      name: d.name,
      description: d.description ?? null,
      price: d.price,
      stock: d.stock,
      category_id: d.category_id,
      colors: d.colors,
      image_url: d.image_url,
    };
    if (editingId) {
      const { error } = await supabase.from("products").update(payload).eq("id", editingId);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Product updated");
    } else {
      const { error } = await supabase.from("products").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Product added");
    }
    setSaving(false);
    setOpen(false);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl">Products</h1>
          <p className="text-sm text-muted-foreground">{products.length} total</p>
        </div>
        <Button onClick={openNew} size="lg" className="shadow-pop-sm">
          <Plus className="mr-1 h-4 w-4" /> New product
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border-4 border-foreground bg-card shadow-pop-sm">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr className="text-left">
              <th className="p-3">Image</th>
              <th className="p-3">Name</th>
              <th className="p-3">Price</th>
              <th className="p-3 hidden md:table-cell">Stock</th>
              <th className="p-3 hidden md:table-cell">Colors</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t-2 border-border">
                <td className="p-3">
                  <div className="h-12 w-12 overflow-hidden rounded-md border-2 border-foreground bg-muted">
                    {p.image_url ? <img src={p.image_url} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full bg-hero-gradient" />}
                  </div>
                </td>
                <td className="p-3 font-semibold">{p.name}</td>
                <td className="p-3">${Number(p.price).toFixed(2)}</td>
                <td className="p-3 hidden md:table-cell">{p.stock}</td>
                <td className="p-3 hidden md:table-cell">
                  <div className="flex gap-1">
                    {p.colors.slice(0, 5).map((c) => (
                      <span key={c} className="h-4 w-4 rounded-full border border-foreground" style={{ background: c }} />
                    ))}
                  </div>
                </td>
                <td className="p-3 text-right">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={6} className="p-12 text-center text-muted-foreground">No products yet. Add your first one!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-display text-2xl">{editingId ? "Edit product" : "New product"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 border-2 border-foreground" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 border-2 border-foreground" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Price ($) *</Label>
                <Input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} className="mt-1 border-2 border-foreground" />
              </div>
              <div>
                <Label>Stock</Label>
                <Input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} className="mt-1 border-2 border-foreground" />
              </div>
            </div>
            <div>
              <Label>Category</Label>
              <Select value={form.category_id ?? "none"} onValueChange={(v) => setForm({ ...form, category_id: v === "none" ? null : v })}>
                <SelectTrigger className="mt-1 border-2 border-foreground"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— none —</SelectItem>
                  {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Colors</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {PRESET_COLORS.map((c) => {
                  const active = form.colors.includes(c);
                  return (
                    <button key={c} type="button" onClick={() => toggleColor(c)}
                      className={`h-9 w-9 rounded-full border-4 transition ${active ? "border-foreground scale-110" : "border-border"}`}
                      style={{ background: c }} title={c} />
                  );
                })}
              </div>
              {form.colors.length > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">{form.colors.length} selected</p>
              )}
            </div>
            <div>
              <Label>Image</Label>
              <div className="mt-1 flex items-center gap-3">
                {form.image_url && (
                  <div className="relative h-20 w-20 overflow-hidden rounded-lg border-2 border-foreground">
                    <img src={form.image_url} alt="" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => setForm({ ...form, image_url: null })}
                      className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-destructive text-destructive-foreground">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
                <label className="cursor-pointer">
                  <input type="file" accept="image/*" className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])} />
                  <span className="inline-flex items-center gap-2 rounded-lg border-2 border-dashed border-foreground bg-muted px-4 py-2 text-sm font-semibold hover:bg-secondary">
                    <Upload className="h-4 w-4" /> {uploading ? "Uploading…" : "Upload image"}
                  </span>
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="shadow-pop-sm">{saving ? "Saving…" : "Save product"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
