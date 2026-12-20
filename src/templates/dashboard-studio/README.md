# Dashboard Studio templates

Templates are registered in `registry.ts`. Each registry entry defines its identity, category, device support, default validated configuration, editable fields, navigation, metrics and sample items.

To add a template:

1. Add a unique entry to `dashboardTemplates`.
2. Use only fictional names and datasets.
3. Keep the persistent simulation label; it is owned by the shared renderer and is not an editable field.
4. Add template-specific fields to `DashboardConfig` and the Zod schema only when the common controls are insufficient.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

The registry automatically publishes a valid entry in the collection and creates its `/studio/[templateId]` route.
