import { z } from "zod";

export const walletActivitySchema = z.object({
  entries: z.array(z.object({ name: z.string(), value: z.number(), note: z.string().optional() })),
  purchases: z.array(z.object({
    name: z.string(), amount: z.number(), note: z.string(), time: z.string(),
    bank: z.boolean().optional(), merchant: z.boolean().optional(), pending: z.boolean().optional(),
  })),
  orders: z.array(z.object({ ticker: z.string(), value: z.number(), amount: z.number(), date: z.string() })),
});

export const bankPaymentsSchema = z.array(z.object({
  sale: z.boolean().optional(), deposit: z.boolean().optional(),
  memo: z.string(), payee: z.string(), amount: z.number().positive(),
  source: z.number().int().min(0).max(1), destination: z.number().int().min(0).max(1).optional(),
  date: z.string(), reference: z.string(),
}));

export const orbitActivitySchema = z.array(z.object({
  entry: z.string(),
  cashCents: z.number().int(),
}));

export const emberActivitySchema = z.object({
  brunch: z.boolean(),
  entries: z.array(z.object({
    person: z.string(), amount: z.number().positive(), request: z.boolean(),
    id: z.string(), timestamp: z.number().int().nonnegative(),
  })),
});
