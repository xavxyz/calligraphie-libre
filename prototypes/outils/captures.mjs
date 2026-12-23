/**
 * Photographie les prototypes : 390, 1440 et 2880 px, trois langues, avec et sans animation.
 * node prototypes/outils/captures.mjs <chemin de playwright-core> <chromium> [dossier]
 */
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const [playwright, executablePath, out = "prototypes/captures"] = process.argv.slice(2);
const { chromium } = createRequire(playwright)(playwright);
mkdirSync(out, { recursive: true });

const TYPES = {
  ".html": "text/html",
  ".svg": "image/svg+xml",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
};
const server = createServer((request, response) => {
  let file = join("prototypes/dist", new URL(request.url, "http://x").pathname);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "text/plain" });
  createReadStream(file).pipe(response);
}).listen(0);
const origin = `http://localhost:${server.address().port}`;

const HEIGHTS = { 390: 844, 1440: 900, 2880: 1620 };
const jobs = [];
for (const page of ["a", "b/long", "c"])
  for (const width of [390, 1440, 2880])
    for (const language of ["zh", "fr", "both"])
      for (const motion of ["reduce", "no-preference"])
        jobs.push({ page, width, language, motion });

const browser = await chromium.launch({ executablePath });
const measures = [];
async function shoot({ page, width, language, motion }) {
  const context = await browser.newContext({
    viewport: { width, height: HEIGHTS[width] },
    reducedMotion: motion,
  });
  await context.addInitScript((value) => localStorage.setItem("language", value), language);
  const tab = await context.newPage();
  await tab.goto(`${origin}/${page}/`, { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);
  const name = `${page.replace("/", "-")}-${width}-${language}`;
  const box = await tab.evaluate(() => {
    const { top, height } = document.querySelector("#p7").getBoundingClientRect();
    return {
      top: top + scrollY,
      height,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  if (motion === "reduce") {
    await tab.addStyleTag({ content: "#language-switch { visibility: hidden }" });
    await tab.screenshot({
      path: `${out}/${name}-fixe.png`,
      fullPage: true,
      clip: { x: 0, y: Math.max(box.top - 40, 0), width, height: box.height + 80 },
    });
    /* Le voisinage : la fin du 7, le 8, puis les planches du 9. */
    if (language === "both")
      await tab.screenshot({ path: `${out}/${name}-page.png`, fullPage: true });
    measures.push({
      page,
      width,
      language,
      screens: +(box.height / HEIGHTS[width]).toFixed(1),
      overflow: box.overflow,
    });
  } else {
    /* Trois arrêts du défilement, et la preuve que rien ne bouge à l'arrêt. */
    for (const [step, part] of [0.15, 0.5, 0.85].entries()) {
      await tab.evaluate(
        (y) => scrollTo({ top: y, behavior: "instant" }),
        box.top + box.height * part - HEIGHTS[width] / 2,
      );
      await tab.waitForTimeout(150);
      const first = await tab.screenshot({ path: `${out}/${name}-anime-${step + 1}.png` });
      if (step === 1) {
        await tab.waitForTimeout(400);
        const still = first.equals(await tab.screenshot());
        measures.push({ page, width, language, still });
      }
    }
  }
  await context.close();
}
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let job; (job = jobs.shift());) await shoot(job);
  }),
);
const sheet = await browser.newPage({ viewport: { width: 1700, height: 900 } });
await sheet.goto(`${origin}/planche/`, { waitUntil: "networkidle" });
await sheet.screenshot({ path: `${out}/planche.png`, fullPage: true });
await sheet.setViewportSize({ width: 800, height: 900 });
await sheet.goto(`${origin}/question/`, { waitUntil: "networkidle" });
await sheet.screenshot({ path: `${out}/question.png`, fullPage: true });
await browser.close();
server.close();
measures.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
writeFileSync(`${out}/mesures.json`, JSON.stringify(measures, null, 1));
console.table(measures.filter(({ screens }) => screens));
console.log(
  "immobile à l'arrêt :",
  measures.filter(({ still }) => still).length,
  "sur",
  measures.filter(({ still }) => still !== undefined).length,
);
