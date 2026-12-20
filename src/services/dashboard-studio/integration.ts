export type StudioMode = "standalone" | "integrated";

export interface StudioIdentity {
  userId: string;
  displayName?: string;
}

export interface AuthenticationAdapter {
  getIdentity(): Promise<StudioIdentity | null>;
}

export interface EntitlementAdapter {
  canAccessTemplate(userId: string, templateId: string): Promise<boolean>;
}

export interface ActivityAdapter {
  track(event: string, properties?: Record<string, string | number | boolean>): Promise<void>;
}

export const studioIntegrationConfig = {
  mode: (process.env.NEXT_PUBLIC_DASHBOARD_STUDIO_MODE ?? "standalone") as StudioMode,
};

// Integrated mode deliberately has no client-side access flag. EazyTool's future
// adapter must verify entitlements in a trusted server route before returning data.
