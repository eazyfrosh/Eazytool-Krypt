import type { DashboardConfig, DashboardItem, TokenTarget, TokenValues } from "./types";

const positions: Record<string, Pick<TokenValues, "units" | "delta">> = {
  ETH: { units: .00158, delta: .04 },
  SOL: { units: .02504, delta: .03 },
  USDT: { units: .72, delta: -.001 },
  USDC: { units: .27218, delta: -.001 },
  DOGE: { units: 1, delta: .001 },
};

export function tokenValues(item: DashboardItem, config: DashboardConfig): TokenValues {
  return config.tokens?.[item.symbol] ?? {
    price: item.value,
    change: item.change,
    ...(item.holding !== undefined ? { units: item.holding / item.value, delta: 0 } : positions[item.symbol] ?? { units: 0, delta: 0 }),
  };
}

export function editToken(current: TokenValues, field: TokenTarget["field"], value: number): TokenValues {
  // A holding has one source of truth. Editing its cash value changes the quantity.
  if (field === "balance") return { ...current, units: value / current.price };
  return { ...current, [field]: value };
}

export function portfolioItems(items: DashboardItem[], config: DashboardConfig) {
  return items.map(item => {
    const { units, price, change, delta } = tokenValues(item, config);
    return { ...item, units, delta, value: price, change, held: (item.holding === undefined && !!positions[item.symbol]) || units > 0 };
  });
}
