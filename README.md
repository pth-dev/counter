# Day Counter PWA

Web app that counts how many days have passed since a selected date.

The app includes:
- Installable PWA setup via manifest and service worker.
- Push notification flow for outside-app reminders (iOS fallback for icon badge limitation).
- Route-based i18n with 3 locales: Vietnamese (`/vi`), English (`/en`), Chinese (`/zh`).
- Modular App Router architecture with split feature components and dictionaries.

## Run locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## i18n routing

- Root path `/` auto-redirects by `Accept-Language` via `middleware.ts`.
- Explicit locale routes:
	- `/vi`
	- `/en`
	- `/zh`
- Dictionary files:
	- `messages/vi.json`
	- `messages/en.json`
	- `messages/zh.json`

## Optional VAPID configuration

For stable push notifications across server restarts, define VAPID keys in `.env.local`.

```bash
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_public_key
VAPID_PRIVATE_KEY=your_private_key
WEB_PUSH_SUBJECT=mailto:you@example.com
```

If keys are not set, the app generates ephemeral keys at runtime for quick development.

## Build and lint

```bash
pnpm lint
pnpm build
```

## iOS PWA notes

- Install the app using Add to Home Screen in Safari.
- iOS PWA does not reliably support badge count on icon via web APIs.
- This project uses push notifications as the outside-app reminder path.

## Current endpoints

- GET `/api/push/vapid` returns the current VAPID public key.
- POST `/api/push/test` sends a test push notification to one subscription.
