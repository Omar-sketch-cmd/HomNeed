import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";
import { ArrowLeft, ShoppingBag } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const [product, setProduct] = useState<Tables<"products"> | null>(null);
  const [color, setColor] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      setProduct(data);
      if (data?.colors?.[0]) setColor(data.colors[0]);
      setLoading(false);
      if (data) document.title = `${data.name} — POPSHOP`;
    })();
  }, [id]);

  if (loading) return <div className="min-h-screen"><Navbar /><div className="container py-20 text-center">Loading…</div></div>;
  if (!product) return <div className="min-h-screen"><Navbar /><div className="container py-20 text-center">Product not found. <Link to="/" className="underline">Back</Link></div></div>;

  const handleAdd = () => {
    if (product.colors.length > 0 && !color) {
      toast.error("Pick a color first");
      return;
    }
    add({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      color: color || "default",
      image_url: product.image_url,
      quantity: qty,
    });
    toast.success(`Added ${qty} × ${product.name}`);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 font-semibold">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back
        </Button>
        <div className="grid gap-10 md:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border-4 border-foreground bg-muted shadow-pop">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="aspect-square w-full object-cover" />
            ) : (
              <div className="aspect-square grid place-items-center bg-hero-gradient font-display text-7xl text-primary-foreground">
                {product.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="space-y-6">
            <h1 className="font-display text-4xl md:text-5xl">{product.name}</h1>
            <p className="font-display text-3xl text-primary">${Number(product.price).toFixed(2)}</p>
            {product.description && <p className="text-muted-foreground">{product.description}</p>}

            {product.colors.length > 0 && (
              <div>
                <p className="mb-2 font-semibold">Color: <span className="font-normal text-muted-foreground">{color}</span></p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      title={c}
                      className={`h-10 w-10 rounded-full border-4 transition-bounce ${color === c ? "border-foreground scale-110 shadow-pop-sm" : "border-border"}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <p className="font-semibold">Qty:</p>
              <div className="flex items-center rounded-lg border-2 border-foreground">
                <button className="px-3 py-1 font-bold" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span className="w-8 text-center font-bold">{qty}</span>
                <button className="px-3 py-1 font-bold" onClick={() => setQty((q) => q + 1)}>+</button>
              </div>
            </div>

            <Button onClick={handleAdd} size="lg" className="w-full shadow-pop-sm">
              <ShoppingBag className="mr-2 h-5 w-5" /> Add to cart
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
