import type { ComponentType } from "react";

export type DeviceType = "mobile" | "desktop";
export type DashboardCategory =
  | "Cryptocurrency"
  | "Banking"
  | "Digital payments"
  | "Trading"
  | "E-commerce"
  | "Business analytics"
  | "Social media"
  | "Creator analytics";

export type CurrencyCode = "USD" | "GBP" | "EUR" | "NGN" | "CAD" | "AUD";

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export interface DashboardConfig {
  dailyCash?: number;
  creditLimit?: number;
  tokens?: Record<string, TokenValues>;
  profileName: string;
  prismPreferences?: import("@/schemas/dashboard-studio").PrismPreferences;
  prismTransfers?: import("@/schemas/dashboard-studio").PrismTransfer[];
  sprigReload?: boolean;
  sprigHistory?: import("@/schemas/dashboard-studio").SprigEntry[];
  sprigTag?: string;
  sprigPhoto?: string;
  dashboardTitle: string;
  primaryValue: number;
  secondaryValue: number;
  growth: number;
  currency: CurrencyCode;
  accentColor: string;
  backgroundColor: string;
  theme: "dark" | "light";
  dateRange: "7D" | "30D" | "90D" | "1Y";
  chartStyle: "area" | "line" | "bar";
  compact: boolean;
  chartData: ChartPoint[];
}

export type TokenValues = { units: number; price: number; change: number; delta: number };
export type TokenTarget = { symbol: string; field: keyof TokenValues | "balance" };
export type EditTarget = EditableField["key"] | TokenTarget;

export type EditableField = {
  key: keyof Omit<DashboardConfig, "chartData" | "tokens">;
  label: string;
  type: "text" | "number" | "select" | "color" | "toggle" | "range";
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
  step?: number;
};

export interface DashboardMetric {
  label: string;
  factor: number;
  format: "currency" | "number" | "percent";
}

export interface DashboardItem {
  holding?: number;
  name: string;
  symbol: string;
  value: number;
  change: number;
  color: string;
}

export interface DashboardTemplate {
  id: string;
  name: string;
  appName: string;
  description: string;
  category: DashboardCategory;
  devices: DeviceType[];
  isNew?: boolean;
  version: number;
  supportedThemes: ("dark" | "light")[];
  navigation: string[];
  primaryLabel: string;
  metrics: DashboardMetric[];
  items: DashboardItem[];
  defaultConfig: DashboardConfig;
  editableFields: EditableField[];
  previewComponent?: ComponentType<{ template: DashboardTemplate; config: DashboardConfig }>;
  thumbnailComponent?: ComponentType<{ template: DashboardTemplate }>;
}

export interface SavedConfiguration {
  id: string;
  name: string;
  templateId: string;
  templateVersion: number;
  config: DashboardConfig;
  createdAt: string;
  updatedAt: string;
}
