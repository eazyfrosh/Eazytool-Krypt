import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const registryPath = new URL("../src/templates/dashboard-studio/registry.ts", import.meta.url);
const rendererPath = new URL("../src/components/dashboard-studio/dashboard-renderer.tsx", import.meta.url);
const storagePath = new URL("../src/services/dashboard-studio/storage.ts", import.meta.url);
const globalsPath = new URL("../src/app/globals.css", import.meta.url);

test("registry contains ten unique dashboard templates", async () => {
  const source = await readFile(registryPath, "utf8");
  const ids = [...source.matchAll(/\bid: "([a-z-]+)", name:/g)].map((match) => match[1]);
  assert.equal(ids.length, 10);
  assert.equal(new Set(ids).size, 10);
});

test("rendered dashboards carry a persistent simulation label", async () => {
  const source = await readFile(rendererPath, "utf8");
  assert.match(source, /SIMULATION ONLY/);
  assert.match(source, /NO REAL FUNDS/);
});

test("versioned local persistence validates drafts and saved configurations", async () => {
  const source = await readFile(storagePath, "utf8");
  assert.match(source, /dashboardConfigSchema\.safeParse/);
  assert.match(source, /savedConfigurationsSchema\.safeParse/);
  assert.match(source, /version: 1/);
});

test("collection exposes search and category filtering for mobile templates", async () => {
  const source = await readFile(new URL("../src/components/dashboard-studio/collection-client.tsx", import.meta.url), "utf8");
  assert.match(source, /haystack\.includes/);
  assert.match(source, /template\.category === category/);
  const registry = await readFile(registryPath, "utf8");
  assert.match(registry, /devices: \["mobile"\]/);
});

test("editor includes undo, redo, reset and debounced persistence", async () => {
  const source = await readFile(new URL("../src/components/dashboard-studio/preview-studio.tsx", import.meta.url), "utf8");
  assert.match(source, /window\.setTimeout/);
  assert.match(source, /onClick=\{undo\}/);
  assert.match(source, /onClick=\{redo\}/);
  assert.match(source, /reset\(template\.defaultConfig\)/);
  assert.match(source, /aspect-\[390\/806\]/);
  assert.match(source, /<div className="h-full min-h-0">/);
});

test("mobile previews start full screen and expose the toolbar on exit", async () => {
  const preview = await readFile(new URL("./preview-studio.tsx", rendererPath), "utf8");
  assert.match(preview, /const \[expanded, setExpanded\] = useState\(true\)/);
  assert.match(preview, /expanded \? "max-lg:hidden" : ""/);
  assert.match(preview, /setExpanded\(false\)\} aria-label="Exit full screen"/);
  assert.match(preview, /h-dvh flex-col/);
  assert.match(preview, /h-full w-full lg:aspect-\[390\/806\] lg:h-auto lg:max-w-\[390px\]/);
  assert.match(preview, /aria-label="Full screen"/);
  assert.match(preview, /event.key === "Escape"/);
});

test("mobile apps include full navigation and tap-to-edit controls", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  const preview = await readFile(new URL("../src/components/dashboard-studio/preview-studio.tsx", import.meta.url), "utf8");
  for (const screen of ["Dashboard", "Activity", "Profile", "Settings"]) assert.match(renderer, new RegExp(screen));
  assert.match(renderer, /Tap any outlined item to edit it/);
  assert.match(preview, /onEditField=\{chooseField\}/);
});

test("app actions navigate to contextual full screens", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  assert.match(renderer, /function ActionScreen/);
  assert.match(renderer, /isAddCash/);
  assert.match(renderer, /isCashOut/);
  assert.match(renderer, /function actionMeta/);
  assert.match(renderer, /SIMULATED TRANSACTION · NO REAL FUNDS/);
});

test("digital banking uses a reference-inspired balance and activity experience", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  assert.match(renderer, /function BankingHome/);
  assert.match(renderer, /Juniper balance/);
  assert.match(renderer, /function BankingWallet/);
  assert.match(renderer, /function BankingActivity/);
  assert.match(renderer, /function BankingMore/);
  assert.match(renderer, /Recent activity/);
  assert.match(renderer, /Scan & pay/);
  for (const tab of ["Home", "Wallet", "Scan", "Activity", "More"]) assert.match(renderer, new RegExp(`label: "${tab}"`));
});

test("crypto wallet includes balance, keypad payment and activity screens", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  assert.match(renderer, /function CryptoWalletHome/);
  assert.match(renderer, /function CryptoPayScreen/);
  assert.match(renderer, /function CryptoActivityScreen/);
  assert.match(renderer, /Cash balance/);
  assert.match(renderer, /Unlimited data for \$40\/month/);
  assert.match(renderer, /walletNavigation/);
});

test("digital payments includes social feed, cards, crypto and profile screens", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  assert.match(renderer, /function PaymentsHome/);
  assert.match(renderer, /function PaymentsCards/);
  assert.match(renderer, /function PaymentsCrypto/);
  assert.match(renderer, /<PaymentsProfile /);
  assert.match(renderer, /paymentsNavigation/);
  assert.match(renderer, /id: "PayRequest", label: "Pay\/Request"/);
});

test("payment profiles have editable initials, distinct controls and a working section selector", async () => {
  const profile = await readFile(new URL("./payments-profile.tsx", rendererPath), "utf8");
  const styles = await readFile(new URL("./payments-profile.module.css", rendererPath), "utf8");
  assert.match(profile, /Personal <ChevronDown/);
  assert.match(profile, /aria-label="Profile QR code"/);
  assert.match(profile, /paymentInitials\(config\.profileName,/);
  assert.match(profile, /onEditField\?\.\("profileName"\)/);
  assert.match(profile, /aria-pressed=\{section === option\}/);
  assert.match(profile, /setSection\(option\)/);
  assert.match(profile, /aria-label="Transactions"/);
  assert.match(styles, /container-type: inline-size/);
  assert.doesNotMatch(styles + await readFile(globalsPath, "utf8"), /content:\s*"(?:MI|Personal)"/);
});

test("stock portfolio opens a dedicated mobile simulation with four interactive views", async () => {
  const portfolio = await readFile(new URL("./stock-portfolio.tsx", rendererPath), "utf8");
  const registry = await readFile(registryPath, "utf8");
  const renderer = await readFile(rendererPath, "utf8");
  assert.match(renderer, /<StockPortfolio /);
  assert.match(renderer, /<StockThumbnail /);
  assert.match(registry, /navigation: \["Home", "Trade", "Predict", "Explore"\]/);
  assert.match(portfolio, /SIMULATION ONLY · NO REAL FUNDS/);
  assert.match(portfolio, /Search tokens/);
  assert.match(portfolio, /Reverse swap/);
  assert.match(portfolio, /Review Order/);
  assert.match(portfolio, /Save demo pick/);
  assert.match(portfolio, /"Trending", "Gainers", "Losers", "New"/);
});

test("crypto exchange includes five mobile financial screens", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  for (const screen of ["ExchangeHome", "ExchangeTransfer", "ExchangePlan", "ExchangeBenefits", "ExchangeMenu"]) assert.match(renderer, new RegExp(`function ${screen}`));
  assert.match(renderer, /exchangeNavigation/);
  assert.match(renderer, /Pay & transfer/);
  assert.match(renderer, /Benefits & rewards/);
  const registry = await readFile(registryPath, "utf8");
  assert.match(registry, /id: "crypto-exchange"[\s\S]*?devices: \["mobile"\]/);
});

test("all mobile navbars share responsive icon and label rules", async () => {
  const styles = await readFile(globalsPath, "utf8");
  assert.match(styles, /nav\[aria-label\$="navigation"\]/);
  assert.match(styles, /font-size: 7px !important/);
  assert.match(styles, /text-overflow: ellipsis/);
  assert.match(styles, /height: 74px/);
  assert.match(styles, /nav\[aria-label="Payments navigation"\]/);
  assert.match(styles, /\.payments-primary .payments-icon/);
  assert.match(styles, /font-size: clamp\([^)]*cqw/);
  const renderer = await readFile(rendererPath, "utf8");
  assert.match(renderer, /label: "Transfer"/);
  assert.match(renderer, /label: "Pay\/Request"/);
});
