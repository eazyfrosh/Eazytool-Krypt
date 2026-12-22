# EazyTool Dashboard Studio

A standalone, production-oriented Next.js application for exploring and customizing fictional dashboard simulations. It contains ten original templates across cryptocurrency, banking, payments, trading, commerce, business, social media and creator analytics.

Every financial interface is clearly labeled as a simulation. The application does not connect to financial accounts, process transactions, or use real market APIs.

## Features

- Seven complete mobile app templates
- Dashboard, Activity, Profile and Settings screens in every app
- Reference-inspired light Money experience for the crypto wallet
- Tap-to-edit preview controls with a focused editing sheet
- Undo, redo and reset confirmation
- Dark/light themes and multiple currencies
- Search, category and device filters
- Favorites and named saved configurations
- Versioned LocalStorage persistence with Zod validation
- Firebase-ready authentication, storage and entitlement adapter interfaces
- Responsive and reduced-motion-aware design

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root route redirects to `/collection`.

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Deployment

Import this repository into Vercel and use the default Next.js settings. No secrets are required in standalone mode. Optionally set:

```env
NEXT_PUBLIC_DASHBOARD_STUDIO_MODE=standalone
```

## Adding templates

See [`src/templates/dashboard-studio/README.md`](src/templates/dashboard-studio/README.md). Registering a template automatically adds it to the collection and enables its `/studio/[templateId]` route.

## Future EazyTool integration

The interfaces in `src/services/dashboard-studio` define the boundaries for Firebase identity, Firestore persistence, subscription entitlements and activity analytics. Integrated access must be verified by a trusted server endpoint rather than client-side flags.
