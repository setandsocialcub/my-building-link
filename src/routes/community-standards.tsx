import { pageMetadata } from "@/lib/brand-identity";
import { createFileRoute } from "@tanstack/react-router";
import { LegalDocView } from "@/components/LegalDocView";

export const Route = createFileRoute("/community-standards")({
  head: () => pageMetadata("Community standards", "Our shared standards for a safe, respectful CIVIQUE community."),
  component: () => (
    <LegalDocView slug="community-standards" fallbackTitle="Community Standards" />
  ),
});
