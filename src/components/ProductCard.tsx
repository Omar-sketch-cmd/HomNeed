import { Link } from "react-router-dom";
import { Tables } from "@/integrations/supabase/types";

type Product = Tables<"products">;

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to={`/product/${product.id}`}
      className="group block overflow-hidden rounded-2xl border-4 border-foreground bg-card transition-bounce hover:-translate-y-1 hover:shadow-pop"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-hero-gradient font-display text-3xl text-primary-foreground">
            {product.name.charAt(0)}
          </div>
        )}
      </div>
      <div className="space-y-2 border-t-4 border-foreground p-4">
        <h3 className="font-display text-lg leading-tight">{product.name}</h3>
        <div className="flex items-center justify-between">
          <span className="font-display text-xl text-primary">${Number(product.price).toFixed(2)}</span>
          <div className="flex gap-1">
            {product.colors.slice(0, 4).map((c) => (
              <span
                key={c}
                title={c}
                className="h-4 w-4 rounded-full border-2 border-foreground"
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
