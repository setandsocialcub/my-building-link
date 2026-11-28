# Project architecture

- Keep public platform identity and content-page metadata in `src/lib/brand-identity.ts`; normalize retired platform defaults at display boundaries without rewriting intentional property identities or internal identifiers.
- Preserve existing routes and modules during the CIVIQUE transformation; extend entities and workflows with additive migrations to protect deployed clients and historical records.
- Keep property branding overrides scoped to the active property and restore platform defaults when that context ends; prevents names, icons and colors leaking across workspaces.
- Public installation manifests use a publishable client with column-scoped anonymous SELECT grants on published identity fields only; keeps draft and management configuration private without privileged public reads.