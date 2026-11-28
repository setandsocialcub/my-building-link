# CIVIQUE identity milestone — validation

## Delivered
- Public application identity, shared tokens and typography, entry/access/onboarding screens, installation controls and app icons now use CIVIQUE.
- Every content route now supplies unique page-specific CIVIQUE metadata. Root screenshot social-image overrides were removed.
- Existing routes, accounts and authentication handlers were retained. Optional invitation/channel search inputs no longer force every navigation caller to provide absent values.
- Property overrides remain intact. Navigation refresh guards and default-icon/name/theme restoration prevent one property's pending branding request from applying after moving elsewhere.
- Published property manifests use public, projected identity fields—not privileged reads. Anonymous full-table grants were explicitly removed; drafts and email settings remain unreadable.
- Platform legal documents were published as version 2 with brand-name-only changes. Version 1 documents and resident acceptance history were retained.

## Verified
- Latest preview compilation: build OK.
- Three concrete identity/preservation tests pass.
- SQL access regression test: published name/icon readable; draft/email configuration unreadable; branding modification disallowed for anonymous visitors. All five checks true after correction.
- Homepage and entry navigation verified at 998×817 desktop, 390×844 mobile and 768×1024 tablet. Homepage has no horizontal overflow or observed runtime errors.
- iPhone and Android emulation shows the correct installation instructions. Reduced-motion homepage reports zero running animations.
- Default and two property manifests return HTTP 200 with CIVIQUE defaults; referenced icons load; invalid property IDs return 400.
- Privacy, Terms and Community Standards show CIVIQUE without legacy public names; reading them preserves the signed-in account session.
- Before/after preservation counts match: 4 buildings, 12 resident profiles, 4 manager rows and 2 events.

## Not claimed complete
- Actual native installation on a published browser/device was not performed; preview intentionally does not register its app-shell service worker.
- Your restored account has no resident profile and is not an administrator. Admin denial remained intact; successful resident/manager/admin privileged journeys are not verified.
- Intentional tenant names and draft isolation are covered by focused tests; live editing/publishing through an authorized manager session still requires an assigned account.
- No project email sender is configured. Workspace has verified domains, but a sender choice and email setup are required before branded auth templates can be deployed. External domain URLs are unchanged.
- Later resident/Operations/budget/reporting phases are not implemented at this milestone and are held for phase-boundary review.
