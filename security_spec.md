# Security Specification — Breadman Lawn and Landscape

## Data Invariants

1. **PII Isolation**: Client names, phone numbers, email addresses, street addresses, postal codes, gate instructions, and project descriptions exist **only** in `/bookings/{bookingId}`. Public `get` and `list` are completely denied on `/bookings`.
2. **Admin Authorization**: Only verified admins (`request.auth != null && request.auth.token.email_verified == true && (request.auth.token.email == 'godwithcode@gmail.com' || exists(/databases/$(database)/documents/admins/$(request.auth.uid)))`) may read, list, update, or delete `/bookings`.
3. **Atomic Multi-Document Create**: Every new booking in `/bookings/{reference}` must be created in the same Firestore `writeBatch` as its zero-PII status document `/booking_status/{reference}` (enforced with `existsAfter`). Standard weekday slots also require an atomic `/availability/{slotId}` lock document so double-booking fails at the database layer.
4. **Immutable Creation Fields & Server Timestamps**: `createdAt` and `updatedAt` must equal `request.time` on create; `updatedAt == request.time` on update. `reference`, `createdAt`, `fullName`, `email`, `phone`, `streetAddress`, `postalCode`, `primaryServiceId`, `primaryServiceName` cannot be altered on update.
5. **No Self-Escalated Status or Shadow Keys**: Public `create` requires `status == 'pending'`, `assignedCrew == ''`, `ownerNotes == ''`, strict `hasAll` + `hasOnly` key allowlists, Canadian postal code regex, email regex, and bounded string/array lengths.
6. **Public Status Lookup Without Scraping**: `/booking_status/{reference}` contains zero PII, denies `allow list`, and allows single-document `get` only by exact valid reference ID.
7. **Zero-PII Availability Queries**: `/availability/{slotId}` contains only `date`, `slot`, `reference`, and `createdAt`, and requires `date` format checks. Updates and deletes are admin-only.

## Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)

1. Unauthenticated `list` on `/bookings` — attempts to scrape client PII.
2. Authenticated non-admin `get` on `/bookings/BMD-2026-1001` — attempts horizontal PII read.
3. Unverified email spoofing (`email: 'godwithcode@gmail.com', email_verified: false`) on `/bookings` list.
4. Public `create` on `/bookings/BMD-2026-1002` with `status: 'confirmed'` (status escalation).
5. Public `create` on `/bookings/BMD-2026-1003` with shadow key `isAdmin: true`.
6. Public `create` on `/bookings/BMD-2026-1004` with invalid postal code `12345` (fails regex).
7. Public `create` on `/bookings/BMD-2026-1005` without matching `/booking_status/BMD-2026-1005` in the same batch (fails `existsAfter`).
8. Public `create` on `/bookings/BMD-2026-1006` with `projectDescription` exceeding 1500 chars (DoW guard).
9. Public `create` on `/bookings/BMD-2026-1007` with `addons` array > 10 items (Total Array Guard).
10. Public `create` on `/bookings/BMD-2026-1008` with client-forged `createdAt` not matching `request.time`.
11. Unauthenticated `list` on `/booking_status` — attempts to enumerate bookings.
12. Duplicate `create` on `/availability/2026-12-28_slot_0` when already occupied — blocked by `create` semantics (cannot overwrite).
