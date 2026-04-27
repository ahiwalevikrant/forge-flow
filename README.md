# ForgeFlow

ForgeFlow is a manufacturing operations dashboard built with Next.js 16, React 19, and a lightweight client-side data layer backed by `localStorage`.

It covers the core day-to-day flows for a small manufacturing shop:

- company setup and process definition
- job tracking across process stages
- vendor management
- vendor purchase orders
- gate pass issue and return tracking
- notifications and operational alerts

This app is currently frontend-only. There is no external API or database yet. All app data is stored in the browser.

## Stack

- Next.js `16.2.4`
- React `19.2.4`
- TypeScript
- App Router
- `next/font/google`
- Zustand is installed but not currently used

## Local Development

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

Lint the project:

```bash
npm run lint
```

Open `http://localhost:3000`.

## Product Flow

The app boots into one of two routes:

- `/setup` if the company has not completed setup
- `/dashboard` if setup is already complete

The setup wizard collects:

1. company name
2. industry type
3. enabled manufacturing processes

Once setup is complete, the rest of the product uses those selected processes as the shop-floor stage list for jobs.

## Important Architectural Choice

This project persists state in `localStorage`, but it also uses SSR because it runs on Next.js App Router.

That combination can easily cause hydration mismatches if the server renders default data and the client immediately renders saved browser data.

To avoid that, the app uses a cached snapshot pattern in [`lib/context.tsx`](/abs/path/c:/Users/Vikrant%20Ahiwale/Downloads/manuflow/lib/context.tsx):

- server render uses a stable default snapshot
- client render reads a stable cached browser snapshot
- changes are broadcast through `useSyncExternalStore`

If you change persistence behavior later, protect this pattern carefully. It is what keeps the dashboard/sidebar from mismatching during hydration.

## Codebase Structure

```text
app/
  layout.tsx             Root layout, fonts, AppProvider
  page.tsx               Entry redirect based on setup state
  globals.css            Global design tokens and utility styles
  setup/page.tsx         Setup wizard
  dashboard/page.tsx     Main dashboard
  jobs/page.tsx          Jobs CRUD and stage progression
  vendors/page.tsx       Vendor CRUD
  orders/page.tsx        Vendor order CRUD and status flow
  gatepasses/page.tsx    Gate pass CRUD and return handling
  notifications/page.tsx Alerts and notification center

components/
  AppShell.tsx           Shared layout wrapper for app pages
  Sidebar.tsx            Left navigation and company/process summary

lib/
  store.ts               Types, default data, normalization, localStorage helpers
  context.tsx            Global app state provider and mutation methods
```

## Route-by-Route Breakdown

### `app/layout.tsx`

Responsibilities:

- loads DM Sans and DM Mono via `next/font/google`
- wraps the application in `AppProvider`
- defines global metadata for the app

This is the root layout for the App Router setup.

### `app/page.tsx`

Responsibilities:

- checks whether company setup is complete
- redirects to `/setup` or `/dashboard`

This route does not render business UI. It is just an entry gate.

### `app/setup/page.tsx`

Responsibilities:

- multi-step onboarding flow
- collects company identity and industry
- lets the user select or create process stages
- persists the final selected process list into global app state

Key behavior:

- selected processes become the canonical stage list used by Jobs
- custom processes can be added inline
- setup completion flips `company.setupComplete` to `true`

### `app/dashboard/page.tsx`

Responsibilities:

- summary cards for operational metrics
- process pipeline view
- recent unread alerts
- recent jobs

Main derived metrics:

- active jobs
- completed jobs
- critical jobs
- overdue vendor orders
- overdue gate passes
- active vendors

### `app/jobs/page.tsx`

Responsibilities:

- create jobs
- edit jobs
- delete jobs
- hold/resume jobs
- advance jobs through the configured process flow
- show job details and process history

Important design detail:

- jobs use `company.processes` as the source of truth for stage progression
- `currentProcess` stores a process `id`
- `processHistory` stores each step transition over time

When a job advances:

- the next configured process becomes `currentProcess`
- a new history entry is appended
- when the job reaches the last process and advances again, its status becomes `completed`

### `app/vendors/page.tsx`

Responsibilities:

- create vendors
- edit vendors
- delete vendors
- activate/blacklist vendors
- search vendors by name or category

Vendor status options:

- `active`
- `inactive`
- `blacklisted`

### `app/orders/page.tsx`

Responsibilities:

- place vendor orders
- cancel or delete orders
- advance order status through a fixed flow
- show financial and overdue summaries

Order flow:

`pending -> confirmed -> shipped -> delivered`

Important detail:

- orders reference a vendor by `vendorId`
- `vendorName` is denormalized into the stored order for easier rendering

### `app/gatepasses/page.tsx`

Responsibilities:

- create gate passes
- support returnable and non-returnable passes
- track returned vs partially returned items
- delete passes
- flag overdue returnable passes

Key logic:

- a pass is overdue when it is returnable, has an `expectedReturn`, and is not yet fully returned
- return confirmation compares returned quantities against issued quantities

### `app/notifications/page.tsx`

Responsibilities:

- show persisted notifications
- show derived operational alerts
- filter by unread/type
- mark all notifications as read

There are two categories here:

1. persisted notifications created by mutations such as `addJob` and `addVendorOrder`
2. computed alerts derived from current state, such as overdue orders or critical jobs

## Shared UI Components

### `components/AppShell.tsx`

This is the main application frame:

- left sidebar
- optional page header title
- optional header action button area
- scrollable page content region

All main business screens use it.

### `components/Sidebar.tsx`

Responsibilities:

- app branding
- company summary
- primary navigation
- unread notification badge
- quick process list summary

This component depends on global app state and is one of the places most sensitive to hydration issues.

## State Model

All app-wide data lives in [`lib/store.ts`](/abs/path/c:/Users/Vikrant%20Ahiwale/Downloads/manuflow/lib/store.ts).

Primary domain types:

- `Process`
- `Vendor`
- `VendorOrder`
- `Job`
- `GatePass`
- `Notification`
- `CompanySetup`
- `AppData`

### `AppData`

`AppData` is the root shape for persisted state:

```ts
type AppData = {
  company: CompanySetup;
  jobs: Job[];
  vendors: Vendor[];
  vendorOrders: VendorOrder[];
  gatePasses: GatePass[];
  notifications: Notification[];
};
```

## Persistence Layer

[`lib/store.ts`](/abs/path/c:/Users/Vikrant%20Ahiwale/Downloads/manuflow/lib/store.ts) handles:

- default data creation
- `localStorage` read/write
- runtime normalization of saved data
- id/number generators

Important helpers:

- `getDefaultData()`
- `loadData()`
- `saveData()`
- `generateId()`

### Why normalization exists

Saved browser data can get stale or malformed while the app evolves.

`loadData()` normalizes persisted content so the app can recover safely if:

- process arrays are missing
- old local data has partial objects
- the user stored earlier broken setup data

That logic is especially important for `company.processes`, because Jobs depend on it.

## Global App Provider

[`lib/context.tsx`](/abs/path/c:/Users/Vikrant%20Ahiwale/Downloads/manuflow/lib/context.tsx) exposes all state mutations through a React context.

Main mutations:

- `updateCompany`
- `addJob`, `updateJob`, `deleteJob`
- `addVendor`, `updateVendor`, `deleteVendor`
- `addVendorOrder`, `updateVendorOrder`, `deleteVendorOrder`
- `addGatePass`, `updateGatePass`, `deleteGatePass`
- `addNotification`
- `markAllRead`

This file also computes:

- `unreadCount`

## Styling

Global styling lives in [`app/globals.css`](/abs/path/c:/Users/Vikrant%20Ahiwale/Downloads/manuflow/app/globals.css).

The app mostly uses:

- CSS custom properties for colors
- reusable utility classes such as:
  - `.card`
  - `.btn`
  - `.input`
  - `.badge`
  - `.table-wrap`
  - `.modal`
  - `.sidebar`

Visual style is intentionally dashboard-like:

- dark theme
- compact cards
- table-heavy management screens
- small action buttons

## Data Relationships

The most important cross-entity relationships are:

- `Job.currentProcess -> Process.id`
- `Job.processHistory[].process -> Process.id`
- `VendorOrder.vendorId -> Vendor.id`
- `VendorOrder.vendorName` is stored for display convenience
- `GatePass.vendorName` is stored as plain text

## CRUD Coverage

Current CRUD support by module:

| Module | Create | Read | Update | Delete |
|---|---|---|---|---|
| Company setup | Yes | Yes | Yes | No |
| Jobs | Yes | Yes | Yes | Yes |
| Vendors | Yes | Yes | Yes | Yes |
| Vendor orders | Yes | Yes | Yes | Yes |
| Gate passes | Yes | Yes | Yes | Yes |
| Notifications | System-generated | Yes | Mark read | No |

## Extending the App

If you want to add new features, these are the safest extension points:

### Add a new domain object

1. add its type to `lib/store.ts`
2. add it to `AppData`
3. update `getDefaultData()`
4. extend normalization if needed
5. add context mutations in `lib/context.tsx`
6. build the page in `app/...`

### Add new notifications

Create them inside the relevant mutation in `lib/context.tsx`, not inside random components. That keeps event creation close to the data change that caused it.

### Add a backend later

If this project moves to an API/database model:

- keep the domain types in `lib/store.ts` or move them into a shared `types` module
- replace `loadData`/`saveData` with API-backed query/mutation calls
- revisit hydration carefully
- remove client-only persistence assumptions from the provider

## Known Constraints

- no real authentication
- no backend persistence across browsers/devices
- no role-based permissions
- no optimistic error handling for storage failures
- some UI still uses inline styles rather than extracted components

## Practical Notes for Future Work

- If you touch hydration, test both fresh load and reload on `/dashboard`.
- If you touch setup, verify that selected process IDs match the actual stored process list.
- If you touch jobs, verify create -> detail -> advance -> complete flow.
- If you touch gate passes, verify overdue badges and partial return logic.
- If you touch notifications, verify both stored notifications and computed alerts.

## Suggested Next Improvements

- move inline styles into reusable UI primitives
- add a real backend and authentication
- add edit support for vendor orders and gate passes
- add export/print support for gate passes
- add dashboard charts and per-process throughput trends
- add validation helpers shared across forms

## Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint"
}
```

## Current Status

The app is in a good prototype state for demoing manufacturing workflows locally in the browser. It is especially strong as a small single-user operational dashboard prototype, and the codebase is now documented well enough for the next round of feature work.
