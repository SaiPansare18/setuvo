# Setuvo: product specification

## 1. What Setuvo is
Setuvo connects college event organisers with sponsors. It has three parts:
- A marketplace where organisers request sponsors, sponsors discover events, both negotiate offers, and both sign a digital agreement.
- A transparency log that shows sponsors aggregate, live metrics from the event (registered, attended, food received).
- Event tools for organisers, staff, and participants: registration, passes, scanners, food, and later judging. Event tools are an add-on for organisers. The platform is one product, not two.

The product name is Setuvo. The design follows the existing repository's tokens (ink and ember palette, bone text, rounded-2xl cards, font-display). Do not introduce a different palette.

## 2. Areas
1. Super admin (the founder only): platform health, request queue, flagged deals, logged lookups.
2. Marketplace: visible to organisers and sponsors.
3. Event tools: visible to organisers, staff, and participants, each with its own view.
Area 2 reads only published aggregate snapshots from area 3. It never reads personal records.

## 3. Sign-in and roles
- Google is the only sign-in method. There is no email or password sign-in, sign-up, password reset, or demo mode.
- Every Google user is created as a participant automatically. No approval is needed for participant.
- Organiser, sponsor, and super admin are granted, not chosen at sign-up.
- A user requests a role. The request is a row in role_requests with status: submitted, under_review, needs_info, approved, rejected, or revoked.
- Only the super admin approves, rejects, or revokes. Approval creates a row in role_grants. Revocation sets revoked_at.
- Roles live in role_grants, not in a single profiles.role column. One person can hold several roles.
- A rejected user may reapply after a waiting period. The length of that period is OPEN.
- Every organiser or sponsor route is checked on the server against role_grants. Row-level security enforces the same rule in the database. A hidden link is never access control.
- Verification documents (college ID, company registration) are uploaded to a private bucket, shown only to the super admin, and deleted after a decision. Default deletion is 30 days after the decision. This is OPEN for confirmation.

## 4. Navigation
- Marketplace and organiser entries are shown to everyone, but locked for anyone without the matching grant.
- Clicking a locked entry shows: raise a request to get access. It reveals nothing about the area's content.
- A direct URL to a locked route is refused on the server, and the attempt is logged.

## 5. Sessions and infrastructure
- Sessions use cookie-based @supabase/ssr. Middleware refreshes the session on each request.
- Supabase provides Postgres, auth, storage, and row-level security. Use an India region.
- The service-role key is server-only. The browser uses only the public anon key.
- Scale later to AWS or Google Cloud if needed. This is not in stage 1.
- Uptime target: 95 to 99 percent. For the event check-in window, reliability matters more than the monthly average.

## 6. Events
- Lifecycle: draft, published, active, completed, archived.
- Draft is visible only to the organiser. The registration link returns nothing before publish.
- Publish creates a new form version. Later edits create a new draft version. Existing registrations stay tied to their original version.
- Completion starts the 45-day retention clock.
- Events are created in Quick mode or Standard mode (form deadline, team setup, capacity). Mode details are OPEN.

## 7. Registration and passes
- A registration is an individual or a team. A team has a leader and up to six members. The size limit may vary by event type (OPEN).
- Fields are: full name, email, team name, track, and team members (name and email).
- Registrations start as pending. The organiser approves or rejects. Only approved registrations get a pass. Rejected registrations stay in the record for counts.
- One QR code per registration, whether individual or team.
- The QR encodes a signed token with the registration ID and a validity window. The signing secret stays on the server. The scanner verifies the signature offline with a public key.
- The validity window is OPEN.
- The participant sees only their own pass. The pass is locked until active.

## 8. Staff and scanners
- Organisers assign staff by Google email with a role: qr_scanner, food_scanner, coordinator, manager, or admin. Invitations show pending until the person signs in with that email, and expire after a set number of days (length OPEN).
- A staff member with a scanner role opens the event and lands directly on the scanner. They never see the participant or organiser dashboard.
- Attendance scanner: scan the QR, then show the registration's members by name only, with a checkbox for each. The scanner ticks who is present. On confirm, unticked members are recorded as absent. Each confirmation records the scanner and the time.
- A repeat scan of the same registration in the same session shows "already scanned" and adds nobody.
- Food scanner: the same scan flow against a selected meal session. A person may be served once per session, offline or online.
- Offline: each scan gets a unique scan ID and is queued on the device, encrypted at rest. The server accepts each scan ID once, so replays are safe. A visible "pending sync" count is shown. The queue is cleared only after a successful sync, or after the organiser explicitly discards it.
- Revocation: a revoked scanner stops writing on its next online call. Queued scans remain until synced or discarded by the organiser.
- Shared devices: a visible sign-out is required.
- Manual check-in is allowed with the same name check and audit trail.

## 9. Metrics for sponsors
Mandatory for every deal:
- Registered: count of approved registrations only.
- Attended: count of individual member check-ins.
- Food received: count of unique people served at least once across all meal sessions.
Optional, which the organiser may hide: Submissions and Winners. A hidden metric shows "Hidden by organiser".
- If an event had no food or no submissions, show "Not applicable", never zero.
- In-kind food deals (for example, a drinks sponsor supplying cans) also show units distributed, units supplied, and units per person, as a matrix.
- If the organiser does not use the event tools, the organiser may self-report the numbers. These are labelled "Self-reported by organiser, not verified by the platform".
- Sponsors see aggregate counts only, never names, emails, or other personal data.
- The sponsor view updates live and shows the time of the last update.
- Team totals are calculated from member rows, never stored separately.
- Metric snapshots are kept until the organiser deletes the event. OPEN: whether they must be kept longer while a signed agreement is in force.

## 10. Deals and negotiation
- Organisers request sponsors, and sponsors propose sponsorship for events. Each creates a sponsorship request.
- Free organisers may send 5 sponsor requests. A premium membership removes the limit. Sponsors may send unlimited requests.
- Negotiation uses structured offers and counter-offers (amount, deliverables, dates) plus a comment thread. Offers and comments are append-only and cannot be edited or deleted.
- Only an accepted offer changes the agreed terms.
- The agreement is a template chosen by event type (for example hackathon or cultural) and sponsor type (title or cash, or in-kind merchant). Templates are stored as versioned data.
- Both parties sign digitally. Store the signer name, time, template version, and document hash. Do not store an IP address unless the privacy notice says so.
- A changed term after signing creates a new template version that both must sign again.
- Refund and cancellation terms are written in the signed agreement.
- The agreement states the deal amount and the platform's fixed fee, shown on both sides' documents.
- Payment: no payment partner in stage 1. The sponsor and the college pay each other directly under the agreement. How the platform collects its fee is OPEN.
- Disputes: the decision-maker and response deadline are OPEN.

## 11. Pricing and limits (as discussed)
- Organiser: listing is free. Registrations are free up to 50. Extending the registration limit is paid.
- Premium membership: one tier that raises the registration limit and the number of sponsor requests.
- Sponsor: listing is free. Requests are unlimited on the free plan.
- The platform takes a fixed cut of a logged deal. The amount is OPEN.
- No billing code in stage 1. A premium flag on the account is enough.

## 12. Payments and notifications (stage 1)
- No payment gateway, no email sending, no SMS, no WhatsApp, no push. Build the screens and data models. Add an adapter interface with no live keys.
- On the organiser editor, show a card: "Payment gateway coming soon". It stores no fee value. Participants pay nothing through the platform in stage 1.

## 13. Retention and privacy
- Personal data (participant names, emails, cohort, team members, check-in and meal records with names, staff emails, Q&A content, submissions with personal details) is deleted 45 days after event completion.
- Payment history, invoices, signed agreements, and aggregate metric snapshots are kept under their own retention classes.
- Before deletion, produce an offline receipt (PDF) for the organiser and the sponsor. It contains deal terms, transaction history, and the final aggregate metrics. It contains no names or emails.
- The deletion is disclosed to users at registration and in the privacy notice. The platform does not retrieve personal data after deletion.
- Log the deletion job by counts only, for example "412 records deleted".
- Backups: state the backup retention period in the privacy notice. OPEN.
- Children under 18: guardian consent is needed before the account is active. The consent flow is OPEN.
- A named grievance officer is published. The founder is the initial grievance officer.
- Audit log retention: proposed 12 months. OPEN.

## 14. Security (non-negotiable)
- Never store or log personal data in plain text. Mask emails and phone numbers in any log.
- No passwords are stored.
- No secrets in client code.
- Access is enforced by row-level security and checked again on the server.
- Audit log is append-only.
- Penetration test and OWASP Top 10 review before the first college goes live.

## 15. Build order (guide, not a fixed rule)
1. Google sign-in, participant default, role requests, and super admin approval.
2. Locked navigation and the three area shells.
3. Event editor, publish, and the participant event page.
4. Registration form, approval, and the QR pass.
5. Scanners (attendance and food) with offline sync.
6. Sponsor metrics, retention job, and receipts.
7. Deals, offers, comments, and signed agreements.
8. Hardening and pilot readiness.
Each step is adjusted to what already exists in the repository.

## 16. Open decisions
- Section 3: A rejected user may reapply after a waiting period. The length of that period is OPEN.
- Section 3: Verification documents (college ID, company registration) are uploaded to a private bucket, shown only to the super admin, and deleted after a decision. Default deletion is 30 days after the decision. This is OPEN for confirmation.
- Section 6: Events are created in Quick mode or Standard mode (form deadline, team setup, capacity). Mode details are OPEN.
- Section 7: A team has a leader and up to six members. The size limit may vary by event type (OPEN).
- Section 7: The validity window is OPEN.
- Section 8: Invitations show pending until the person signs in with that email, and expire after a set number of days (length OPEN).
- Section 9: Metric snapshots are kept until the organiser deletes the event. OPEN: whether they must be kept longer while a signed agreement is in force.
- Section 10: How the platform collects its fee is OPEN.
- Section 10: Disputes: the decision-maker and response deadline are OPEN.
- Section 11: The platform takes a fixed cut of a logged deal. The amount is OPEN.
- Section 13: Backups: state the backup retention period in the privacy notice. OPEN.
- Section 13: Children under 18: guardian consent is needed before the account is active. The consent flow is OPEN.
- Section 13: Audit log retention: proposed 12 months. OPEN.