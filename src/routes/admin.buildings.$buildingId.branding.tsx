import { pageMetadata } from "@/lib/brand-identity";
import { createFileRoute } from "@tanstack/react-router";

import { WhiteLabelStudio } from "@/components/WhiteLabelStudio";

export const Route = createFileRoute("/admin/buildings/$buildingId/branding")({
  head: () => pageMetadata("Administrator brand studio", "Manage independent branding for this CIVIQUE property."),
  component: AdminBrandingPage,
});

function AdminBrandingPage() {
  const { buildingId } = Route.useParams();
  return (
    <div className="max-w-[1400px]">
      <WhiteLabelStudio buildingId={buildingId} role="admin" />
    </div>
  );
}
