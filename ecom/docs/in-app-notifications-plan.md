# In-app notifications — architecture and implementation plan

Status: **proposed, awaiting approval** (CLAUDE.md §2.2). Nothing below is implemented.
Audience: the engineer (or AI) implementing it. Read `CLAUDE.md`, `SPEC.md §11`, and this file first.

---

## 1. Goal

Move staff/admin alerts from email to an in-app notification centre (bell in the admin panel). Customers keep their emails **and** also get in-app notifications inside `/account`. This reduces email volume (staff mail) while customers keep email as the reliable channel.

| Audience | Events | Email | In-app |
|---|---|---|---|
| Staff / admin | new order, receipt uploaded, RFP inquiry | **off by default** (optional fallback, see D1) | **yes** |
| Customer | order placed / confirmed / dispatched / delivered / cancelled, payment received / rejected | yes (unchanged) | **yes** |
| Customer (auth) | welcome, verify email, password reset | yes (unchanged) | **no** (they may not be signed in; security mail) |

Non-goals (Phase 2, do **not** build): push/web-push, SMS/WhatsApp, WebSocket/SSE live push, per-user notification preferences, notification digests, new staff alert types not listed above (e.g. low stock).

---

## 2. Findings in the current code (verified)

- `NotificationsService.notify(event, payload)` (`apps/api/src/modules/notifications/notifications.service.ts`) enqueues one Agenda job `send-email`; never throws. It is `@Global()` and called from 7 places (orders placement, admin orders, customer orders, receipts, rfp, auth).
- Event payloads (`notification-events.ts`) carry only email addresses (`to`), not user ids. Staff events carry `to: string[]` taken from `settings.orderNotificationEmails`; RFP goes to `settings.rfpEmail`.
- `order.placed.staff` is sent only if `orderNotificationEmails.length > 0` (`order-placement.service.ts`).
- Auth model: two policies via decorators in `auth.decorators.ts` — `CustomerOnly()`, `StaffOnly()`, `RequirePermission(...)`, `RequireAnyPermission(...)`, `RequireAdmin()`. Current principal via `@CurrentUser()` (`Principal.userId`). Staff permissions are stored on `User.permissions` (ADMIN has all implicitly).
- Frontend: `apps/web/components/providers.tsx` already provides TanStack Query. Admin top bar is `components/admin/admin-topbar.tsx`; storefront header is `components/shop/header.tsx`; account layout is `app/(account)/account/layout.tsx`.
- `apps/web/lib/api-client.ts` handles `/api/...` vs `/api/admin/...` and 401 refresh separately for each — reuse it.
- Permissions relevant: `orders.view`, `orders.verify_payment`. **There is no RFP permission** → RFP in-app goes to ADMIN role only (D3).
- Note: CLAUDE.md §23–24 describe express-session; the real code uses access/refresh token cookies with the guard in `auth.guard.ts`. Follow the **code** (decorators above), not the stale doc text.

---

## 3. Design decisions (architect's calls)

1. **Fan-out on write.** One `notifications` row per recipient. Staff count is small (handful), so this is cheap, makes "mark read" per-user trivial, and keeps reads to a single indexed query.
2. **One entry point stays `notify()`.** Callers still say *what happened*. A static **routing table** decides channels and audience per event. No call site learns about channels.
3. **In-app write is inline, email stays on Agenda.** An in-app insert is one cheap `insertMany`; it should not wait up to 5 s for Agenda polling. Both paths are wrapped so `notify()` still never throws and never fails the triggering request. In-app insertion happens **after** the business transaction commits (same place the email enqueue happens today), never inside it.
4. **Recipients are resolved server-side at write time.** Staff: all `active`, non-deleted users with role `ADMIN`, plus role `STAFF` whose `permissions` include the event's required permission. Customers: `userId` from the payload. Never trust client input for recipients.
5. **Defence in depth on read.** Each row stores `requiredPermission`. Staff list/count queries exclude rows whose `requiredPermission` the caller no longer holds (ADMIN sees all). So revoking a permission also hides old alerts.
6. **Polling, not push.** The bell polls a tiny `unread-count` endpoint every 30 s (only while the tab is visible, plus on window focus). The full list loads when the dropdown opens. Fits 1 vCPU / 4 GB; no new infra, no new dependency.
7. **Retention.** TTL index deletes rows 30 days after creation (D2). Unread count is capped (`99+`) with a `limit`ed count.
8. **Links are relative paths** (`/admin/orders/{id}`, `/account/orders/{orderNumber}`), never absolute URLs, so they work in any environment and are safe to render with `next/link`.
9. **Content is plain text** (title + body), escaped by React on render. No HTML stored.
10. **No new dependencies.**

---

## 4. Data model

New file `apps/api/src/models/notification.model.ts` (register in `models.module.ts`; follow `audit-log.model.ts` for style: `BASE_SCHEMA_OPTIONS`, `TimestampedEntity`, `Lean` type).

Collection `notifications`:

| Field | Type | Notes |
|---|---|---|
| `recipientId` | ObjectId → User, required | the one user who sees it |
| `audience` | `'customer' \| 'staff'` | which bell it belongs to |
| `event` | string enum (`NotificationEvent` subset, see §5) | |
| `title` | string ≤ 120 | e.g. "New order ARI-2026-000123" |
| `body` | string ≤ 300 | one or two plain sentences |
| `link` | string ≤ 200, must start with `/` | relative path |
| `requiredPermission` | string (Permission) \| undefined | staff rows only; undefined = any staff / admin only is handled by routing, see below |
| `adminOnly` | boolean, default false | for RFP: only ADMIN role may read |
| `entityType` / `entityId` | `'order' \| 'rfp'` / string | for dedupe and future filters |
| `dedupeKey` | string | `${event}:${entityId}` |
| `readAt` | Date \| undefined | unread when missing |
| `createdAt`, `updatedAt` | timestamps | from base |

Indexes (declare in schema, CLAUDE.md §12):

- `{ recipientId: 1, audience: 1, createdAt: -1 }` — list.
- `{ recipientId: 1, audience: 1, readAt: 1 }` — unread count.
- `{ recipientId: 1, dedupeKey: 1 }` **unique** — prevents duplicates on retries/double calls (insert with `ordered: false` and ignore duplicate-key errors).
- `{ createdAt: 1 }` with `expireAfterSeconds: 30 * 24 * 3600` — TTL (read the value from a shared constant `NOTIFICATION_RETENTION_DAYS`).

`mongoose.set('sanitizeFilter', true)` is already on; build filters from validated values only.

---

## 5. Shared package (`packages/shared`)

Single source of truth (CLAUDE.md §6.3, §44):

- `src/constants.ts`: `NOTIFICATION_RETENTION_DAYS = 30`, `NOTIFICATION_POLL_MS = 30_000`, `NOTIFICATION_UNREAD_CAP = 99`.
- `src/enums.ts`: `IN_APP_NOTIFICATION_EVENTS` (const array) and type. Exactly these 10:
  `order.placed`, `order.confirmed`, `order.dispatched`, `order.delivered`, `order.cancelled`, `order.payment_received`, `order.payment_rejected` (customer) and `order.placed.staff`, `order.receipt_uploaded.staff`, `rfp.inquiry` (staff).
- `src/dto/notification.ts` (export from `dto/index.ts`): `NotificationDTO { id, event, title, body, link, read: boolean, createdAt: string }`, `UnreadCountDTO { count: number, capped: boolean }`.
- `src/schemas/notification.ts` (export from `schemas/index.ts`): Zod `notificationListQuerySchema` (`page`, `pageSize` max 100 default 20, `unreadOnly` boolean).
- Unit tests next to the files (`*.test.ts`), per CLAUDE.md §37.1.

---

## 6. API (`apps/api/src/modules/notifications`)

### 6.1 Routing table (new file `notification-routing.ts`)

A typed `Record<NotificationEvent, Route>`:

```ts
interface Route {
  email: 'always' | 'staff-optional' | 'never';   // see D1 for 'staff-optional'
  inApp?: {
    audience: 'customer' | 'staff';
    permission?: Permission;   // staff: who gets it
    adminOnly?: boolean;       // staff: ADMIN role only
  };
}
```

| Event | email | in-app |
|---|---|---|
| `user.welcome`, `auth.verify_email`, `auth.password_reset` | always | — |
| `order.placed` and the 6 other customer order events | always | customer |
| `order.placed.staff` | staff-optional | staff, `orders.view` |
| `order.receipt_uploaded.staff` | staff-optional | staff, `orders.verify_payment` |
| `rfp.inquiry` | staff-optional | staff, `adminOnly` |

Exhaustiveness: the `Record<NotificationEvent, …>` type makes adding an event without a route a compile error.

### 6.2 Payload additions (additive, `notification-events.ts`)

In-app needs ids; keep existing fields, add:

- all customer order events: `userId: string`.
- `order.placed.staff`, `order.receipt_uploaded.staff`: `orderId: string` (for the link). `to: string[]` stays (used only when email fallback is on). Callers must now call `notify` for staff events **even when `orderNotificationEmails` is empty** (today they skip) — the service decides email vs in-app.
- `rfp.inquiry`: `rfpId`/entity key (use a generated id; RFP is not persisted today — use the new notification's own dedupe: `rfp:${Date.now()}-${random}`; do not add an RFP collection, that is out of scope).

Update the 7 call sites (`order-placement.service.ts`, `admin-orders.service.ts`, `customer-orders.service.ts`, `receipts.service.ts`, `rfp.service.ts`) minimally — only pass the new fields.

### 6.3 Content builder (new file `in-app-content.ts`)

Pure function `buildInAppContent(event, payload) → { title, body, link, entityType, entityId }`. Plain text, sentence case (CLAUDE.md §20), money via `formatPKR`. Examples:

- `order.placed.staff` → title `New order {orderNumber}`, body `{customerName} · {areaName} · {formatPKR(total)} · {paymentMethodLabel}`, link `/admin/orders/{orderId}`.
- `order.receipt_uploaded.staff` → `Receipt uploaded for {orderNumber}`, link `/admin/orders/{orderId}`.
- `rfp.inquiry` → `New inquiry from {company}`, body = service + first 120 chars of brief, link `/admin` (dashboard), because **no RFP page exists**; the body carries the contact email/phone. (Building an RFP inbox is out of scope; see D3.)
- customer events → `Order {orderNumber} confirmed`, `On the way`, `Delivered`, etc., link `/account/orders/{orderNumber}`.
- Unit-test every event (snapshot of title/body/link; no HTML; length caps respected by truncation).

### 6.4 Recipient resolution (new `notification-recipients.service.ts`)

`staffRecipients({ permission?, adminOnly? }): Promise<ObjectId[]>` — one `User.find(...).select('_id').lean()` with: `status: 'active'`, `deletedAt` absent, and either `role: 'ADMIN'` or (`role: 'STAFF'`, `permissions: permission`, only when not `adminOnly`). Use existing user repository/model patterns; do not duplicate user queries if a helper exists in `users/`.

### 6.5 `NotificationsService.notify` (modified)

```
notify(event, payload):
  route = ROUTING[event]
  inApp  → resolve recipients, build content, insertMany (ordered:false, ignore dup-key)   [try/catch, log by event name only]
  email  → 'always': enqueue send-email as today
           'staff-optional': enqueue only if settings.staffEmailAlerts && payload.to non-empty (D1)
  never throws; the two channels fail independently
```

Logging: event name only, never payload (may contain links/phones) — same rule as today.

### 6.6 Repository + service + controllers

Follow CLAUDE.md §8: controller → service → repository.

- `notifications.repository.ts`: `list(recipientId, audience, filter, page, pageSize)`, `countUnread(recipientId, audience, filter, cap)`, `markRead(recipientId, id)`, `markAllRead(recipientId, audience)`. **Every query includes `recipientId` of the caller** — another user's notification id returns 404, never leaks.
- Staff permission filter: for STAFF callers add `$or: [{ requiredPermission: { $exists: false } }, { requiredPermission: { $in: caller.permissions } }]` and `adminOnly: { $ne: true }`; ADMIN callers skip the filter.
- `notifications.service.ts` (read side): mapping to `NotificationDTO`, pagination meta (`{ page, pageSize, total }`, max 100).

Endpoints (two controllers, same service, different policy and audience):

| Method + path | Policy | Behaviour |
|---|---|---|
| `GET /api/notifications` | `CustomerOnly` | paginated list, newest first, `?unreadOnly=` |
| `GET /api/notifications/unread-count` | `CustomerOnly` | `{ data: { count, capped } }` |
| `POST /api/notifications/:id/read` | `CustomerOnly` | idempotent; 404 if not the caller's |
| `POST /api/notifications/read-all` | `CustomerOnly` | marks the caller's unread as read |
| `GET /api/admin/notifications` | `StaffOnly` | same, audience `staff` |
| `GET /api/admin/notifications/unread-count` | `StaffOnly` | |
| `POST /api/admin/notifications/:id/read` | `StaffOnly` | |
| `POST /api/admin/notifications/read-all` | `StaffOnly` | |

Notes:
- `StaffOnly` is an explicit declaration (CLAUDE.md §25: no permission needed because rows are already scoped to the caller). Confirm the repo's admin route-walk test accepts `StaffOnly`; if it only accepts `RequirePermission`/`RequireAdmin`, extend the test to allow `StaffOnly` with a comment — do not weaken it otherwise.
- Do **not** add `AllowDuringPasswordChange` (staff forced to change password get no bell until done — consistent with SPEC §6.11).
- Responses use the standard envelope (`{ data }`, `{ data, meta }`). Add `Cache-Control: no-store` on the two `GET`s.
- `:id` validated with `ParseObjectIdPipe` (404 message "We couldn't find that notification.").
- Rate limit: reuse the global throttler; `unread-count` polling at 2/min/user is far below defaults — verify the default limit doesn't throttle it (if a global limit is low, exempt only this route with `@SkipThrottle()`).
- No audit log entries (not an admin data write listed in CLAUDE.md §31).
- Register in `NotificationsModule` (keep `@Global()`, export `NotificationsService` only). Add `requests.http` examples.

---

## 7. Settings (decision D1)

Add `staffEmailAlerts: boolean` (default `false`) to: `settings.model.ts` (+ `defaultSettings()`), `packages/shared/src/schemas/settings.ts` (+ test), `dto/admin.ts`, `admin-settings.dto.ts`, `admin-settings.service.ts` (audited like other settings fields), and `settings-view.tsx` ("Notifications" section: toggle labelled "Also email order and receipt alerts to the addresses below"). `orderNotificationEmails` and `rfpEmail` fields stay. Update the section copy to explain that alerts now appear in the bell and email is optional.

If the owner prefers a hard cut (no email at all), skip this section and make staff email `'never'` — then `orderNotificationEmails`/`rfpEmail` become dead settings and should be removed in a follow-up.

---

## 8. Frontend (`apps/web`)

All components client-side only where needed; the bell is a small client island, pages are Server Components that fetch the first page via `apiServer()` (CLAUDE.md §18).

New files:

- `lib/notifications/notification-api.ts` — typed wrappers over `apiClient()` taking a `scope: 'customer' | 'admin'` (base `/api/notifications` vs `/api/admin/notifications`).
- `lib/notifications/use-notifications.ts` — TanStack Query hooks: `useUnreadCount(scope)` (`refetchInterval: NOTIFICATION_POLL_MS`, `refetchIntervalInBackground: false`, `refetchOnWindowFocus: true`), `useNotificationList(scope, { enabled: dropdownOpen })`, `useMarkRead`, `useMarkAllRead` (invalidate both query keys; optimistic decrement of the count is fine).
- `components/notifications/notification-bell.tsx` (`"use client"`) — bell button with unread badge (`99+` when capped), opens a shadcn `Popover`/`DropdownMenu` (use whatever `components/ui` already has; do not add one) listing the latest 10, "Mark all as read", "View all" link. Accessible: `aria-label="Notifications, N unread"`, visible focus ring, 44 px touch target, `aria-live="polite"` on the badge, Esc closes, items are links.
- `components/notifications/notification-item.tsx` — title, body, relative time (use shared date formatter in `Asia/Karachi`; no ad-hoc timezone code), unread dot; clicking marks read then navigates to `link` (relative, `next/link`).
- `components/notifications/notifications-page-view.tsx` — full paginated list with "unread only" toggle and "Mark all as read".
- Pages: `app/(admin)/admin/notifications/page.tsx` and `app/(account)/account/notifications/page.tsx` (`robots: noindex` already inherited for account; set it for admin like other admin pages).
- Placement: bell in `components/admin/admin-topbar.tsx` (left of the user menu) with `scope="admin"`; bell in `components/shop/header.tsx` rendered only for a signed-in customer with `scope="customer"`; add a "Notifications" entry to `components/account/account-nav.tsx`. Admin sidebar nav does not need a new item (bell links to the page).
- Copy (sentence case, plain): "Notifications", "Mark all as read", "No notifications yet", "You're all caught up", "View all notifications".
- Polling must stop when signed out (the customer bell is only mounted when a customer session exists; on 401 the existing api-client logic handles sign-out).

Mobile-first: dropdown becomes a full-width sheet under the header on small screens.

---

## 9. Tests (CLAUDE.md §37)

**Shared:** schema tests (query defaults, max page size 100), constants.

**API unit:** routing table exhaustive over every event; `buildInAppContent` per event (no HTML, length caps, relative links); recipient resolution (ADMIN included, STAFF with / without permission excluded, blocked/deleted excluded).

**API e2e (supertest + mongodb-memory-server replica set), file `apps/api/test/notifications.e2e-spec.ts`:**
1. Placing an order creates one `order.placed` notification for the customer, and one `order.placed.staff` row for each ADMIN and for STAFF with `orders.view`; none for STAFF without it; none for other customers.
2. Receipt upload → `order.receipt_uploaded.staff` only to `orders.verify_payment` holders + ADMIN.
3. RFP submit → rows only for ADMIN role; STAFF (even with all permissions) cannot read it.
4. Status changes by admin (confirm, dispatch, deliver, cancel, payment received/rejected) create customer notifications with correct links.
5. Ownership: customer A cannot list/mark customer B's notification (404); customer token on `/api/admin/notifications` → 401/403; staff token on `/api/notifications` → rejected (SPEC §3.2).
6. Permission revoked after delivery → staff list/count no longer include that row.
7. List pagination (page size ≤ 100), `unreadOnly`, newest first; unread count and cap; `read` idempotent; `read-all` only touches the caller's rows and audience.
8. Dedupe: double `notify` for the same entity inserts once.
9. Failure isolation: if in-app insert throws, `notify()` does not throw and the email still enqueues (and vice versa); the order request still returns 201.
10. Email routing: with `staffEmailAlerts=false` no `send-email` job for staff events (but customer emails still enqueue); with `true` and non-empty `to`, it enqueues. Existing email tests must keep passing (update only what the payload additions require).
11. Route-walk/guard test still passes with the new routes.

**Web:** component tests only if the repo already has a web test setup; otherwise rely on typecheck/lint/build plus manual steps below.

Finish with `pnpm typecheck && pnpm lint && pnpm test && pnpm build` (CLAUDE.md §2.6).

---

## 10. Implementation order (one logical commit each)

1. `docs(spec): add in-app notifications to §11` — SPEC edits (§1.3 sentence "currently sends email only", §11 new subsection "In-app notifications": audience/event table, retention, polling, endpoints, `staffEmailAlerts`) + `PROGRESS.md` entry.
2. `feat(shared): add notification DTOs, schemas and constants`.
3. `feat(api): add notifications model and in-app delivery` — model, recipients, content builder, routing table, `notify()` changes, payload additions + call-site updates, unit tests.
4. `feat(api): add notification inbox endpoints` — repository, service, two controllers, e2e tests, `requests.http`.
5. `feat(settings): add staff email alerts toggle` — D1 end to end.
6. `feat(web): add notification bell and pages` — admin + storefront/account.

Files to create/modify (summary):

- Create: `apps/api/src/models/notification.model.ts`; `apps/api/src/modules/notifications/{notification-routing.ts, in-app-content.ts, notification-recipients.service.ts, notifications.repository.ts, notifications-inbox.service.ts, notifications.controller.ts, admin-notifications.controller.ts, dto/*}` + specs; `apps/api/test/notifications.e2e-spec.ts`; shared `dto/notification.ts`, `schemas/notification.ts` (+ tests); the web files in §8.
- Modify: `models.module.ts`, `notification-events.ts`, `notifications.service.ts`, `notifications.module.ts`, the 5 call-site services, settings files in §7, `admin-topbar.tsx`, `header.tsx`, `account-nav.tsx`, `SPEC.md`, `PROGRESS.md`, `apps/api/requests.http`.
- Dependencies: **none**.

---

## 11. Manual test script

1. Start Mongo (`docker compose -f infra/docker-compose.yml up -d`), `pnpm dev`, seed demo data.
2. Sign in as a customer in one browser profile and as ADMIN in another; also a STAFF user with only `orders.view`, and one with no order permissions.
3. As the customer, place a COD order → ADMIN and the `orders.view` staff see the bell badge within ~30 s (or instantly on focus); the staff without permission sees nothing; the customer sees "Order … placed" and also receives the email in the logs.
4. Place a bank-transfer order and upload a receipt → only ADMIN and `orders.verify_payment` staff get the receipt alert.
5. As ADMIN confirm → dispatch → deliver → customer bell updates at each step, links open the right order; "Mark all as read" clears the badge.
6. Submit the public RFP form → only ADMIN gets it.
7. Revoke a permission from the staff user → their list no longer shows that alert type.
8. Settings → toggle "Also email order and receipt alerts" on with an address → a staff email job is logged; off → none.
9. Check the 99+ badge (insert 100+ rows via script) and mobile layout at 390 px.

---

## 12. Open decisions for the owner (defaults used if unanswered)

- **D1 Staff email.** Default: keep the email settings, add `staffEmailAlerts` (default off). Alternative: remove staff email entirely.
- **D2 Retention.** Default 30 days.
- **D3 RFP visibility.** Default ADMIN-only, because no RFP permission exists and I must not invent permissions (CLAUDE.md §2.1). There is also no RFP inbox page; the notification body carries the inquirer's contact details and links to the dashboard. A real RFP inbox is separate scope.
- **D4 Which staff get new-order alerts.** Default `orders.view`. Alternative `orders.update_status` (only those who act on orders).
- **D5 Customer self-cancel.** Default: customer also gets an in-app "Order cancelled" row when they cancel it themselves (same event). Alternative: skip in-app when the customer is the actor.
- **D6 Live push.** Default polling every 30 s; SSE/WebSocket is a possible later upgrade (no schema change needed).
