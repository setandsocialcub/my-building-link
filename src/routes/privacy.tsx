import { pageMetadata } from "@/lib/brand-identity";
import { createFileRoute } from "@tanstack/react-router";
import { LegalDocView } from "@/components/LegalDocView";

export const Route = createFileRoute("/privacy")({
  head: () => pageMetadata("Privacy policy", "How CIVIQUE handles resident data and the privacy controls available to you."),
  component: () => <LegalDocView slug="privacy" fallbackTitle="Privacy Policy" />,
});
