import { pageMetadata } from "@/lib/brand-identity";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, KeyRound, Shield, ArrowRight } from "lucide-react";
import { LegalFooter } from "@/components/LegalFooter";
import { InstallHeroBanner } from "@/components/InstallHeroBanner";
import { CiviqueWordmark } from "@/components/CiviqueWordmark";

export const Route = createFileRoute("/")({
  head: () => pageMetadata("Welcome home", "Sign in to CIVIQUE as a resident, property manager or administrator."),
  component: LandingChooser,
});

function LandingChooser() {
  return (
    <main className="civique-access min-h-screen bg-background px-5 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto w-full max-w-xl">
        <header className="flex items-center justify-between border-b border-border pb-6">
          <CiviqueWordmark />
          <span className="hidden text-xs text-muted-foreground sm:block">A sense of belonging.</span>
        </header>
        <div className="pb-8 pt-10 sm:pt-12">
          <p className="mb-4 text-xs font-medium text-primary">YOUR COMMUNITY, CONNECTED</p>
          <h1 className="font-display text-5xl font-medium leading-none text-primary sm:text-6xl">
            Welcome<br />home.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
            Good neighbors. Shared experiences. A place to belong.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            to="/resident-access"
            className="group block rounded-lg border border-border bg-card p-5 hover:border-primary sm:p-6"
          >
            <div className="flex items-center gap-5">
              <div className="h-12 w-12 rounded-lg bg-primary/10 text-primary grid place-items-center flex-shrink-0">
                <KeyRound className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold text-foreground">
                  Resident access
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Enter your building's access code to join your community.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary flex-shrink-0" />
            </div>
          </Link>

          <Link
            to="/manager-auth"
            className="group block rounded-lg border border-border bg-card p-5 hover:border-primary sm:p-6"
          >
            <div className="flex items-center gap-5">
              <div className="h-12 w-12 rounded-lg bg-muted text-foreground grid place-items-center flex-shrink-0">
                <Building2 className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold text-foreground">
                  Property management
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Sign in or create a manager account to run your building.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary flex-shrink-0" />
            </div>
          </Link>
        </div>

        <div className="mt-6">
          <InstallHeroBanner />
        </div>
        <div className="mt-6 text-center">
          <Link
            to="/super-admin-login"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Shield className="h-3.5 w-3.5" />
            Administrator access
          </Link>
        </div>

        <LegalFooter />
      </div>
    </main>
  );
}
