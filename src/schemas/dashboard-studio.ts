import { z } from "zod";

export const chartPointSchema = z.object({
  label: z.string().trim().min(1).max(24),
  value: z.number().finite().min(-1_000_000_000).max(1_000_000_000),
  secondary: z.number().finite().min(-1_000_000_000).max(1_000_000_000).optional(),
});

export const tokenValuesSchema = z.object({
  units: z.number().finite().nonnegative().max(1e24),
  price: z.number().finite().min(1e-12).max(1e12),
  change: z.number().finite().min(-100).max(1e9),
  delta: z.number().finite().min(-1e12).max(1e12),
});

const currencySchema = z.enum(["USD", "GBP", "EUR", "NGN", "CAD", "AUD"]);
export const sprigEntrySchema = z.object({
  name: z.string().trim().min(1).max(96),
  value: z.number().finite().min(-100_000_000).max(100_000_000),
  currency: currencySchema,
  status: z.enum(["Completed","Pending","Failed"]),
  timestamp: z.number().int().min(0).max(8640000000000000),
  note: z.string().max(60).optional(),
});
export type SprigEntry = z.infer<typeof sprigEntrySchema>;

const prismPreferencesSchema = z.object({
  photo:z.string().max(200000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/).optional(),
  handle:z.string().regex(/^[a-zA-Z0-9_.]{1,32}$/).optional(),
  flags:z.record(z.string().max(40),z.boolean()).optional(),

  limit:z.number().min(1).max(100000000).optional(),
});
export type PrismPreferences = z.infer<typeof prismPreferencesSchema>;
const transferSchema=z.object({
  mode:z.enum(["Buy","Sell","Receive","Send"]).optional(),quantity:z.number().finite().nonnegative().optional(),
  symbol:z.string().max(12),recipient:z.string().max(100),note:z.string().max(100),
  total:z.string().max(50),time:z.number().finite()
});
export type PrismTransfer=z.infer<typeof transferSchema>;

export const dashboardConfigSchema = z.object({
  emberCash: z.number().finite().min(0).max(100_000_000).optional(),
  dailyCash: z.number().finite().min(0).max(100_000_000).optional(),
  creditLimit: z.number().finite().min(0).max(100_000_000).optional(),
  tokens: z.record(z.string().regex(/^[A-Z0-9]{1,12}$/), tokenValuesSchema).optional(),
  prismPreferences: prismPreferencesSchema.optional(),
  prismTransfers:z.array(transferSchema).optional(),
  sprigHistory: z.array(sprigEntrySchema).optional(),
  sprigTag: z.string().regex(/^\$[a-z0-9_]{1,32}$/i).optional(),
  sprigPhoto: z.string().max(200000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/).optional(),
  profileName: z.string().trim().min(1).max(48),
  dashboardTitle: z.string().trim().min(1).max(72),
  primaryValue: z.number().finite().min(0).max(100_000_000),
  secondaryValue: z.number().finite().min(0).max(100_000_000),
  growth: z.number().finite().min(-100).max(500),
  currency: currencySchema,
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  theme: z.enum(["dark", "light"]),
  dateRange: z.enum(["7D", "30D", "90D", "1Y"]),
  chartStyle: z.enum(["area", "line", "bar"]),
  compact: z.boolean(),
  chartData: z.array(chartPointSchema).min(2).max(24),
});

export const savedConfigurationSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().min(1).max(60),
  templateId: z.string().min(1).max(80),
  templateVersion: z.number().int().positive(),
  config: dashboardConfigSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const savedConfigurationsSchema = z.object({
  version: z.literal(1),
  items: z.array(savedConfigurationSchema).max(100),
});
