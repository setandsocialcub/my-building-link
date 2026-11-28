import { CiviqueWordmark } from "@/components/CiviqueWordmark";
import { pageMetadata } from "@/lib/brand-identity";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, ArrowLeft, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { GoogleSignInButton, AuthDivider } from "@/components/auth/GoogleSignInButton";
import { friendlyAuthError, validateEmail, validatePassword } from "@/lib/auth-errors";

export const Route = createFileRoute("/super-admin-login")({
  head: () => pageMetadata("Administrator sign in", "Secure CIVIQUE access for authorized platform administrators."),
  component: SuperAdminLogin,
});

function SuperAdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/admin" });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session?.user) navigate({ to: "/admin" });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const emailErr = validateEmail(email);
    if (emailErr) { setErr(emailErr); return; }
    const pwErr = validatePassword(password, "signin");
    if (pwErr) { setErr(pwErr); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setErr(friendlyAuthError(error, "signin"));
  };

  return (
    <main className="civique-access min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="text-center mb-8">
          <CiviqueWordmark className="mb-7" />
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-foreground/5 text-foreground mb-4">
            <Shield className="h-6 w-6" />
          </div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Restricted
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            System Admin
          </h1>
        </div>

        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4"
        >
          <GoogleSignInButton redirectTo={`${typeof window !== "undefined" ? window.location.origin : ""}/admin`} />
          <AuthDivider />
          <div className="space-y-1.5">
            <Label htmlFor="admin-email">Email</Label>
            <Input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? <Loader2 className="animate-spin h-4 w-4" /> : "Sign In"}
          </Button>
          <Link to="/reset-password" className="block text-xs text-center text-muted-foreground hover:text-foreground">
            Forgot your password?
          </Link>
        </form>
      </div>
    </main>
  );
}
