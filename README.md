# EazyTool Simulator Studio

EazyTool is a Next.js workspace for interactive demonstrations using seven fictional mobile applications. Sample transactions and prices run locally. The studio has no connection to payment processors, bank accounts or live market feeds.

## Using the studio

- **Play** launches the app with direct interaction. Navigation, demo purchases, reactions and settings are session interactions.
- **Edit** lets you select outlined values or browse fields for the current app. Saved versions contain configuration data. The browser keeps drafts, favorites and named versions locally.
- **Present** fills the workspace with the active preview and keeps the simulation indicator visible. Use Exit or Escape to return to Play.
- **Scenario** runs a twelve-step exercise based on the current configuration. Choose Run or use the slider. Apply result commits the displayed configuration as a single undoable edit. Switching modes discards unapplied changes.

The market scenarios use deterministic example curves. The budget and spending exercises model expenses against a monthly limit. Savings exercises show contributions towards an additional savings goal. These are fictional exercises for demonstrations.

Existing simulator IDs and storage keys stay stable across changes to display names. User-defined saved names are preserved.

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

Import this repository into Vercel and use the default Next.js settings. No secrets are required in standalone mode. The optional standalone setting is

```env
NEXT_PUBLIC_DASHBOARD_STUDIO_MODE=standalone
```

## Adding templates

See [`src/templates/dashboard-studio/README.md`](src/templates/dashboard-studio/README.md). Registering a template automatically adds it to the collection and enables its `/studio/[templateId]` route.

## Future EazyTool integration

The interfaces in `src/services/dashboard-studio` define the boundaries for Firebase identity, Firestore persistence, subscription entitlements and activity analytics. Integrated access must be verified by a trusted server endpoint rather than client-side flags.
