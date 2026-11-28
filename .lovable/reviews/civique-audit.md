# CIVIQUE transformation audit

## Scope and evidence
Reviewed the complete transformation brief, current routes, authentication/role checks, branding and design tokens, event/RSVP flows, AI context, generated table inventory, and relevant migration history. This is a source audit, not confirmation of deployed permissions or completed authenticated workflows. The live database metadata query was unavailable.

## Retain
- Resident access and onboarding, profiles, legal acceptance, announcements, discovery, Network, introductions, Circles, forum, messages, marketplace, Concierge, Community Voice and Pulse.
- Admin portfolio, clients, templates, building workspaces and manager dashboards.
- Building settings, independent branding, brand simulator/publishing, legal documents, playbook and approved neighborhood recommendations.
- Existing accounts, property relationships, identifiers, integrations, storage and historical records.

## Rebrand
- OONAH remains in default branding, installation controls, application metadata and manifests (`src/lib/branding.ts`, `src/routes/__root.tsx`, `public/manifest.webmanifest`, install components).
- A separate “Powered by Residence” label remains (`src/components/PoweredByFooter.tsx`).
- Current central palette is ivory/charcoal/taupe/terracotta, not CIVIQUE forest/ivory/stone/bronze (`src/styles.css`).
- Content-page metadata is incomplete: several routes lack a head or only provide a title. Root social-image tags are not tied to displayed page imagery.
- Hosted email templates, downloaded assets and published notifications require a separate inventory before public-brand completion can be claimed.

## Extend rather than duplicate
- Events and going/maybe/not-going RSVPs already persist (`src/routes/events.tsx`). Pending/published states exist; they are not a structured operational approval workflow.
- Clients and buildings provide a portfolio foundation, but not internal employee memberships and permission-scoped assignments.
- Network and discovery provide privacy-aware matching foundations.
- Concierge already connects approved recommendations, neighbors and upcoming events.
- Voice provides submissions and response threads; polls, surveys and experience ratings remain gaps. Operational concerns require appropriate property-management routing under the new brief without losing existing records.

## Missing operational capabilities
Eight differentiated roles; CIVIQUE employee workspaces; property and event assignments; programming categories configurable by property; recurrence; approval decisions/history; provider directory and private credentials/contracts; task logistics; budget ledgers and cost variance; eligibility; waitlists; verified attendance; experience feedback; explicit experience/Circle links; privacy-safe portfolio/company reporting.

## Risks requiring verification and targeted remediation
- Manager flags and disabling are stored, but source SQL access helper only checks building membership (`20260528214636...sql`, `20260705194655...sql`).
- Profile safe-view masking differs from base-table access (`20260610173918...sql`). Do not broaden employee/vendor profile access.
- Admin cancellation writes `cancelled` while the checked migration allows pending/published and ignores the error. Manager cancellation deletes records and RSVP history (`admin.buildings.$buildingId.events.tsx:108`, `manager.$buildingId.index.tsx:1223`). Verify live schema before changing it.
- RSVP policies need verification for event/building consistency, published status and capacity enforcement (`20260602010557...sql`).
- Existing analytics use “going” RSVP profiles as experience attendees and latest activity as a trend proxy (`src/lib/pulse-analytics.ts`). Distinguish registrations, check-ins and estimates.
- Compatibility checks surfaced existing search-contract errors and an error-page prop mismatch. The attempted required package update was undone; original package declarations were restored. Address baseline compile errors before transformation implementation.

## Browser baseline
Homepage returned HTTP 200 on desktop (998×817) and mobile (390×844), with no observed homepage runtime errors or horizontal overflow. Resident, manager and system-admin entry links navigated to their existing URLs. This does not verify signup, signed-in journeys, persistence or database permissions. Screenshot evidence is stored in temporary browser audit files, not as application assets.
