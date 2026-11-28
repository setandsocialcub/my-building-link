import { pageMetadata } from "@/lib/brand-identity";
import { createFileRoute } from "@tanstack/react-router";
import { LegalDocView } from "@/components/LegalDocView";

export const Route = createFileRoute("/terms")({
  head: () => pageMetadata("Terms of use", "The terms governing your use of the CIVIQUE platform."),
  component: () => <LegalDocView slug="terms" fallbackTitle="Terms of Use" />,
});
