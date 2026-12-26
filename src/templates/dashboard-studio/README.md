# Application simulators

Templates are registered in `registry.ts`. Each registry entry defines its identity, category, device support, default validated configuration, editable fields, navigation, metrics and sample items.

Follow these steps to add a simulator.

1. Add a unique entry to `rawDashboardTemplates` and an icon, category and color in `components/dashboard-studio/library.tsx`. Define the supported exercises in `scenarios.ts`.
2. Use only fictional names and datasets.
3. Keep the permanent simulation indicator outside the editable application in PreviewStudio.
4. Add template-specific fields to `DashboardConfig` and the Zod schema only when the common controls are insufficient.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

The registry automatically publishes a valid entry in the collection and creates its `/studio/[templateId]` route.
