import { pageMetadata } from "@/lib/brand-identity";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/join")({
  head: () => pageMetadata("Join your community", "Continue with your CIVIQUE property invitation."),
  validateSearch: (search: Record<string, unknown>): { code?: string | undefined } => ({
    code: typeof search.code === "string" ? search.code : undefined,
  }),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/resident-access",
      search: { code: search.code },
    });
  },
});
