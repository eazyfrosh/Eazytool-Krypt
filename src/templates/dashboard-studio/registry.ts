import type { DashboardConfig, DashboardTemplate, EditableField } from "./types";

const points = (values: number[]) =>
  values.map((value, index) => ({
    label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"][index] ?? `${index + 1}`,
    value,
    secondary: Math.round(value * (0.58 + (index % 3) * 0.06)),
  }));

const fields: EditableField[] = [
  { key: "profileName", label: "Profile name", type: "text" },
  { key: "dashboardTitle", label: "Dashboard title", type: "text" },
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
    id: "crypto-wallet", name: "Crypto Wallet", appName: "Orbit Money", category: "Cryptocurrency", isNew: true,
    description: "Track a fictional digital-asset portfolio, allocation and market activity.", devices: ["mobile"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Home", "Assets", "Market", "Activity"], primaryLabel: "Portfolio balance",
    metrics: [{ label: "24h return", factor: .024, format: "currency" }, { label: "Assets", factor: .00017, format: "number" }, { label: "Allocation", factor: .00082, format: "percent" }],
    items: [{ name: "Aster", symbol: "AST", value: 48240, change: 5.2, color: "#8b5cf6" }, { name: "Nova", symbol: "NVA", value: 12780, change: 2.1, color: "#22d3ee" }, { name: "Lumen", symbol: "LMN", value: 6410, change: -1.3, color: "#f59e0b" }],
    defaultConfig: { ...config("Cash balance", 5000, 5, 4.5, "#ff4e57", "#000000", [42, 47, 45, 52, 56, 54, 63, 68]), theme: "dark", profileName: "Riley Foster" }, editableFields: fields,
  },
  {
    id: "digital-banking", name: "Digital Banking", appName: "Paypal Bank", category: "Banking",
    description: "Explore demo accounts, spending insights, savings goals and expenses.", devices: ["mobile"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Overview", "Spend", "Goals", "Cards"], primaryLabel: "Available balance",
    metrics: [{ label: "Spent this month", factor: .22, format: "currency" }, { label: "Saved", factor: .09, format: "currency" }, { label: "Budget used", factor: .0016, format: "percent" }],
    items: [{ name: "Housing", symbol: "HOME", value: 1850, change: 0, color: "#2dd4bf" }, { name: "Dining", symbol: "FOOD", value: 486, change: -4.8, color: "#fb7185" }, { name: "Transport", symbol: "MOVE", value: 310, change: 2.4, color: "#60a5fa" }],
    defaultConfig: { ...config("Hello", 1842.50, 3500, 4.8, "#0878e8", "#f3f6fa", [68, 54, 61, 47, 58, 44, 51, 39]), theme: "light", profileName: "Alex Carter" }, editableFields: fields,
  },
  {
    id: "digital-payments", name: "Digital Payments", appName: "Pico Pay", category: "Digital payments", isNew: true,
    description: "A playful wallet with payment activity and category insights.", devices: ["mobile"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Wallet", "Pay", "Activity", "Profile"], primaryLabel: "Wallet balance",
    metrics: [{ label: "This week", factor: .14, format: "currency" }, { label: "Cashback", factor: .008, format: "currency" }, { label: "Payments", factor: .006, format: "number" }],
    items: [{ name: "Mellow Cafe", symbol: "MC", value: 18.40, change: 0, color: "#f97316" }, { name: "Dune Market", symbol: "DM", value: 76.20, change: 0, color: "#a78bfa" }, { name: "Cloud Mobile", symbol: "CM", value: 32, change: 0, color: "#38bdf8" }],
    defaultConfig: { ...config("Social payments", 0, 25, 12.4, "#0798f4", "#f5f5f7", [18, 25, 22, 34, 28, 41, 38, 49]), theme: "light", profileName: "Jordan Pays" }, editableFields: fields,
  },
  {
    id: "crypto-exchange", name: "Crypto Exchange", appName: "Chase Bank Financial", category: "Trading",
    description: "Explore fictional accounts, transfers, planning, benefits and financial tools.", devices: ["mobile"], version: 1,
    supportedThemes: ["light"], navigation: ["Accounts", "Transfer", "Plan", "Benefits", "Menu"], primaryLabel: "Available balance",
    metrics: [{ label: "Day P&L", factor: .031, format: "currency" }, { label: "Open orders", factor: .00008, format: "number" }, { label: "Buying power", factor: .42, format: "currency" }],
    items: [{ name: "Aster / USD", symbol: "AST", value: 64218, change: 3.4, color: "#22c55e" }, { name: "Nova / USD", symbol: "NVA", value: 3482, change: -1.8, color: "#3b82f6" }, { name: "Lumen / USD", symbol: "LMN", value: 172, change: 8.1, color: "#eab308" }],
    defaultConfig: { ...config("Accounts", 4820.55, 12300, 6.75, "#0876c9", "#f4f6f8", [38, 43, 39, 52, 49, 58, 54, 66]), theme: "light", profileName: "Eazy Jordan" }, editableFields: fields,
  },
  {
    id: "stock-portfolio", name: "Stock Portfolio", appName: "Northstar", category: "Trading",
    description: "Explore a simulated token portfolio, swaps, predictions and market rankings.", devices: ["mobile"], version: 2,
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
    id: "business-revenue", name: "Business Revenue", appName: "Coinbase", category: "Business analytics",
    description: "Explore a demo crypto balance, asset prices, trades and portfolio allocation.", devices: ["mobile"], version: 2,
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
    id: "ecommerce", name: "E-commerce", appName: "Wallet", category: "E-commerce",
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
      theme: "light", profileName: "A. Kepler", creditLimit: 6000, dailyCash: 48.20 },
    editableFields: [
      { key: "profileName", type: "text", label: "Cardholder" },
      { key: "dashboardTitle", type: "text", label: "Balance label" },
      { key: "primaryValue", type: "number", label: "Card balance", min: 0 },
      { key: "secondaryValue", type: "number", label: "Monthly spending", min: 0 },
      { key: "creditLimit", type: "number", label: "Credit limit", min: 0 },
      { key: "dailyCash", type: "number", label: "Daily Cash", min: 0 },
      { key: "growth", type: "number", label: "APR (%)", min: 0, max: 500 },
      ...fields.filter(field => ["currency", "accentColor", "backgroundColor"].includes(field.key)),
    ],
  },
  {
    id: "social-media", name: "Social Media", appName: "Pulse Social", category: "Social media",
    description: "Explore follower growth, engagement, audience and post analytics.", devices: ["mobile", "desktop"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Overview", "Content", "Audience", "Inbox"], primaryLabel: "Total followers",
    metrics: [{ label: "Engagement", factor: .000047, format: "percent" }, { label: "Reach", factor: 2.8, format: "number" }, { label: "Posts", factor: .00074, format: "number" }],
    items: [{ name: "Studio reveal", symbol: "01", value: 48200, change: 18.1, color: "#e879f9" }, { name: "Behind scenes", symbol: "02", value: 31900, change: 12.5, color: "#38bdf8" }, { name: "Weekly notes", symbol: "03", value: 18600, change: 8.2, color: "#a3e635" }],
    defaultConfig: config("Social pulse", 128400, 358420, 14.2, "#e879f9", "#130817", [34, 38, 44, 50, 48, 59, 67, 76]), editableFields: fields,
  },
  {
    id: "creator-analytics", name: "Creator Analytics", appName: "Frameflow", category: "Creator analytics", isNew: true,
    description: "Track fictional views, subscriber growth, watch time and content.", devices: ["desktop"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Overview", "Content", "Audience", "Earnings"], primaryLabel: "Total views",
    metrics: [{ label: "Watch hours", factor: .18, format: "number" }, { label: "Subscribers", factor: .044, format: "number" }, { label: "Demo earnings", factor: .0064, format: "currency" }],
    items: [{ name: "Designing with light", symbol: "12:40", value: 98400, change: 22.1, color: "#f43f5e" }, { name: "My tiny studio", symbol: "08:14", value: 76200, change: 18.4, color: "#8b5cf6" }, { name: "Color study #4", symbol: "05:08", value: 58400, change: 9.8, color: "#06b6d4" }],
    defaultConfig: config("Channel performance", 842600, 4280, 28.4, "#f43f5e", "#14080b", [26, 35, 32, 48, 53, 61, 69, 82]), editableFields: fields,
  },
  {
    id: "subscription-analytics", name: "Subscription Analytics", appName: "Sustain HQ", category: "Business analytics",
    description: "Model MRR, active subscribers, churn and revenue forecasts.", devices: ["desktop"], version: 1,
    supportedThemes: ["dark", "light"], navigation: ["Overview", "Subscriptions", "Retention", "Forecast"], primaryLabel: "Monthly recurring revenue",
    metrics: [{ label: "Annual run rate", factor: 12, format: "currency" }, { label: "Subscribers", factor: .028, format: "number" }, { label: "Churn", factor: .000036, format: "percent" }],
    items: [{ name: "Professional", symbol: "PRO", value: 68400, change: 9.4, color: "#14b8a6" }, { name: "Starter", symbol: "START", value: 28900, change: 5.8, color: "#3b82f6" }, { name: "Enterprise", symbol: "ENT", value: 24100, change: 14.2, color: "#f59e0b" }],
    defaultConfig: config("Subscription health", 121400, 4682, 9.8, "#14b8a6", "#071311", [36, 41, 45, 49, 54, 58, 64, 71]), editableFields: fields,
  },
];

export const dashboardTemplates: DashboardTemplate[] = rawDashboardTemplates.map((template) => ({
  ...template,
  devices: ["mobile"],
  navigation: ["stock-portfolio", "business-revenue", "ecommerce"].includes(template.id) ? template.navigation : ["Dashboard", "Activity", "Profile", "Settings"],
}));

export const dashboardTemplateMap = new Map(dashboardTemplates.map((template) => [template.id, template]));

export function getDashboardTemplate(id: string) {
  return dashboardTemplateMap.get(id);
}

export const dashboardCategories = Array.from(new Set(dashboardTemplates.map((template) => template.category)));
