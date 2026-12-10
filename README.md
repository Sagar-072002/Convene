# Convene

Convene is a full-stack event management and registration platform. Organizations sign up, create events, build a public landing page and a custom registration form without writing code, publish a shareable link, and manage every participant from a dashboard. All registrations are free, so there is no payment gateway.

This is my submission for the Addon Shareware Private Limited hiring assignment.

- **Live demo:** _not deployed yet_
- **Demo video:** _not recorded yet_

## Contents

- [Tech stack and why](#tech-stack-and-why)
- [Getting started](#getting-started)
- [Test credentials](#test-credentials)
- [Database schema](#database-schema)
- [Features](#features)
- [How the important parts work](#how-the-important-parts-work)
- [Security](#security)
- [Known issues](#known-issues)
- [Assumptions](#assumptions)
- [Project structure](#project-structure)

## Tech stack and why

| Area | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 15 (App Router) with React 19 | One codebase for the dashboard, the public server-rendered event pages (good for sharing and SEO) and the API. Server actions keep mutations next to the data. |
| Language | TypeScript, strict mode | Catches mistakes at compile time. Zod schemas are the single source of truth for both validation and types. |
| Database | **PostgreSQL** on Neon | The data is relational: organizations own events, events have ticket categories and registrations. I wanted real foreign keys, unique constraints (one registration per email per event, unique slugs and registration IDs) and **transactions with row locks** so two people can never take the last seat. Flexible content (landing page sections, form answers) is stored as JSONB, so I get relational integrity where it matters and flexibility where the shape varies per event. |
| ORM | Prisma 6 | Type-safe queries and versioned migrations. |
| Styling and icons | Tailwind CSS 4 and lucide-react | A small design system of reusable components, with a teal primary (`#008080`), a saffron secondary, warm neutrals and a serif display face (Fraunces) for headings. Flat surfaces and thin borders instead of gradients and heavy shadows. A responsive app shell with a sidebar on desktop and a drawer on mobile, and a Ctrl+K quick switcher. |
| Validation | Zod | The same schemas validate the browser form and the server action. The server never trusts the client. |
| Auth | bcrypt password hashes, signed JWT in an httpOnly cookie (`jose`) | Simple, stateless sessions without a third-party service. Every request is re-checked against the database. |
| Email | Nodemailer over SMTP | Works with any provider. Mailtrap sandbox is easiest for development. |
| File storage | Cloudinary in production, local disk in development, behind one `StorageProvider` interface | Local disk needs zero setup while developing, but serverless hosts such as Vercel do not keep local files, so production uses Cloudinary. The app switches automatically when the Cloudinary settings are present. |

## Getting started

**Requirements:** Node.js 20 or newer and a PostgreSQL database. A free [Neon](https://neon.tech) project works well.

```bash
# 1. Install dependencies (also generates the Prisma client)
npm install

# 2. Create your environment file and fill it in
cp .env.example .env

# 3. Create the tables
npm run db:deploy

# 4. (Optional) Load the demo organizer, admin and a sample event
npm run db:seed

# 5. Start the app
npm run dev
```

Open http://localhost:3000.

### Environment variables

Copy `.env.example` to `.env`. Never commit `.env`.

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | yes | Base URL used for public links and emails, e.g. `http://localhost:3000`. |
| `DATABASE_URL` | yes | PostgreSQL connection string used by the app. On Neon, use the **pooled** string (host contains `-pooler`). |
| `DIRECT_URL` | yes | Direct (non-pooled) connection string used by Prisma migrations. |
| `AUTH_SECRET` | yes | At least 32 random characters. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for deployment | Store images in Cloudinary. Without all three, images go to local disk (development only). |
| `UPLOAD_DIR` | no | Folder for local uploads. Defaults to `./uploads`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | no | SMTP settings. Without them registrations still work, but no confirmation email is sent. |

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` / `npm start` | Production build and server. |
| `npm test` | Run the automated test suite (Node's built-in test runner, 140+ tests). |
| `npm run typecheck` | TypeScript check. |
| `npm run lint` | ESLint. |
| `npm run db:migrate` | Create and apply a migration during development. |
| `npm run db:deploy` | Apply existing migrations (use this on a fresh database). |
| `npm run db:seed` | Load demo data. Refuses to run in production unless `SEED_ALLOW_PRODUCTION=1`. |
| `npm run db:studio` | Browse the database in Prisma Studio. |

## Test credentials

Created by `npm run db:seed`:

| Role | Email | Password |
| --- | --- | --- |
| Organization (main demo) | `demo@example.com` | `Demo@12345` |
| Organization | `demo2@example.com` (Green Campus Club), `demo3@example.com` (Startup Hub) | `Demo@12345` |
| Platform admin | `admin@example.com` | `Admin@12345` (log in at `/admin/login`) |

The seed fills the app with realistic demo data: four organizations (one of them deactivated, to show the admin panel), 10 events in every status (published, closed, draft, cancelled and taken down), and about 180 registrations spread over the last weeks. The main event, **TechFest Demo 2027** at `/event/techfest-demo`, has a full landing page, a custom form, three ticket categories and 45 registrations. Re-running the seed resets the demo accounts' data. These accounts have well-known passwords, so do not seed a real production database.

## Database schema

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : owns
    EVENT ||--o| LANDING_PAGE : has
    EVENT ||--o{ FORM_FIELD : defines
    EVENT ||--o{ TICKET_CATEGORY : offers
    EVENT ||--o{ REGISTRATION : receives
    TICKET_CATEGORY ||--o{ REGISTRATION : "chosen in"

    ORGANIZATION {
        string id PK
        string email UK
        string name
        string phone
        string passwordHash
        string logoUrl
        string description
        enum role "ORGANIZER or ADMIN"
        boolean isActive
    }
    EVENT {
        string id PK
        string organizationId FK
        string slug UK
        string name
        string description
        string category
        date date
        string startTime
        string endTime
        enum mode "ONLINE or OFFLINE"
        string venue
        enum status "DRAFT, PUBLISHED, CLOSED, CANCELLED, TAKEN_DOWN"
        int maxRegistrations
        datetime registrationStart
        datetime registrationEnd
    }
    LANDING_PAGE {
        string id PK
        string eventId FK,UK
        string template
        json hero
        json theme
        json sections "ordered list of sections"
    }
    FORM_FIELD {
        string id PK
        string eventId FK
        string label
        enum type "9 field types"
        boolean required
        json options
        json validation
        string presetKey
        int position
    }
    TICKET_CATEGORY {
        string id PK
        string eventId FK
        string name
        int quantity
        int position
    }
    REGISTRATION {
        string id PK
        string registrationCode UK
        string eventId FK
        string ticketCategoryId FK
        string fullName
        string email "unique per event"
        string phone
        json answers "keyed by form field id"
        datetime createdAt
    }
```

Design notes:

- A registration's `answers` are keyed by the **form field id**, so renaming a field's label never breaks old registrations. `fullName`, `email` and `phone` are also stored as columns (found through each field's `presetKey`) so participants can be searched and filtered with plain SQL.
- `(eventId, email)` is unique: one registration per email per event.
- Deleting an event cascades to its landing page, form fields, ticket categories and registrations.

## Features

### Core modules

| # | Module | Status |
| --- | --- | --- |
| 1 | Organization sign-up, login, logout, logo upload, per-organization data isolation | Done |
| 2 | Dashboard: totals, upcoming and past events, recent registrations, quick create | Done |
| 3 | Event creation: step-by-step form, banner and logo | Done |
| 4 | Landing page builder: 7 sections, add / remove / reorder, hero, colors, fonts, light and dark theme, live and full-page preview | Done |
| 5 | Dynamic form builder: 9 field types, mandatory toggle, options, email and phone validation, min / max length and number range | Done |
| 6 | Ticket categories, per-category quantity, event-wide limit, registration window, remaining seats, automatic close | Done |
| 7 | Publish, unpublish, close and reopen registrations, readable public URL (`/event/techfest-demo`) | Done |
| 8 | Participant registration: all answers saved, unique registration ID, confirmation page, confirmation email | Done |
| 9 | Event management: stats, participant search and filters, details, CSV export, edit, cancel, delete | Done |
| 11 | UI/UX: responsive app shell, design system, toasts, skeleton loading, empty and error states, client and server validation, accessible focus and labels | Done |

### Beyond the brief

| Feature | What it does |
| --- | --- |
| Dashboard insights | Registration trend across all events, a "needs attention" list (drafts without tickets, nearly full events, closing windows, events with no sign-ups), top events and a check-in rate. New organizations see an onboarding checklist. |
| Check-in desk | Check people in by scanning a ticket's QR code or typing the registration ID, or from a searchable roster. Shows a live checked-in count, and check-in state appears in the participants list, the CSV export and the overview. |
| Add to calendar | Public event pages and the confirmation page offer an `.ics` download that works in Google, Apple and Outlook calendars. |
| Duplicate event | Copies an event's details, landing page, form and tickets into a new draft (without registrations or uploaded images). |
| Account settings | Edit the organization profile and logo, and change the password. |
| Quick switcher | Ctrl+K (or Cmd+K) jumps to any page or event. |

### Bonus items

| Item | Status |
| --- | --- |
| Admin panel (platform owner): separate login, all organizations and events, platform-wide totals, activate / deactivate organizations, take down events | Done |
| QR-code ticket: QR on the confirmation page and a downloadable SVG ticket | Done |
| Registrations-over-time chart: 7 / 14 / 30 day range, hover details, table view | Done |
| Automated tests: 140+ unit tests for validation, seat availability, status rules, CSV, QR, email and auth | Done |
| Drag-and-drop section ordering | Skipped |
| Second landing page template | Skipped |
| File-upload form fields | Skipped |
| Multiple event images and promo video link | Skipped |

### Not done

- Live deployment and demo video are not finished yet.
- The Cloudinary upload code is written and its request signing is unit tested against Cloudinary's documented example, but it has not yet been run against a real Cloudinary account.

### Admin panel

Admins have their own login at `/admin/login`, separate from organizations. An admin account cannot use the organizer login and the other way round. Admins can see every organization and event and the platform totals, **deactivate** an organization (it is logged out and its public events go offline), and **take down** an event (it goes offline and its organizer cannot republish it; only an admin can restore it). There is no admin sign-up: admin accounts are created directly in the database (the seed script creates one).

## How the important parts work

**Seat limits cannot be oversold.** Registering runs in one database transaction that first locks the event row (`SELECT ... FOR UPDATE`), then re-checks status, registration window, the event-wide limit and the chosen category's remaining seats. Concurrent requests for the same event are processed one at a time. I tested 4 simultaneous registrations for 2 seats and exactly 2 succeeded.

**One function decides availability.** `getRegistrationAvailability()` is used both to display seats on the public page and to enforce them when registering, so what visitors see and what the server allows can never disagree. Registration stops automatically when seats run out, when the closing time passes, or after the event day.

**One renderer draws every landing page.** The editor preview, the full-page preview and the public page all use the same `LandingPageRenderer`, so what an organizer previews is what visitors get.

**Dynamic forms are validated on the server.** `validateRegistrationAnswers()` builds the rules from the event's own form configuration (type, required, options, length and number limits). The browser also validates, but the server is authoritative.

## Security

- **Passwords** are hashed with bcrypt (cost 12). Login uses the same error for unknown emails and wrong passwords and does equal work for both, so accounts cannot be enumerated by timing.
- **Sessions** are signed JWTs in `httpOnly`, `sameSite=lax` cookies (`secure` in production). Each request re-loads the account, so deactivating an organization takes effect immediately.
- **Access control is enforced on the server.** Every query for events, participants, forms and exports is scoped to the logged-in organization. Other organizations' resources return "not found", which does not reveal that they exist. The owner always comes from the session, never from form data.
- **Input validation** with Zod on every server action. Landing page content is validated strictly: links must be `http(s)`, colors must be hex codes, and images must be files this app stored itself. That blocks `javascript:` links and CSS or markup injection.
- **Uploads** are checked by their real file signature, not the browser-supplied type. Only PNG, JPG and WebP are accepted (SVG is rejected because it can carry scripts), with size limits and random file names. Landing page image links must point at files in this app's own storage, never at another server.
- **CSV export** neutralizes cells that start with `=`, `+`, `-` or `@`, so a registrant cannot plant a spreadsheet formula.
- **Emails** HTML-escape all participant-supplied text.
- **Admin separation:** admin routes are guarded in middleware and again on the server, and organizers and admins cannot log in through each other's login page.
- **Secrets** live in `.env`, which is git-ignored. Only `.env.example` is committed, with placeholders.
- A hidden honeypot field in the registration form catches simple bots.

## Known issues

- No rate limiting on login, sign-up or registration yet.
- When an organizer replaces a landing page image, the old file stays on disk (event banner and logo replacements are cleaned up).
- If a form field's type is changed after people have registered, older answers may not match the new type.
- Cancelling an event does not email participants.
- Taking down an event or deactivating an organization does not record a reason or notify anyone.
- The tests cover the logic (validation, seat rules, security helpers). There are no browser end-to-end tests, and database transactions were verified with throwaway scripts rather than committed tests.
- Without Cloudinary settings, images are stored on local disk, which does not persist on serverless hosting. Set the Cloudinary variables before deploying.
- Image limits are small (event banner 3 MB, logos 1 MB) so a whole form stays under the 4.5 MB request limit of serverless hosts.
- Registration windows are stored as exact moments and shown in each person's browser timezone. Event dates are plain calendar days with no timezone.
- Late-night registrations near midnight UTC may land on the neighboring day in date-range filters, because filters use UTC days.

## Assumptions

- For **online** events the venue field holds a meeting link or platform name and is optional. For offline events it is required.
- Every registration needs a full name and an email, so those two form fields are fixed: they cannot be removed or made optional.
- One email address can register once per event. Different events are independent.
- The public link uses the event name (`/event/techfest-demo`). If a name is taken, a short random suffix is added. Renaming an event does not change its link.
- Only published and closed events are visible publicly. Drafts, cancelled and taken-down events return "not found".
- Cancelling is permanent. Deleting removes everything, including registrations, after typing the event name to confirm.
- Each landing page section can be added once.
- Event dates cannot be in the past when creating an event.
- The app is light-theme only.

## Project structure

```
prisma/              schema, migrations and the seed script
src/
  app/               routes (auth, dashboard, public event pages, uploads)
  components/ui/     reusable UI components (button, fields, cards, badges)
  config/            validated environment variables
  lib/               auth, storage, email, validation schemas, helpers
  modules/           feature modules, each with actions, queries and components
    auth/  dashboard/  events/  landing-page/  form-builder/  tickets/
    publishing/  public-event/  registration/  participants/  admin/
  types/             shared types
```

Each feature module keeps its server actions, database queries and React components together. Pure logic (availability, status rules, validation, CSV) has no framework dependencies, which makes it easy to test. Tests live next to the code they cover (`*.test.ts`).
