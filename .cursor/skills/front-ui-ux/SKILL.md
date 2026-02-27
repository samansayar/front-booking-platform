---
name: front-ui-ux
description: Defines UI/UX patterns for the front booking platform (landing, login/sign-up with OTP, and authenticated dashboard) using shadcn/ui-style components and JWT/OTP auth flows. Use when designing or refactoring front-end screens that talk to the salon booking API.
---

# Front Booking Platform UI/UX

## Scope

Use this skill when working on the front-end app (e.g. `front-booking-platform`) for:

- Home/landing page
- Login / sign-up (OTP-based)
- Authenticated dashboard (owner & basic customer views)

Preferred stack assumptions:

- React or Next.js
- Tailwind CSS
- shadcn/ui-style primitives (cards, buttons, inputs, dialogs, sheets)

## Core Principles

1. **Clarity first**: One primary action per screen, visually dominant.
2. **Mobile-first**: Design for small screens; enhance for desktop.
3. **Trust & security**: Auth flows must feel safe, predictable, and explicit.
4. **Speed feedback**: Every network action shows loading and error/success states.
5. **Match the API**: Use the described endpoints and error semantics from `api-docs.json`, especially:
   - `/api/v1/auth/request-otp`
   - `/api/v1/auth/verify-otp`
   - Protected resources using `bearer` JWT (e.g. `/api/v1/users/me`, `/api/v1/salons/my`).

---

## Home / Landing Page

### Goals

- Explain **what** the platform does (salon & barbershop booking/subscriptions).
- Show **who** it is for (salon owners and customers).
- Provide a clear **primary CTA** to start (e.g. “Start for free” → login/sign-up).

### Layout Guidelines

- **Hero section**:
  - Left: headline + subheadline describing instant bookings and schedule management.
  - Right: illustrative image or UI mock (card list of salons, calendar, etc.).
- **Social proof**:
  - Use `Card` components for testimonials, ratings, or “trusted by X salons”.
- **Feature grid**:
  - 3–4 concise feature cards (e.g. “Smart calendar”, “Conflict-free bookings”, “Owner dashboard”, “Subscriptions”).
- **Footer**:
  - Links to terms, privacy, and contact.

### Interaction & Visuals

- Primary button (`Button` with `variant="default"`) for “Get started” / “Login”.
- Secondary text link for “I already have an account”.
- Ensure strong contrasts and clear typographic hierarchy (H1, H2, body).

---

## Login / Sign-Up (OTP Flow)

The auth is **OTP via SMS**, per:

- `POST /api/v1/auth/request-otp`
- `POST /api/v1/auth/verify-otp`

### Screen 1 – Enter Mobile

- **Form**:
  - Label: “Mobile number”
  - Helper text about format (E.164 style) and privacy.
  - `Button` (primary) “Send code”.
- **State handling**:
  - Disable send button while request is in-flight.
  - Show error message for:
    - Rate limit (HTTP 429, “Too many OTP requests”).
    - Invalid number (client-side validation).
  - On success:
    - Show toast/snackbar “Code sent to [masked mobile]”.
    - Transition to OTP screen (Screen 2).

### Screen 2 – Verify OTP

- **Form**:
  - Display masked mobile (`+09***6931`) so user feels secure.
  - 4–6 digit `PinInput` style component or 6 separate `Input` boxes.
  - Primary button “Verify & continue”.
  - Link “Resend code” (respect backend rate limits; show countdown 0–120s).
- **State handling**:
  - While verifying, show spinner in button and disable inputs.
  - On HTTP 401 (“Invalid or expired OTP”):
    - Show inline error and keep user on same screen.
  - On success:
    - Store JWT securely (see **Security & Middleware** below).
    - Redirect to dashboard (owner or generic “choose role”/“create salon”).

---

## Dashboard (Authenticated)

The dashboard should surface data from authenticated endpoints like:

- `/api/v1/users/me`
- `/api/v1/salons/my`, `/api/v1/salons/my/services`
- `/api/v1/bookings`, `/api/v1/bookings/{id}...`

### Layout

- **Sidebar / top nav**:
  - Sections for: Overview, Salons, Services, Calendar/Bookings, Settings.
  - “Logout” placed in a clear, but non-primary location.
- **Overview card layout**:
  - Hero stats (today’s bookings, upcoming bookings, active salons).
  - Quick actions:
    - “Create salon”
    - “Configure working hours”
    - “View bookings”.

### Data Presentation

- Use `Card`, `Table`, and `Badge` components:
  - Bookings: status badges (`PENDING`, `CONFIRMED`, `CANCELED`).
  - Salons: show name, city, active/inactive state.
- Always show loading skeletons while awaiting responses.
- Empty states must:
  - Explain why it is empty (e.g., “You don’t have any salons yet”).
  - Offer a clear CTA (e.g., “Create your first salon”).

---

## Security, Middleware & Auth UX

The backend uses JWT bearer tokens and protected routes. Front-end behavior should:

1. **Token handling**:
   - Preferred: store JWT in **httpOnly cookies** if possible (server-side auth).
   - If you must store client-side (SPA only):
     - Prefer in-memory (React state, context) with refresh strategy.
     - Avoid long-lived tokens in `localStorage` unless strictly necessary.
2. **Routing middleware / guards**:
   - Public routes: home, login/OTP screens.
   - Protected routes: dashboard, salon management, working hours, bookings.
   - On route load:
     - If no valid token → redirect to login, but keep intended URL for after login.
3. **UI feedback on auth failures**:
   - `401 Unauthorized`:
     - Show a short message (“Your session expired, please log in again”).
     - Clear local auth state and redirect to login.
   - `403 Forbidden`:
     - Indicate missing role/permission (e.g., not `SALON_OWNER`).
     - Offer navigation back to a safe page.

### Logout

Using `POST /api/v1/auth/logout`:

- On click:
  - Confirm if needed (“Are you sure you want to log out?”).
  - Call logout endpoint, then:
    - Clear stored token(s).
    - Redirect to landing page.
  - If logout fails, still clear client token to avoid stuck sessions.

---

## Booking & Calendar UX (Owner View)

Based on endpoints such as:

- `/api/v1/working-hours/salons/{salonId}`
- `/api/v1/salons/{id}/availability`
- `/api/v1/bookings` (create, list, update, cancel, reschedule)

### Calendar & Slots

- Use a day or week view calendar with:
  - Time slots aligned with working hours.
  - Bookings rendered as blocks with status colors.
- When user chooses a date + service:
  - Fetch `/availability` for that salon/service.
  - Show clickable slot chips; disabled/greyed slots are not selectable.

### Conflict & Error States

- On creating bookings:
  - If HTTP 409 (“Time slot no longer available”):
    - Show a non-destructive warning (“This time just got booked, pick another slot”).
    - Refresh availability.
- On invalid inputs (past date, invalid time):
  - Keep validation messaging close to the relevant inputs.

---

## Customer-Facing Booking Flow (Basic)

For public or semi-public booking:

1. Pick salon → view services.
2. Pick service → choose date.
3. Fetch and show available slots.
4. Collect customer name + mobile.
5. Show confirmation with clear details and instructions for reschedule/cancel.

Use friendly language and ensure RTL support if targeting Persian users (as suggested by examples in `api-docs.json`).

---

## Examples

### Example: OTP Login Flow (High-Level)

Use this rough structure when implementing an OTP login:

```text
LoginPage
  - Step 1: MobileForm
  - Step 2: OtpForm
  - Shared: StatusBanner (errors, success)
```

### Example: Protected Layout

Wrap dashboard routes with a component that:

1. Checks auth state (JWT present & not expired).
2. Shows a spinner while validating.
3. Redirects to login if unauthenticated.
4. Renders children when authenticated.

