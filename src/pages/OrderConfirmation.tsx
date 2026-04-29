import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default function OrderConfirmation() {
  const { id } = useParams();
  return (
    <div className="min-h-screen"><Navbar />
      <div className="container py-20 text-center">
        <div className="mx-auto max-w-lg rounded-3xl border-4 border-foreground bg-card p-10 shadow-pop">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-success text-success-foreground">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="font-display text-3xl">Order placed!</h1>
          <p className="mt-2 text-muted-foreground">We received your order. We'll call you shortly to confirm delivery.</p>
          <p className="mt-4 inline-block rounded-md border-2 border-foreground bg-secondary px-3 py-1 font-mono text-sm">
            #{id?.slice(0, 8).toUpperCase()}
          </p>
          <Button asChild size="lg" className="mt-6 shadow-pop-sm"><Link to="/">Continue shopping</Link></Button>
        </div>
      </div>
    </div>
  );
}
