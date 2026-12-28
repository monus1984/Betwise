import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import { sessionAudit } from "../src/lib/tipster-virtuel/compte";
const BASE = "http://localhost:3000", AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
async function main() {
  const s = await sessionAudit(); const name = `sb-${new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname.split(".")[0]}-auth-token`;
  const v = "base64-" + Buffer.from(JSON.stringify(s)).toString("base64url"); const b0 = { domain: new URL(BASE).hostname, path: "/", httpOnly: false, secure: false, sameSite: "Lax" as const };
  const ck = v.length <= 3180 ? [{ ...b0, name, value: v }] : v.match(/.{1,3180}/g)!.map((x, i) => ({ ...b0, name: `${name}.${i}`, value: x }));
  mkdirSync("captures", { recursive: true }); const b = await chromium.launch();
  for (const [nom, ch, w, sombre] of [["tous", "/sports", 360, 0], ["opp", "/sports?v=opportunites", 360, 0], ["res", "/sports?v=resultats", 360, 0], ["sombre", "/sports", 360, 1], ["petit", "/sports?v=opportunites", 320, 0], ["hockey", "/sports?s=hockey", 360, 0]] as [string, string, number, number][]) {
    const c = await b.newContext({ viewport: { width: w, height: 780 }, deviceScaleFactor: 1.5, colorScheme: sombre ? "dark" : "light", locale: "fr-FR", timezoneId: "Africa/Abidjan" }); await c.addCookies(ck);
    const p = await c.newPage(); const err: string[] = []; p.on("console", (m) => { if (m.type() === "error") err.push(m.text().slice(0, 120)); }); p.on("pageerror", (e) => err.push(e.message.slice(0, 120)));
    const t = Date.now(); const r = await p.goto(BASE + ch, { waitUntil: "load" }); const ms = Date.now() - t; await p.waitForTimeout(1200);
    const deb = await p.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"); await p.evaluate(readFileSync(AXE, "utf8"));
    const ax = await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>v.id+' x'+v.nodes.length))");
    const cartes = await p.evaluate("document.querySelectorAll('main [role=img][aria-label*=gagne], [role=img][aria-label*=gagne]').length");
    console.log(`@@ ${nom} http=${r?.status()} url=${new URL(p.url()).pathname} ${ms}ms cartes=${cartes} debord=${deb} axe=${JSON.stringify(ax)} erreurs=${JSON.stringify(err)}`);
    await p.screenshot({ path: `captures/${nom}.jpg`, type: "jpeg", quality: 80 }); await c.close();
  }
  await b.close();
}
main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
