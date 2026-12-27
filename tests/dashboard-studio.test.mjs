import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { editToken, portfolioItems, tokenValues } from "../src/templates/dashboard-studio/portfolio.ts";
import { dashboardConfigSchema } from "../src/schemas/dashboard-studio.ts";

const registryPath = new URL("../src/templates/dashboard-studio/registry.ts", import.meta.url);
const rendererPath = new URL("../src/components/dashboard-studio/dashboard-renderer.tsx", import.meta.url);
const storagePath = new URL("../src/services/dashboard-studio/storage.ts", import.meta.url);
const globalsPath = new URL("../src/app/globals.css", import.meta.url);

test("business revenue has its own holdings, prices and portfolio totals", async () => {
  const { getDashboardTemplate } = await import("../src/templates/dashboard-studio/registry.ts");
  const template = getDashboardTemplate("business-revenue");
  assert.deepEqual(template.navigation, ["Home", "Prices", "Buy / sell", "My assets", "More"]);
  const config = dashboardConfigSchema.parse(template.defaultConfig);
  const assets = portfolioItems(template.items, config);
  assert.equal(assets.filter(asset => asset.held).length, 5);
  assert.equal(assets.find(asset => asset.symbol === "USDT").units, 0);
  const total = assets.reduce((sum, asset) => sum + asset.units * asset.value, 0);
  // The sample headline is editable independently of the five holdings.
  assert.equal(total.toFixed(2), "15960.92");
  assert.equal(config.primaryValue, 15960.69);
  const btc = template.items[0];
  const tokens = { BTC: editToken(tokenValues(btc, config), "units", 2) };
  assert.equal(portfolioItems(template.items, { ...config, tokens })[0].units, 2);
});

test("ecommerce wallet starts with matching monthly totals and preserves edited credit and rewards", async () => {
  const { getDashboardTemplate } = await import("../src/templates/dashboard-studio/registry.ts");
  const template = getDashboardTemplate("ecommerce");
  const config = dashboardConfigSchema.parse(template.defaultConfig);
  assert.deepEqual(template.navigation, ["Wallet", "Card Balance", "Spending", "Daily Cash", "Transactions"]);
  assert.equal(template.items.reduce((sum, item) => sum + item.value, 0), config.secondaryValue);
  assert.equal(config.chartData.reduce((sum, item) => sum + item.value, 0), config.secondaryValue);
  assert.equal(config.creditLimit - config.primaryValue, 4759.45);
  const edited = dashboardConfigSchema.parse({ ...config, creditLimit: 8000, dailyCash: 40.03 });
  assert.equal(edited.creditLimit, 8000);
  assert.equal(edited.dailyCash, 40.03);
  assert.equal(dashboardConfigSchema.safeParse({ ...config, dailyCash: -1 }).success, false);
});

test("registry contains seven unique dashboard templates", async () => {
  const source = await readFile(registryPath, "utf8");
  const ids = [...source.matchAll(/\bid: "([a-z-]+)", name:/g)].map((match) => match[1]);
  assert.equal(ids.length, 7);
  assert.equal(new Set(ids).size, 7);
  assert.deepEqual((await import("../src/templates/dashboard-studio/registry.ts")).dashboardTemplates.map(t=>t.name),["SprigPay","Tidemint","Vico Circle","Asterfold","Orbitveil","Prismbay","Embercard"]);
});

test("the studio identifies simulated data outside the hideable controls", async () => {
  const source=await readFile(new URL("./preview-studio.tsx",rendererPath),"utf8");
  assert.match(source,/Simulation · Fictional data/);
  assert.ok(source.indexOf("Simulation · Fictional data") > source.indexOf("</header>"));
});

test("versioned local persistence validates drafts and saved configurations", async () => {
  const source = await readFile(storagePath, "utf8");
  assert.match(source, /dashboardConfigSchema\.safeParse/);
  assert.match(source, /savedConfigurationsSchema\.safeParse/);
  assert.match(source, /version: 1/);
});

test("collection exposes search filtering for mobile templates", async () => {
  const source = await readFile(new URL("../src/components/dashboard-studio/collection-client.tsx", import.meta.url), "utf8");
  assert.match(source, /haystack\.includes/);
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

test("Play is the default, with a keyboard and touch exit from Present",async()=>{
  const preview=await readFile(new URL("./preview-studio.tsx",rendererPath),"utf8");
  assert.match(preview,/useState<Mode>\("Play"\)/);
  assert.match(preview,/aria-label="Exit presentation"/);
  assert.match(preview,/event.key === "Escape"/);
});

test("all seven simulators produce validated independent scenario frames",async()=>{
  const {dashboardTemplates}=await import("../src/templates/dashboard-studio/registry.ts");
  const {simulate,scenariosFor}=await import("../src/templates/dashboard-studio/scenarios.ts");
  const seen=new Set();
  for(const template of dashboardTemplates) {
    const base=structuredClone(template.defaultConfig);
    if(["stock-portfolio","business-revenue"].includes(template.id))
      base.tokens=Object.fromEntries(template.items.map(item=>[item.symbol,tokenValues(item,base)]));
    const before=structuredClone(base);
    for(const kind of scenariosFor(template.id)) {
      seen.add(kind);
      const frames=Array.from({length:13},(_,i)=>simulate(template.id,base,kind,i,1000));
      frames.forEach(frame=>dashboardConfigSchema.parse(frame.config));
      assert.deepEqual(frames[12],simulate(template.id,base,kind,12,1000));
      assert.notEqual(frames[0].value,frames[12].value);
      if(kind==="recovery") assert.ok(frames[4].value<frames[0].value && frames[12].value>frames[0].value);
      if(kind==="savings") assert.equal(Math.round(frames[12].value*100)-Math.round(frames[0].value*100),100000);
      if(kind==="decline") assert.ok(frames[12].value<frames[0].value);
    }
    assert.deepEqual(base,before);
  }
  assert.equal(seen.size,7);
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
});

test("digital banking uses a reference-inspired balance and activity experience", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  assert.match(renderer, /function BankingHome/);
  assert.match(renderer, /Tidemint balance/);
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
  const pay = await readFile(new URL("./sprig-pay.tsx", rendererPath), "utf8");
  assert.match(renderer, /<CryptoPayScreen/);
  assert.match(pay, /function CryptoPayScreen/);
  assert.match(pay, /SprigPay simulation · No money moved/);
  assert.match(pay, /const saved=onEntry/);
  assert.match(renderer, /function CryptoActivityScreen/);
  assert.match(renderer, /Cash balance/);
  assert.match(renderer, /Unlimited data for \$40\/month/);
  assert.match(renderer, /walletNavigation/);
});

test("digital payments includes social feed, cards, crypto and profile screens", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  const vico=await readFile(new URL("./vico-circle.tsx", rendererPath),"utf8");
  assert.match(vico, /function PaymentsHome/);
  assert.match(vico, /function PaymentsCards/);
  assert.match(vico, /function PaymentsCrypto/);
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
  assert.match(portfolio, /Search tokens/);
  assert.match(portfolio, /Reverse swap/);
  assert.match(portfolio, /Review Order/);
  assert.match(portfolio, /Save demo pick/);
  assert.match(portfolio, /"Trending", "Gainers", "Losers", "New"/);
});

test("token edits link quantity, price and balance without changing other assets", () => {
  const eth = { symbol: "ETH", value: 1894, change: 2.1 };
  const sol = { symbol: "SOL", value: 77.42, change: 4.8 };
  const original = tokenValues(eth, {});
  const priced = editToken(original, "price", 2000.25);
  const valued = editToken(priced, "balance", 4000.50);
  assert.equal(valued.units, 2);
  const changed = editToken(valued, "change", -8.75);
  const config = { tokens: { ETH: editToken(changed, "delta", -10.50) } };
  const [one, two] = portfolioItems([eth, sol], config);
  assert.equal(one.value * one.units, 4000.50);
  assert.equal(one.change, -8.75);
  assert.equal(one.delta, -10.50);
  assert.equal(two.units, .02504);
  assert.equal(two.value, 77.42);
  assert.equal(original.units, .00158);
  assert.equal(eth.value, 1894);
});

test("draft validation retains token precision, supports old drafts and rejects invalid prices", () => {
  const schema = dashboardConfigSchema.pick({ tokens: true });
  const token = { units: .00000001, price: .00001934, change: -2.25, delta: -.001 };
  const config = { tokens: { SOL: token } };
  assert.deepEqual(schema.parse(JSON.parse(JSON.stringify(config))), config);
  assert.deepEqual(schema.parse({}), {});
  for (const patch of [{ price: 0 }, { units: -1 }, { price: Infinity }, { change: NaN }]) {
    assert.equal(schema.safeParse({ tokens: { SOL: { ...token, ...patch } } }).success, false);
  }
  const hat = { symbol: "HAT", value: .0009, change: -6.2 };
  assert.equal(portfolioItems([hat], {})[0].held, false);
  assert.equal(portfolioItems([hat], { tokens: { HAT: token } })[0].held, true);
});

test("crypto exchange includes five mobile financial screens", async () => {
  const renderer = await readFile(rendererPath, "utf8");
  for (const screen of ["ExchangeTransfer", "ExchangePlan", "ExchangeBenefits", "ExchangeMenu"]) assert.match(renderer, new RegExp(`function ${screen}`));
  const accounts=await readFile(new URL("./asterfold.tsx",rendererPath),"utf8");
  assert.match(accounts,/function ExchangeHome/);
  assert.match(accounts,/exchangeNavigation/);
  assert.match(accounts,/Recibos digitales/);
  assert.match(accounts,/<Confirmation payment=/);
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
  assert.match(await readFile(new URL("./asterfold.tsx",rendererPath),"utf8"), /Paga y transfiere/);
  assert.match(renderer, /label: "Pay\/Request"/);
});

test("SprigPay accepts custom tags and recognizes existing contacts", async () => {
  const {findRecipients}=await import("../src/components/dashboard-studio/sprig-contacts.ts");
  for (const tag of ["New_123", " $New_123 "]) {
    assert.equal(findRecipients(tag).exact.tag, "$New_123");
  }
  assert.equal(findRecipients("$markjoan").exact.name, "Mark Malone");
  assert.equal(findRecipients("Mark").suggestions[0].name, "Mark Malone");
  for (const tag of ["", "$", "$$demo", "two words", "a".repeat(33)]) {
    assert.equal(findRecipients(tag).exact, null);
  }
});

test("SprigPay profile data survives draft validation", async () => {
  const {getDashboardTemplate}=await import("../src/templates/dashboard-studio/registry.ts");
  const base=getDashboardTemplate("crypto-wallet").defaultConfig;
  const profile={...base,profileName:"Sam Example",sprigTag:"$Example_5",sprigPhoto:"data:image/jpeg;base64,/9j/2Q=="};
  assert.deepEqual(dashboardConfigSchema.parse(profile),profile);
  assert.equal(dashboardConfigSchema.safeParse({...profile,sprigPhoto:"https://example.com"}).success,false);
  assert.equal(dashboardConfigSchema.safeParse({...profile,sprigTag:"$"}).success,false);
});

test("SprigPay persists activity without replaying previous transactions", async () => {
  const {getDashboardTemplate}=await import("../src/templates/dashboard-studio/registry.ts");
  const {recordSprigEntry}=await import("../src/components/dashboard-studio/sprig-history.ts");
  let config=dashboardConfigSchema.parse(getDashboardTemplate("crypto-wallet").defaultConfig);
  const initial=config.primaryValue;
  for (const [status,value] of [["Completed",-10.15],["Pending",-30],["Failed",25],["Completed",0.1]]) {
    const entry={name:"Test payment",value,status,timestamp:1700000000000,currency:"USD",note:"Lunch"};
    const next={...config,...recordSprigEntry(config,entry)};
    config=dashboardConfigSchema.parse(JSON.parse(JSON.stringify(next)));
  }
  assert.equal(config.primaryValue,(Math.round(initial*100)-1005)/100);
  assert.deepEqual(config.sprigHistory.map(e=>e.status),["Completed","Failed","Pending","Completed"]);
  assert.equal(config.sprigHistory[0].note,"Lunch");
  const invalid=recordSprigEntry(config,{...config.sprigHistory[0],value:-initial});
  assert.equal(dashboardConfigSchema.safeParse({...config,...invalid}).success,false);
});

test("Prismbay saves purchases, receipts and sales without replaying orders", async () => {
  const { getDashboardTemplate } = await import("../src/templates/dashboard-studio/registry.ts");
  const { orderPatch } = await import("../src/components/dashboard-studio/prism-order.ts");
  const template=getDashboardTemplate("business-revenue");
  let config=dashboardConfigSchema.parse(template.defaultConfig);
  const coin=()=>portfolioItems(template.items,config).find(a=>a.symbol==="BNB");
  const order=(mode,amount)=>orderPatch(config,coin(),mode,amount,"Practice wallet","Test");
  assert.equal(coin().held,false);
  assert.equal(order("Sell",1),null);
  assert.equal(order("Buy",0),null);
  for(const [mode,amount,expected] of [["Buy",100,100],["Receive",20.42,120.42],["Sell",20.42,100],["Sell",100,0]]) {
    const next={...config,...order(mode,amount)};
    config=dashboardConfigSchema.parse(JSON.parse(JSON.stringify(next)));
    assert.equal(config.primaryValue,Math.round((template.defaultConfig.primaryValue+expected)*100)/100);
    assert.equal(Math.round(coin().units*coin().value*100),Math.round(expected*100));
  }
  assert.equal(coin().held,false);
  assert.deepEqual(config.prismTransfers.map(t=>t.mode),["Sell","Sell","Receive","Buy"]);
});
