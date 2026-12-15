import { chromium } from "playwright-core";
const URL = process.argv[2];
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(URL, { waitUntil: "load", timeout: 20000 });
await page.waitForTimeout(1200);
const cdp = await page.context().newCDPSession(page);
await cdp.send("Profiler.enable");
await cdp.send("Profiler.setSamplingInterval", { interval: 500 });
await cdp.send("Profiler.start");
await page.evaluate(() => document.querySelector("#signin-email")?.focus());
await cdp.send("Input.dispatchKeyEvent", { type: "keyDown", text: "a", key: "a", code: "KeyA", windowsVirtualKeyCode: 65 }).catch(() => {});
await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65 }).catch(() => {});
await new Promise((r) => setTimeout(r, 2500));
const res = await cdp.send("Profiler.stop").catch((e) => ({ error: String(e).slice(0, 120) }));
if (res.profile) {
  const byId = new Map(res.profile.nodes.map((n) => [n.id, n]));
  const dt = res.profile.timeDeltas ?? [];
  const self = new Map();
  res.profile.samples?.forEach((id, i) => {
    const n = byId.get(id);
    const key = (n?.callFrame?.functionName || "(anon)") + " @" + (n?.callFrame?.url || "").split("/").pop() + ":" + (n?.callFrame?.lineNumber ?? 0) + ":" + (n?.callFrame?.columnNumber ?? 0);
    self.set(key, (self.get(key) ?? 0) + (dt[i] ?? 0));
  });
  console.log("TOP:\n" + [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => Math.round(v / 1000) + "ms  " + k).join("\n"));
} else console.log("no profile:", JSON.stringify(res));
await browser.close();
