import { chromium } from "playwright-core";
const URL = process.argv[2];
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("pageerror", (e) => console.log("pageerror:", String(e).slice(0, 200)));
await page.goto(URL, { waitUntil: "load", timeout: 20000 });
await page.waitForTimeout(1500);
const has = await page.evaluate(() => ({ input: !!document.querySelector("#signin-email"), root: document.getElementById("root")?.children.length ?? 0 }));
console.log("mounted:", JSON.stringify(has));
const cdp = await page.context().newCDPSession(page);
await cdp.send("Profiler.enable");
await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
await cdp.send("Profiler.start");
await page.evaluate(() => document.querySelector("#signin-email")?.focus());
await page.keyboard.press("a").catch(() => {});
await new Promise((r) => setTimeout(r, 2500));
const { profile } = await cdp.send("Profiler.stop").catch((e) => ({ profile: null }));
if (profile) {
  const self = new Map();
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const dt = profile.timeDeltas ?? [];
  profile.samples?.forEach((id, i) => {
    const node = byId.get(id);
    const name = node?.callFrame?.functionName || "(anonymous)";
    const url = (node?.callFrame?.url || "").split("/").pop();
    const key = name + " @ " + url + ":" + (node?.callFrame?.lineNumber ?? 0);
    self.set(key, (self.get(key) ?? 0) + (dt[i] ?? 0));
  });
  const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + "  " + Math.round(v / 1000) + "ms");
  console.log("top self time:\n" + top.join("\n"));
}
await browser.close();
