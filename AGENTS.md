# Project architecture

- Keep public platform identity and content-page metadata in `src/lib/brand-identity.ts`; normalize retired platform defaults at display boundaries without rewriting intentional property identities or internal identifiers.
- Preserve existing routes and modules during the CIVIQUE transformation; extend entities and workflows with additive migrations to protect deployed clients and historical records.
- Keep property branding overrides scoped to the active property and restore platform defaults when that context ends; prevents names, icons and colors leaking across workspaces.
- Public installation manifests use a publishable client with column-scoped anonymous SELECT grants on published identity fields only; keeps draft and management configuration private without privileged public reads.
- Extend clients and buildings with tenant-consistent portfolios rather than duplicate organization/property entities; preserves existing identities and routes.
- Keep new actor references as plain UUIDs unless a real public identity table exists; application records must not introduce foreign keys to managed authentication tables.
- Authorization must resolve current effective assignments and legacy suspension state on every protected operation; compatibility paths must not restore revoked access.
- Separate approval from publication, use append-only decision/financial history, and archive business entities; preserves accountability and historical relationships.