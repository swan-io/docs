// Bakes the navbar logo into bitmaps, one per theme and screen density.
//
// Why: with GPU rasterization on, Chrome draws vector paths with 4-sample
// anti-aliasing, so on a standard-density screen the SVG logo's edges have
// only three grey levels and look jagged. Text and bitmaps are not affected.
// These bitmaps are drawn here by Chrome's software rasterizer (smooth edges)
// and shown in place of the SVG by a rule in src/css/custom.css.
//
// Run it again whenever static/img/logo-swan.svg or logo-swan-dark.svg
// changes:  node scripts/bake-logo.mjs
//
// Needs Google Chrome and Node 22 or later. Set CHROME to use another binary.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "static/img/logo");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// The box the navbar gives the logo, in CSS pixels. 152 is the `width` of
// navbar.logo in docusaurus.config.js. 24 (not the drawing's own 20.4) keeps
// every density below a whole number of device pixels.
// The drawing sits 1px under the middle of the box: the stylesheet lifts the
// box by 1px (`.navbar__logo img` in src/css/custom.css) so that it starts on
// a whole device pixel at 125% and 150% scaling. Keep the two in step.
const WIDTH = 152;
const HEIGHT = 24;
const DROP = 1;
const DENSITIES = [1, 1.25, 1.5, 2, 3];
const THEMES = { light: "logo-swan.svg", dark: "logo-swan-dark.svg" };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9300 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), "bake-logo-"));
const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });

let ws;
let id = 0;
const pending = new Map();
const send = (method, params = {}) => new Promise((res, rej) => {
  pending.set(++id, { res, rej });
  ws.send(JSON.stringify({ id, method, params }));
});

try {
  for (let i = 0; i < 50 && !ws; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
    } catch {}
    if (!ws) await sleep(200);
  }
  if (!ws) throw new Error(`Chrome did not start: ${CHROME}`);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    const p = d.id && pending.get(d.id);
    if (!p) return;
    pending.delete(d.id);
    d.error ? p.rej(new Error(d.error.message)) : p.res(d.result);
  };

  await send("Page.enable");
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  mkdirSync(out, { recursive: true });

  for (const [theme, file] of Object.entries(THEMES)) {
    const src = pathToFileURL(join(root, "static/img", file)).href;
    const html = `<!doctype html><body style="margin:0;background:transparent">
<div style="box-sizing:border-box;width:${WIDTH}px;height:${HEIGHT}px;padding-top:${DROP * 2}px;display:flex;align-items:center">
<img src="${src}" style="width:${WIDTH}px;height:auto;display:block"></div></body>`;
    const page = join(profile, `${theme}.html`);
    writeFileSync(page, html);
    for (const density of DENSITIES) {
      await send("Emulation.setDeviceMetricsOverride", { width: 400, height: 200, deviceScaleFactor: density, mobile: false });
      await send("Page.navigate", { url: pathToFileURL(page).href });
      await sleep(600);
      const shot = await send("Page.captureScreenshot", {
        format: "png",
        clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 },
      });
      const name = `logo-swan-${theme}-${density}x.png`;
      writeFileSync(join(out, name), Buffer.from(shot.data, "base64"));
      console.log("baked", name, `${WIDTH * density}x${HEIGHT * density}`);
    }
  }
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill();
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
