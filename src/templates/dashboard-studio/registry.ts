import type { DashboardConfig, DashboardTemplate, EditableField } from "./types";

const points = (values: number[]) =>
  values.map((value, index) => ({
    label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"][index] ?? `${index + 1}`,
    value,
    secondary: Math.round(value * (0.58 + (index % 3) * 0.06)),
  }));

const fields: EditableField[] = [
  { key: "profileName", label: "Profile name", type: "text" },
  { key: "dashboardTitle", label: "Balance label", type: "text" },
  { key: "primaryValue", label: "Primary value", type: "number", min: 0, max: 100000000 },
  { key: "secondaryValue", label: "Secondary value", type: "number", min: 0, max: 100000000 },
  { key: "growth", label: "Growth percentage", type: "range", min: -100, max: 500, step: 0.1 },
  {
    key: "currency",
    label: "Display currency",
    type: "select",
    options: ["USD", "GBP", "EUR", "NGN", "CAD", "AUD"].map((value) => ({ label: value, value })),
  },
  { key: "accentColor", label: "Accent color", type: "color" },
  { key: "backgroundColor", label: "Canvas color", type: "color" },
  {
    key: "dateRange",
    label: "Date range",
    type: "select",
    options: ["7D", "30D", "90D", "1Y"].map((value) => ({ label: value, value })),
  },
  {
    key: "chartStyle",
    label: "Chart style",
    type: "select",
    options: ["area", "line", "bar"].map((value) => ({ label: `${value[0].toUpperCase()}${value.slice(1)}`, value })),
  },
  { key: "compact", label: "Compact layout", type: "toggle" },
];

function config(
  title: string,
  primaryValue: number,
  secondaryValue: number,
  growth: number,
  accentColor: string,
  backgroundColor: string,
  data: number[],
): DashboardConfig {
  return {
    profileName: "Alex Morgan",
    dashboardTitle: title,
    primaryValue,
    secondaryValue,
    growth,
    currency: "USD",
    accentColor,
    backgroundColor,
    theme: "dark",
    dateRange: "30D",
    chartStyle: "area",
    compact: false,
    chartData: points(data),
  };
}

const rawDashboardTemplates: DashboardTemplate[] = [
  {
    id: "crypto-wallet", name: "SprigPay", appName: "SprigPay", category: "Cryptocurrency", isNew: true,
    description: "Practice payments, requests and cash management.", devices: ["mobile"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Home", "Assets", "Market", "Activity"], primaryLabel: "Portfolio balance",
    metrics: [{ label: "24h return", factor: .024, format: "currency" }, { label: "Assets", factor: .00017, format: "number" }, { label: "Allocation", factor: .00082, format: "percent" }],
    items: [{ name: "Aster", symbol: "AST", value: 48240, change: 5.2, color: "#8b5cf6" }, { name: "Nova", symbol: "NVA", value: 12780, change: 2.1, color: "#22d3ee" }, { name: "Lumen", symbol: "LMN", value: 6410, change: -1.3, color: "#f59e0b" }],
    defaultConfig: { ...config("Cash balance", 5000, 5, 4.5, "#ff4e57", "#000000", [42, 47, 45, 52, 56, 54, 63, 68]), theme: "dark", profileName: "Bryce Murphy" }, editableFields: fields,
  },
  {
    id: "digital-banking", name: "Tidemint", appName: "Tidemint", category: "Banking",
    description: "Explore practice accounts, spending insights, savings goals and expenses.", devices: ["mobile"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Overview", "Spend", "Goals", "Cards"], primaryLabel: "Available balance",
    metrics: [{ label: "Spent this month", factor: .22, format: "currency" }, { label: "Saved", factor: .09, format: "currency" }, { label: "Budget used", factor: .0016, format: "percent" }],
    items: [{ name: "Housing", symbol: "HOME", value: 1850, change: 0, color: "#2dd4bf" }, { name: "Dining", symbol: "FOOD", value: 486, change: -4.8, color: "#fb7185" }, { name: "Transport", symbol: "MOVE", value: 310, change: 2.4, color: "#60a5fa" }],
    defaultConfig: { ...config("Hello", 1842.50, 3500, 4.8, "#0070E0", "#f3f6fa", [68, 54, 61, 47, 58, 44, 51, 39]), theme: "light", profileName: "Alex Carter" }, editableFields: fields,
  },
  {
    id: "digital-payments", name: "Vico Circle", appName: "Vico Circle", category: "Digital payments", isNew: true,
    description: "A playful wallet with payment activity and category insights.", devices: ["mobile"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Wallet", "Pay", "Activity", "Profile"], primaryLabel: "Wallet balance",
    metrics: [{ label: "This week", factor: .14, format: "currency" }, { label: "Cashback", factor: .008, format: "currency" }, { label: "Payments", factor: .006, format: "number" }],
    items: [{ name: "Mellow Cafe", symbol: "MC", value: 18.40, change: 0, color: "#f97316" }, { name: "Dune Market", symbol: "DM", value: 76.20, change: 0, color: "#a78bfa" }, { name: "Cloud Mobile", symbol: "CM", value: 32, change: 0, color: "#38bdf8" }],
    defaultConfig: { ...config("Social payments", 51.88, 25, 12.4, "#0798f4", "#f5f5f7", [18, 25, 22, 34, 28, 41, 38, 49]), theme: "light", profileName: "Jordan Pays" }, editableFields: fields,
  },
  {
    id: "crypto-exchange", name: "Asterfold", appName: "Asterfold", category: "Trading",
    description: "Explore fictional accounts, transfers, planning, benefits and financial tools.", devices: ["mobile"], version: 1,
    supportedThemes: ["light"], navigation: ["Accounts", "Transfer", "Plan", "Benefits", "Menu"], primaryLabel: "Available balance",
    metrics: [{ label: "Day P&L", factor: .031, format: "currency" }, { label: "Open orders", factor: .00008, format: "number" }, { label: "Buying power", factor: .42, format: "currency" }],
    items: [{ name: "Aster / USD", symbol: "AST", value: 64218, change: 3.4, color: "#22c55e" }, { name: "Nova / USD", symbol: "NVA", value: 3482, change: -1.8, color: "#3b82f6" }, { name: "Lumen / USD", symbol: "LMN", value: 172, change: 8.1, color: "#eab308" }],
    defaultConfig: { ...config("Accounts", 2.18, 6, 6.75, "#0060b9", "#f6f6f8", [496, 312, 232, 120, 80]), theme: "light", profileName: "Eazy Jordan" }, editableFields: fields,
  },
  {
    id: "stock-portfolio", name: "Orbitveil", appName: "Orbitveil", category: "Trading",
    description: "Explore a practice token portfolio, swaps, predictions and market rankings.", devices: ["mobile"], version: 2,
    supportedThemes: ["dark"], navigation: ["Home", "Trade", "Predict", "Explore"], primaryLabel: "Portfolio value",
    metrics: [],
    items: [
      { name: "Ethereum", symbol: "ETH", value: 1894, change: 2.1, color: "#ffffff" },
      { name: "Solana", symbol: "SOL", value: 77.42, change: 4.8, color: "#000000" },
      { name: "Tether USD", symbol: "USDT", value: 1, change: -0.1, color: "#16a581" },
      { name: "USD Coin", symbol: "USDC", value: 1, change: 0, color: "#0756c9" },
      { name: "Moon Doge", symbol: "DOGE", value: .0031, change: 18.4, color: "#111111" },
      { name: "Wizard Hat", symbol: "HAT", value: .0009, change: -6.2, color: "#111111" },
    ],
    defaultConfig: { ...config("Tokens", 500.21, .28, 1.23, "#aa9ff0", "#000000", [500, 500.21]), profileName: "GG.xyz MS1" },
    editableFields: fields.filter(({ key }) => !["dateRange", "chartStyle", "compact"].includes(key))
      .map(field => field.key === "growth" ? { ...field, step: .01 } : field),
  },
  {
    id: "business-revenue", name: "Prismbay", appName: "Prismbay", category: "Business analytics",
    description: "Explore a practice crypto balance, asset prices, trades and portfolio allocation.", devices: ["mobile"], version: 2,
    supportedThemes: ["light"], navigation: ["Home", "Prices", "Buy / sell", "My assets", "More"], primaryLabel: "Your balance",
    metrics: [],
    items: [
      { name: "Bitcoin", symbol: "BTC", value: 63180.24, change: 1.24, color: "#fb9216", holding: 9350.68 },
      { name: "Ethereum", symbol: "ETH", value: 1904.08, change: 2.38, color: "#627eea", holding: 4569.79 },
      { name: "Tether", symbol: "USDT", value: 1, change: .01, color: "#16a581", holding: 0 },
      { name: "BNB", symbol: "BNB", value: 412.55, change: -.42, color: "#f5ba30", holding: 0 },
      { name: "Solana", symbol: "SOL", value: 77.86, change: 2.88, color: "#000000", holding: 1417.05 },
      { name: "XRP", symbol: "XRP", value: .5218, change: .94, color: "#23292f", holding: 0 },
      { name: "Dogecoin", symbol: "DOGE", value: .1234, change: -.61, color: "#c4a633", holding: 123.40 },
      { name: "Cardano", symbol: "ADA", value: .3841, change: 1.11, color: "#0033ad", holding: 0 },
      { name: "Chainlink", symbol: "LINK", value: 8.59, change: 3.36, color: "#295ada", holding: 0 },
      { name: "Litecoin", symbol: "LTC", value: 47.22, change: -.74, color: "#345d9d", holding: 0 },
      { name: "USD Coin", symbol: "USDC", value: 1, change: 0, color: "#0856cb", holding: 500 },
    ],
    defaultConfig: { ...config("Your balance", 15960.69, 342.18, 2.19, "#0052ff", "#ffffff",
      [16,13,21,11,26,20,30,24,36,29,41,39,49,44,54,59]), profileName: "Alex Kim", theme: "light" },
    editableFields: fields.filter(({ key }) => !["dateRange", "chartStyle", "compact"].includes(key))
      .map(field => field.key === "growth" ? { ...field, step: .01 } : field),
  },
  {
    id: "ecommerce", name: "Embercard", appName: "Embercard", category: "E-commerce",
    description: "Explore card balances, spending categories, Daily Cash and recent purchases.", devices: ["mobile"], version: 2,
    supportedThemes: ["light"], navigation: ["Wallet", "Card Balance", "Spending", "Daily Cash", "Transactions"], primaryLabel: "Card Balance",
    metrics: [],
    items: [
      { name: "Shopping", symbol: "SHOP", value: 520, change: 0, color: "#ff2d55" },
      { name: "Groceries", symbol: "CART", value: 410, change: 0, color: "#34c759" },
      { name: "Food & Drink", symbol: "FOOD", value: 340, change: 0, color: "#ff9500" },
      { name: "Transportation", symbol: "CAR", value: 180, change: 0, color: "#007aff" },
      { name: "Entertainment", symbol: "FILM", value: 120, change: 0, color: "#af52de" },
      { name: "Other", symbol: "OTHER", value: 90, change: 0, color: "#8e8e93" },
    ],
    defaultConfig: { ...config("Card Balance", 1240.55, 1660, 19.24, "#007aff", "#f2f2f7", [290,520,410,440]),
      theme: "light", profileName: "A. Kepler", emberCash: 226.78, creditLimit: 6000, dailyCash: 48.20 },
    editableFields: [
      { key: "profileName", type: "text", label: "Cardholder" },
      { key: "dashboardTitle", type: "text", label: "Balance label" },
      { key: "primaryValue", type: "number", label: "Card balance", min: 0 },
      { key: "secondaryValue", type: "number", label: "Monthly spending", min: 0 },
      { key: "emberCash", type: "number", label: "Wallet cash", min: 0 },
      { key: "creditLimit", type: "number", label: "Credit limit", min: 0 },
      { key: "dailyCash", type: "number", label: "Daily Cash", min: 0 },
      { key: "growth", type: "number", label: "APR (%)", min: 0, max: 500 },
      ...fields.filter(field => ["currency", "accentColor", "backgroundColor"].includes(field.key)),
    ],
  },
];

export const dashboardTemplates: DashboardTemplate[] = rawDashboardTemplates.map((template) => ({
  ...template,
  devices: ["mobile"],
  editableFields: template.editableFields.filter(({key}) => {
    const allowed: Record<string, string[]> = {
      "crypto-wallet": ["profileName","primaryValue","secondaryValue","currency","accentColor","backgroundColor"],
      "digital-banking": ["profileName","primaryValue","secondaryValue","currency","accentColor","backgroundColor"],
      "digital-payments": ["profileName","primaryValue","secondaryValue","currency","accentColor","backgroundColor"],
      "crypto-exchange": ["profileName","primaryValue","secondaryValue","currency","accentColor","backgroundColor"],
    };
    return !allowed[template.id] || allowed[template.id].includes(key);
  }).map(field => {
    const amounts: Record<string,string[]> = {
      "crypto-wallet": ["Cash balance","Invite reward"],
      "digital-banking": ["Available balance","Savings"],
      "digital-payments": ["Wallet balance","Friends"],
      "crypto-exchange": ["Checking","Savings"],
      "stock-portfolio": ["Portfolio value","Cash"],
      "business-revenue": ["Portfolio value","Daily change"],
    };
    const pair=amounts[template.id];
    if (pair && (field.key==="primaryValue" || field.key==="secondaryValue"))
      return {...field,label:pair[field.key==="primaryValue"?0:1]};
    return field;
  }),
  navigation: ["stock-portfolio", "business-revenue", "ecommerce"].includes(template.id) ? template.navigation : ["Dashboard", "Activity", "Profile", "Settings"],
}));

export const dashboardTemplateMap = new Map(dashboardTemplates.map((template) => [template.id, template]));

export function getDashboardTemplate(id: string) {
  return dashboardTemplateMap.get(id);
}

export const dashboardCategories = Array.from(new Set(dashboardTemplates.map((template) => template.category)));
