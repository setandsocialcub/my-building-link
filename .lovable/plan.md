# CIVIQUE transformation — preserve, unify, extend

## Objective
Transform the existing application into one CIVIQUE Residential Experience Management platform. Retain working modules, accounts, records, property configurations, routes and integrations; expand operations without a rebuild or duplicate resident tools.

## Audit findings
**Retain:** resident access/onboarding, profiles, Network/discovery/introductions, Circles, events/RSVPs, conversations, Concierge, Voice, Pulse, legal acceptance, building workspaces, clients, templates, independent branding and current AI integrations.

**Rebrand:** OONAH default names, installation experience, manifests, metadata, public labels and assets; consolidate “Powered by Residence” too. Apply forest green #173B2C, ivory #EDE8DE, stone #A49A88 and bronze #B18B61 with editorial serif headings and contemporary sans-serif text. Keep the homepage clean, static and without a bird or animations.

**Extend:** event approval/history, per-property programming, employee assignments, vendors, staffing/tasks, budgets, waitlists, verified attendance, ratings and portfolio/company reporting. The existing event status and RSVP tables are foundations, not substitutes for these workflows.

**Verify before expansion:** manager disabling/permission enforcement, profile masking, cancellation/history retention, RSVP tenant/capacity checks, and analytics that currently treat registrations as attendance. Deployed database inspection is currently unavailable, so repository migrations are evidence—not verified live state.

## Phase 1 — stable foundation and CIVIQUE identity
1. Resolve baseline compilation/search-contract issues and capture existing signed-in resident, manager and administrator journeys when database access is available.
2. Establish centralized CIVIQUE design tokens, typography and shared identity. Preserve each property's chosen identity, assets and colors; replace legacy platform defaults without overwriting intentional property configurations.
3. Rebrand access, onboarding, navigation, messages, installation controls, manifest/icon defaults and browser titles. Add unique titles, descriptions and social metadata to every content page; keep existing URLs and internal identifiers.
4. Inventory hosted emails, notifications, reports and downloads; update legacy platform branding wherever configured. Leave custom domains and external account settings unchanged unless a later approved step requires them.
5. Recheck desktop/mobile access screens, installation instructions and tenant-brand previews.

**Exit:** public platform identity is CIVIQUE, property branding remains independent, and existing access journeys still work.

## Phase 2 — connected resident experience
1. Organize existing navigation around Discover → Connect → Participate → Belong, without separate applications.
2. Connect experiences to relevant Circles and approved Concierge recommendations; reuse Network and introductions for privacy-conscious matching.
3. Extend the current experience calendar with property-configurable categories: Wellness & Lifestyle; Culinary & Food Experiences; Social & Community; Professional & Enrichment; Family & Lifestyle.
4. Add event imagery, eligibility/registration requirements, capacity-safe registration, waitlists, cancellations/rescheduling, reminders, verified check-ins and feedback.
5. Extend Voice for polls, surveys, suggestions and ratings; route operational concerns to appropriate property management while preserving historical submissions.

**Exit:** a resident discovers an approved experience, registers or joins its waitlist, receives updates, participates and submits feedback; related Circles remain accessible.

## Phase 3 — CIVIQUE Operations
1. Introduce assignment-scoped internal workspaces and the eight requested roles: Resident, Property Administrator, Property Management, Community Experience Manager, Civique Programming Manager, Civique Operations Manager, Civique Administrator and Company Super Administrator.
2. Extend events with scheduling, recurrence, instructors/providers, pricing where applicable, logistics and planned costs.
3. Implement configurable approval: create → submit → approve/reject/request changes → publish. Separate submission from authorized review; record decisions and material changes. Preserve cancelled experiences and historical registrations.
4. Add provider profiles, categories, availability, property assignments, experience history and approval status; restrict contact, insurance, credentials and contracts to authorized users.
5. Add employee/property/event assignments, responsibilities, schedules, tasks, operational notes and event reports; provide daily/weekly views. No payroll.

**Exit:** an assigned employee submits an experience; authorized property management reviews it; approved programming is published; assigned personnel coordinate delivery without accessing unrelated properties or private conversations.

## Phase 4 — property oversight and intelligence
1. Extend existing management dashboards with programming calendars, approvals, requests, authorized spending and communication with Operations.
2. Add approved property budgets, planned/actual expenses, vendor and activation costs, monthly totals and budget variance.
3. Expand aggregate property, portfolio and company reporting with actual adoption, registrations, verified attendance, repeat participation, Circle activity, Voice responses, satisfaction, demand and costs.
4. Clearly label estimates and data gaps. Never expose private conversations or individual profile information through management analytics.

**Exit:** authorized management can compare approved budgets with actual costs and view privacy-safe reporting derived from persisted activity.

## Phase 5 — acceptance and release
- Run complete resident, property-management, employee and administrator journeys with real authorized accounts.
- Verify persistence by reloading and reading results back; test approval, registration, waitlist promotion, cancellation, check-in, feedback and costs.
- Test cross-property denial, disabled users, assignment changes, restricted vendor files and role-specific approval rights.
- Verify desktop, tablet and mobile usability, accessibility and reduced motion.
- Compare preservation counts and relationships before/after migrations; confirm routes, legal acceptance, white-label previews, PWA behavior and integrations remain intact.
- Release only after verified acceptance, not merely because screens exist.

## Technical approach
- Preserve TanStack Start and Lovable Cloud; use additive migrations, existing clients/building relationships and current authentication.
- Extend existing entities where access rules match; separate assignments, approvals, registrations, attendance, providers and financial records where their concepts or permissions differ.
- Keep roles separate from user-editable profiles. Enforce authenticated assignment/permission checks in database policies and server functions, not just navigation visibility.
- Use private storage policies for sensitive files and append-only material-change audit records with authenticated actors.
- Enforce event/building consistency and capacity/waitlist transitions transactionally. Use configurable property categories and approval settings rather than hardcoded calendars.
- Default to event-triggered notifications; do not introduce high-frequency polling. Preserve existing external integrations and verify any new paid/provider dependency before activation.

## Delivery and constraints
Start with Phase 1 after approval; review each phase's working outcome before moving into the next structural expansion. The audit is complete at source level. Live database parity, authenticated acceptance and externally hosted branding remain unverified until those services can be inspected. No transformation features or schema changes have been applied yet.
