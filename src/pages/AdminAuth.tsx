import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

export default function AdminAuth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: `${window.location.origin}/admin` },
      });
      setLoading(false);
      if (error) return toast.error(error.message);
      toast.success("Account created — signing you in…");
      const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
      if (e2) return toast.error(e2.message);
      navigate("/admin");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) return toast.error(error.message);
      navigate("/admin");
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-hero-gradient p-6">
      <div className="w-full max-w-md rounded-3xl border-4 border-foreground bg-card p-8 shadow-pop">
        <div className="mb-6 flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-gradient text-primary-foreground shadow-pop-sm">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl">Admin {mode === "login" ? "login" : "signup"}</h1>
            <p className="text-xs text-muted-foreground">First account becomes the admin.</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 border-2 border-foreground" />
          </div>
          <div>
            <Label htmlFor="pw">Password</Label>
            <Input id="pw" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 border-2 border-foreground" />
          </div>
          <Button type="submit" disabled={loading} size="lg" className="w-full shadow-pop-sm">
            {loading ? "…" : mode === "login" ? "Log in" : "Create admin account"}
          </Button>
        </form>
        <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="mt-4 w-full text-sm text-muted-foreground hover:text-primary">
          {mode === "login" ? "First time? Create the admin account" : "Already have an account? Log in"}
        </button>
      </div>
    </div>
  );
}
