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

// Accepts every spelling a visitor or a generated link might use: ?manual,
// ?manual=1, ?manual=true (the router may hand back a boolean or a number).
const isManualFlag = (value: unknown) =>
  value === true || value === 1 || value === "1" || value === "true";

export const Route = createFileRoute("/super-admin-login")({
  validateSearch: (search: Record<string, unknown>): { manual?: boolean | undefined } => ({
    manual: isManualFlag(search.manual) ? true : undefined,
  }),
  head: () => pageMetadata("Administrator sign in", "Secure CIVIQUE access for authorized platform administrators."),
  component: SuperAdminLogin,
});

function SuperAdminLogin() {
  const navigate = useNavigate();
  const { manual } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  // Already signed in? Go straight to the admin area — unless the visitor came
  // back here on purpose (the "Back" link in the admin area sends ?manual=1).
  useEffect(() => {
    let cancelled = false;

    supabase.auth.getUser().then(({ data }) => {
      if (cancelled) return;
      if (!data.user) {
        setSignedInEmail(null);
        return;
      }
      if (manual) {
        setSignedInEmail(data.user.email ?? "your account");
        return;
      }
      navigate({ to: "/admin" });
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session?.user) {
        setSignedInEmail(null);
        return;
      }
      if (manual) {
        setSignedInEmail(session.user.email ?? "your account");
        return;
      }
      navigate({ to: "/admin" });
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [navigate, manual]);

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

        {signedInEmail ? (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                Signed in as
              </p>
              <p className="mt-1 truncate text-sm font-medium text-foreground">
                {signedInEmail}
              </p>
            </div>
            <Button className="w-full" onClick={() => navigate({ to: "/admin" })}>
              Go to admin area
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                void supabase.auth.signOut();
              }}
            >
              Use a different account
            </Button>
          </div>
        ) : (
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
        )}
      </div>
    </main>
  );
}
