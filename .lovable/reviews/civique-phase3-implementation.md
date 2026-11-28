# CIVIQUE Phase 3 — implementation preparation

Status: approved architectural direction; implementation batches prepared. No schema, permissions, application workflows or deployed records changed during this preparation.

## Live verification — 28 November 2026

Read-only database inspection confirms:

| Area | Verified state | Consequence |
| --- | --- | --- |
| Client organizations | `clients` exists; **0 records** | Do not invent client ownership or generate portfolios for fictional clients. |
| Communities | **4 buildings**, all with nullable `client_id` currently unset | Preserve standalone access until ownership is supplied. |
| Managers | **4 records**, **3 linked active managers** | Preserve manager codes and existing record IDs. |
| Residents | **12 profiles**; unique `(user_id, building_id)` | Existing structure already supports one user with verified memberships in multiple communities. Do not force one building per user. |
| Global roles | **1 existing admin role** | Preserve its authorization, but record its provenance rather than silently granting new financial/billing powers. |
| Experiences | **2 events**, existing lifecycle stored in `status` | Map actual statuses; never treat all historical events as published or approved. |
| Public identity table | `public.profiles` **does not exist** | Earlier regex-based claim that it existed was incorrect. Use plain UUID actor references; do not create a duplicate user directory. |
| Manager authorization | `is_manager_of_building` checks user/building but **not `disabled_at`** | Suspension must be enforced in every compatibility path before expanding access. |
| Resident authorization | `is_resident_of_building` checks profile membership without suspension lookup | Include active suspension checks; hiding UI is not enough. |
| Event creation | Manager auto-publication function exists; admin event editor explicitly inserts `published` | Default changes alone cannot enforce draft creation; change trigger, editor, policies and command paths together. |
| Event retention | Manager/author deletion policy and editor hard-delete exist | Replace deletion controls with archival/cancellation, and block destructive commands on retained history. |
| Tenant isolation | Building-scoped policies exist | Policy presence is not proof of isolation; two-organization authenticated acceptance remains required. |

The live constraint inventory confirms `buildings.client_id` currently uses `ON DELETE SET NULL`, resident-building references cascade, and manager records have a unique `building_id`. These are existing compatibility facts, not endorsed deletion semantics for new modules.

## Safety corrections to the approved sketch

These details preserve the approved intent while making the implementation safe:

1. No new foreign keys to `auth.users`. New actor UUIDs remain durable historical identifiers; a verified principal is established through authenticated commands, not through client-supplied actor values.
2. A composite `(portfolio_id, client_id)` reference alone permits null bypass. Add `CHECK (portfolio_id IS NULL OR client_id IS NOT NULL)` as well as the composite foreign key. Assigning or moving a building is an authorized transaction, never a free-form edit.
3. Enforce the role/scope matrix with constraints, not only UI validation. Global roles must have no tenant keys; residents only receive building scope. All other scope combinations must be explicitly permitted.
4. Check `effective_from <= statement_timestamp()` and `effective_until IS NULL OR effective_until > statement_timestamp()` during authorization. Require `effective_until > effective_from` when present. Suspended/revoked grants are never effective, regardless of session claims.
5. Prevent overlapping non-revoked grants for the same principal, role and scope, including suspended/future grants. Temporal overlap constraints must not depend on `now()` in an index predicate. Use exclusion constraints where supported, otherwise a serialized grant command and validation trigger.
6. Audit tables are not immutable merely because they are named logs. Revoke direct writes and install mutation-rejection triggers; only controlled commands/triggers append authenticated actor, old/new state, timestamp and reason.
7. Historical publication does not prove historical approval. Preserve existing visibility with a clearly labelled `legacy_import` decision/provenance, not fabricated reviewer approval.
8. Do not retain unrestricted manager `UPDATE` rights on lifecycle/finance fields. Commands independently authorize submit, review, publish, cancel, incur and pay; reviewers cannot approve their own submission.
9. Vendors belong to a client or an explicitly global provider directory. Property/portfolio authorizations must match vendor client ownership; global-provider sharing is explicit. Private contracts must have client/property access scope even when the vendor is globally shared.
10. Expenses must retain budget/event/vendor relationships with `RESTRICT`, not `SET NULL`. Validate all linked records belong to the same property/client. Preserve lineage across amendments and reversals.
11. Currency is explicit on budgets and ledger entries. Do not sum unlike currencies. Planned, committed and actual states are mutually defined views of a cost item, not three amounts blindly added together.
12. Legacy bridges are one-way and revocation-aware. Do not OR stale manager/admin grants into the new authorizer after cutover or use bidirectional triggers that can restore access.

## Entity relationship model

```text
CIVIQUE platform governance (existing user_roles; explicit global assignments)
  |
  +-- clients (existing organizations)
       +-- portfolios (new; client-owned)
       |    +-- buildings (existing; client-consistent portfolio link)
       +-- vendors (new; client-owned or explicitly global)
            +-- property/portfolio authorizations (new)
            +-- compliance documents (new; restricted tenant-scoped metadata)

verified resident_profiles (existing user + building memberships)
property_managers (existing manager codes/legacy link)
civique_assignments (new user + role + one explicit scope + effective interval)
  +-- assignment audit (new append-only grant/suspend/revoke history)

buildings
  +-- building_branding/settings/legal/Circles/Voice (existing; preserve)
  +-- events (existing; approval and publication added separately)
  |    +-- immutable approval/material-change history (new)
  |    +-- event_rsvps/check-in/feedback (existing)
  +-- property_budgets (new; period/category/currency)
       +-- expense_ledger (new; cost item + stage + immutable amendments)
```

Buildings without an organization remain accessible only through their verified existing building membership/manager relationship and platform administration until assigned. A separate real-estate parent property entity is not introduced without evidence that several existing communities share such an entity; buildings remain the operational property/community boundary.

## Role/scope implementation matrix

| Role | Valid scope | Commands available within granted scope |
| --- | --- | --- |
| Company Super Administrator | Global only | Platform governance, organization provisioning, audited role delegation; private communications are not included. |
| Civique Administrator | Global only | Client/portfolio configuration, personnel assignment, approved aggregate reporting, vendor verification; cannot grant Company Super Administrator. |
| Property Administrator | Client, portfolio, building | Property configuration, final review/publication, budget allocation and authorized expense approval. |
| Property Management | Portfolio, building | Resident administration, operational review where configured, cancellation, check-in and expense recording; no automatic budget approval. |
| Civique Operations Manager | Client, portfolio, building | Staffing, operations and vendor coordination; review authority only where delegated; cannot self-approve. |
| Civique Programming Manager | Portfolio, building | Draft/create/edit/submit programming; no self-approval or unilateral publication. |
| Community Experience Manager | Building only | Assigned logistics, check-in, engagement and authorized support; no sensitive vendor/financial administration. |
| Resident | Building only, multiple verified memberships allowed | Published experiences, RSVP/waitlist, own feedback and existing privacy-controlled resident tools. |

Role labels are not a total order. Use named capabilities and explicit permitted-role sets. Scope containment alone does not authorize a command, and access to one building never authorizes sibling-building details.

## RLS and server authorization contract

Each migration must include explicit grants, RLS enablement, command-specific policies, indexes and required helper functions before dependent policies. No anonymous access to new tenant/assignment/vendor/finance tables. Do not change the existing narrowly published branding projection.

| Entity | Read rule | Write rule | Deletion rule |
| --- | --- | --- | --- |
| Portfolios | Current client/portfolio grants; building assignees see only necessary parent identity, not sibling detail | Authorized governance command validates client and grant scope | Archive; block deletion of referenced business hierarchy |
| Assignments | Own grants; authorized delegators only within their delegation scope | Authenticated grant/suspend/revoke command validates role, containment, interval, overlaps and actor | No direct deletion; revoke and retain audit |
| Assignment audit | Own access history or authorized scoped auditor | Trigger/command append only; actor derived from authentication | No update/delete |
| Events | Verified residents see published records; original author sees own drafts; scoped staff see permitted operational records; registrants retain access to cancellation/history details | Separate create/edit/submit/review/publish/cancel commands; both old and new building scope validated | Archive/cancel; preserve RSVPs and decisions |
| Approval history | Appropriate scoped staff; residents see only approved public lifecycle facts, not private reviewer notes | Authorized command appends revision, decision, actor, timestamp and material snapshot | No update/delete |
| Vendors | Authorized directory or active permitted property/portfolio mapping; public experience facts are a separate minimal projection | Vendor steward commands validate ownership and mapping consistency | Archive; keep expense/contract references |
| Compliance documents | Explicit compliance capability plus document client/property scope; no resident or general event-staff access | Authorized upload/verify command, generated path, private bucket and matching object policy | Retain required history; controlled retention process only |
| Budgets | Scoped financial-read capability | Allocation/approval commands validate category, period, currency and nonnegative values | Archive; prohibit deletion with ledger references |
| Expense ledger | Scoped financial-read capability | Append/transition commands validate same-building budget/event, permitted vendor, currency, stage and nonnegative amount; reversals/amendments preserve history | No direct update/delete of posted entries |

Authenticated server functions must use the existing bearer middleware and user-scoped client. Check authority again inside the transaction for each protected command; never authorize from local storage, editable metadata or a UI switcher. Security-definer command functions have a fixed search path, derive the actor from `auth.uid()`, and expose execution only to intended roles. Helpers default to the current actor rather than accepting an arbitrary user to impersonate.

Read grants are separate from lifecycle write grants. Direct writes to sensitive state are revoked or guarded so invoking the database API cannot bypass the server command. Storage checks apply on upload, read, signed-link generation and removal; changing a document path cannot broaden its scope. Already issued download links need short lifetimes because revocation cannot recall downloaded files.

## Ordered migration and application batches

### 3a. Tenant foundation, before new operational modules

1. Capture counts, IDs, relationship digests, current policies/triggers, existing status distribution and routes. Check orphan users, duplicate grants and suspension state without printing private records.
2. Add portfolios with tenant slug uniqueness, archival fields, FK indexes and updated-at handling. Add nullable building portfolio link, composite client consistency and null-bypass check. No automatic organization or ownership backfill.
3. Add explicit scoped assignments, effective intervals, overlap prevention and immutable audit. Backfill only authenticated manager links and existing verified resident memberships; suspended principals stay suspended. Preserve legacy record IDs as provenance.
4. Map the existing admin role through an audited compatibility classification; do not invent billing permissions or new administrators. Null manager user IDs are unclaimed codes, not assignments.
5. Introduce current-actor capability helpers and protected delegation commands. Preserve legacy access while replacing suspension-blind checks and switching all sibling authorization paths together. Reconcile legacy updates without recreating revoked grants.
6. Add portfolio administration, authorized workspace switching and assignment controls to existing client/building workspaces. Context selection only chooses among authorized scopes; it never confers privileges. Clear property-specific caches and branding on context changes.
7. Assign existing communities to their actual organizations only after the user provides ownership. Reuse matching clients/portfolios and run idempotent backfills; do not duplicate records.

### 3b. Approval and operations

1. Add draft approval and unpublished publication defaults. Inspect and map historical `status` values before enforcing constraints; preserve cancelled/pending states and historical public visibility with legacy provenance.
2. Replace auto-publication and explicit published inserts together. Update every event editor, resident reader, calendar, Concierge highlight, notification and RSVP command to the authoritative lifecycle. Keep legacy status synchronized for deployed readers without letting legacy writes bypass review.
3. Add revisioned immutable approval history, reviewer/author separation, resubmission after material changes, explicit publication/cancellation and operational assignment controls.
4. Add normalized vendors, tenant-consistent mappings and private compliance records; configure storage separately from schema migrations. Do not duplicate a vendor per community.

### Phase 4. Financial oversight

1. Add property budget periods/categories/currencies and approved allocation history.
2. Add cost items/ledger stages, append-only amendments and reversals, same-property FK validation and restricted financial commands.
3. Report allocated versus committed/actual totals without double counting, distinguish planned forecasts from actual spend, and aggregate only authorized tenants.

No destructive schema changes, cascade deletion of new historical records, or manufactured approval/attendance outcomes. New enums require safe create/extend handling that verifies existing labels rather than silently swallowing incompatible definitions.

## Required acceptance gates

- Two real, authorized test organizations with multiple communities; test users for global, client, portfolio, building and resident scopes. Creating new test tenants requires explicit identification as test data, not invented production ownership.
- Attempt wrong-client portfolio attachment, null-client bypass and unauthorized hierarchy reassignment; all must fail.
- Attempt cross-tenant reads/writes using direct database API requests and server commands, not just hidden navigation; include vendor storage and financial references.
- Test future, expired, suspended, revoked and overlapping grants; verify immediate denial on the next request with the same signed-in session, including compatibility paths.
- Test grant escalation, invalid role/scope, forged actors, self-approval, direct publication and audit mutation; all must fail.
- Create an event: verify draft in manager UI, hidden from residents, authorized review/publication, persisted registration, cancellation notice and immutable history after reload.
- Confirm costs reject negatives and wrong-property/wrong-currency links; amendments preserve lineage; portfolio totals do not double count stages.
- Recheck all existing access codes, manager login, profiles, legal acceptance, independent branding, manifests and historical RSVP/feedback records.
- Compare preservation counts and relationship digests before/after. Verify desktop/mobile switching and session-safe navigation.

## Current preparation outcome and dependencies

Completed: live schema/constraint/policy/helper inspection, verified inventory, corrected implementation contract, ordered batches, migration mapping and acceptance criteria.

Waiting: user-supplied organization ownership for four existing communities; authorized two-organization acceptance fixtures/accounts before declaring tenant isolation verified.

Domain and hosted email work remain deferred as requested. This document does not claim the proposed modules are already implemented or tested.