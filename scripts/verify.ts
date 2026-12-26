/**
 * Vérifier la page dans un vrai Chrome. Le mode d'emploi : .claude/skills/verify-calligraphie-libre/SKILL.md
 * node --run verify -- launch | doctor | drive <parcours> | compare [base] | stop
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Page } from "playwright-core";
import { buildHere, compareRenders, git, openBrowser, serve, settle } from "./render.ts";

const HOME = resolve(".verify");
const DIST = join(HOME, "dist");
const INSTANCE = join(HOME, "instance.json");
interface Instance {
  pid: number;
  origin: string;
  sources: string;
}

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

/** L'état des sources : le commit, plus ce qui n'est pas encore commité. */
function sources() {
  const files = git("ls-files", "-co", "--exclude-standard", "src", "content", "public")
    .split("\n")
    .filter((file) => existsSync(file));
  const hash = createHash("sha256");
  for (const file of files) hash.update(file).update(readFileSync(file));
  return `${git("rev-parse", "--short", "HEAD")}-${hash.digest("hex").slice(0, 12)}`;
}

const instance = () =>
  existsSync(INSTANCE) ? (JSON.parse(readFileSync(INSTANCE, "utf8")) as Instance) : undefined;

/** Le serveur répond-il, et est-ce bien le nôtre ? */
async function answers({ pid, origin }: Instance) {
  try {
    return (await (await fetch(`${origin}/__verify`)).text()) === String(pid);
  } catch {
    return false;
  }
}

async function launch() {
  const running = instance();
  check(!running || !(await answers(running)), "Déjà lancé : `stop` d'abord.");
  mkdirSync(HOME, { recursive: true });
  rmSync(INSTANCE, { force: true });
  const built = sources();
  await buildHere(DIST);
  const log = openSync(join(HOME, "serveur.log"), "w");
  spawn(process.execPath, [import.meta.filename, "_serve", built], {
    detached: true,
    stdio: ["ignore", log, log],
  }).unref();
  for (let i = 0; i < 100; i++) {
    const started = instance();
    if (started && (await answers(started))) {
      return console.log(`Prêt : ${started.origin} (pid ${started.pid})`);
    }
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error("Le serveur ne répond pas : voir .verify/serveur.log");
}

async function doctor() {
  const running = instance();
  check(running, "Aucune instance : `launch` d'abord.");
  check(await answers(running), "L'instance ne répond plus : `stop`, puis `launch`.");
  check(
    running.sources === sources(),
    "Les sources ont changé depuis le build : `stop`, puis `launch`.",
  );
  const html = await (await fetch(running.origin)).text();
  check(html.includes("自由書法"), "La page servie n'est pas celle du site.");
  const browser = await openBrowser();
  console.log(`Sain : ${running.origin}, sources ${running.sources}, Chrome ${browser.version()}`);
  await browser.close();
  return running;
}

async function stop() {
  const running = instance();
  /* Un pid peut avoir été repris par un autre programme : on n'arrête que ce qui répond comme nous. */
  if (running && (await answers(running))) process.kill(running.pid);
  for (const path of [INSTANCE, DIST, join(HOME, "serveur.log")]) {
    rmSync(path, { recursive: true, force: true });
  }
  console.log("Arrêté. Les preuves restent dans .verify.");
}

type Step = (name: string, observed: unknown) => Promise<void>;
const text = (page: Page, id: string, language: "zh" | "fr") =>
  page.locator(`${id} [data-text="${language}"]`).first();
const top = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => element.getBoundingClientRect().top);

/** Tourne la molette, comme un lecteur, jusqu'à ce que la condition soit remplie dans la page. */
async function wheelUntil(page: Page, condition: () => boolean, message: string) {
  for (let i = 0; i < 400; i++) {
    if (await page.evaluate(condition)) return settle(page);
    await page.mouse.wheel(0, 150);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(done)));
  }
  throw new Error(message);
}

const choose = (page: Page, name: string) =>
  page
    .locator("#language-switch label")
    .filter({ has: page.getByRole("radio", { name, exact: true }) })
    .click();

const JOURNEYS: Record<string, (page: Page, origin: string, step: Step) => Promise<void>> = {
  async ouverture(page, origin, step) {
    await page.goto(origin);
    await settle(page);
    const scale = () =>
      page.locator("main").evaluate((main) => Number(getComputedStyle(main).scale));
    const far = await scale();
    check(far < 0.5, `La page ne s'ouvre pas vue de loin : échelle ${far}.`);
    check(
      await page.getByRole("img", { name: "自由書法" }).isVisible(),
      "Le titre calligraphié ne se voit pas.",
    );
    await step("vue-de-loin", { échelle: far });
    await wheelUntil(
      page,
      () => !document.documentElement.hasAttribute("data-travelling"),
      "La molette ne mène pas au bout de l'ouverture.",
    );
    const near = await page
      .locator("main")
      .evaluate((main) => main.getBoundingClientRect().width / (main as HTMLElement).offsetWidth);
    check(Math.abs(near - 1) < 0.001, `L'ouverture n'arrive pas à 100 % : ${near}.`);
    await step("arrivée", { échelle: near });
  },

  async langue(page, origin, step) {
    await page.goto(`${origin}/#p3`);
    await settle(page);
    check(await text(page, "#p3", "zh").isVisible(), "Le chinois manque au départ.");
    check(await text(page, "#p3", "fr").isVisible(), "Le français manque au départ.");
    await step("deux-langues", { top: await top(page, "#p3") });

    const before = await top(page, "#p3");
    await choose(page, "Français");
    await text(page, "#p3", "zh").waitFor({ state: "hidden" });
    await settle(page);
    const after = await top(page, "#p3");
    check(await text(page, "#p3", "fr").isVisible(), "Le français a disparu.");
    check(Math.abs(after - before) < 2, `Le passage lu a bougé de ${after - before} px.`);
    await step("français", { avant: before, après: after });

    await page.reload();
    await settle(page);
    check(
      await page.getByRole("radio", { name: "Français", exact: true }).isChecked(),
      "Le choix ne survit pas au rechargement.",
    );
    check(!(await text(page, "#p3", "zh").isVisible()), "Le chinois revient au rechargement.");
    await step("après-rechargement", { langue: "fr" });

    await page.getByRole("radio", { name: "Français", exact: true }).focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await text(page, "#p3", "fr").waitFor({ state: "hidden" });
    await settle(page);
    check(await text(page, "#p3", "zh").isVisible(), "Le clavier ne mène pas au chinois.");
    await step("chinois-au-clavier", { langue: "zh" });
  },

  async manifeste(page, origin, step) {
    await page.goto(origin);
    await settle(page);
    const stops: [string, () => boolean][] = [
      ["paragraphe-1", () => document.querySelector("#p1")!.getBoundingClientRect().top < 300],
      [
        "une-image-et-mille",
        () => document.querySelector("#p7 .phrases")!.getBoundingClientRect().top < 100,
      ],
      ["aiguille", () => document.querySelector(".needle")!.getBoundingClientRect().top < 200],
      ["puits", () => document.querySelector(".well")!.getBoundingClientRect().top < 100],
      ["eau", () => document.querySelector(".water")!.getBoundingClientRect().top < 300],
      ["pied-de-page", () => scrollY + innerHeight >= document.documentElement.scrollHeight - 1],
    ];
    for (const [name, reached] of stops) {
      await wheelUntil(page, reached, `La molette n'atteint pas : ${name}.`);
      await step(name, { défilement: await page.evaluate(() => scrollY) });
    }
    const hidden = await page.locator(".waiting").count();
    check(hidden === 0, `${hidden} passages lus n'ont jamais paru.`);
    const shown = await page.locator("#manifeste > li").count();
    check(shown === 9, `${shown} paragraphes au lieu de 9.`);
  },

  async reprise(page, origin, step) {
    await page.goto(`${origin}/#p7`);
    await settle(page);
    const anchored = await top(page, "#p7");
    check(anchored >= -1 && anchored < 300, `L'ancre #p7 arrive à ${anchored} px du haut.`);
    await step("ancre", { top: anchored });

    await page.goto(`${origin}/?sans-ancre`);
    await settle(page);
    await wheelUntil(
      page,
      () => document.querySelector("#p5")!.getBoundingClientRect().top < 200,
      "La molette n'atteint pas le paragraphe 5.",
    );
    const before = await page.evaluate(() => scrollY);
    await step("avant-rechargement", { défilement: before });
    await page.reload();
    await settle(page);
    const after = await page.evaluate(() => scrollY);
    check(Math.abs(after - before) < 2, `Le rechargement passe de ${before} à ${after} px.`);
    await step("après-rechargement", { défilement: after });
  },

  async planche(page, origin, step) {
    await page.goto(`${origin}/planche/`);
    await settle(page);
    const figures = await page.locator("figure").count();
    const announced = parseInt(await page.locator("header p").innerText());
    check(
      figures > 0 && figures === announced,
      `${figures} écritures montrées, ${announced} dites.`,
    );
    const empty = await page
      .locator("figure .written")
      .evaluateAll(
        (all) => all.filter((element) => element.getBoundingClientRect().width === 0).length,
      );
    check(empty === 0, `${empty} écritures sans largeur.`);
    await step("planche", { écritures: figures });
    await page.getByRole("link", { name: "Calligraphie libre" }).click();
    await page.waitForURL(`${origin}/`);
    await settle(page);
    await step("retour-au-site", { adresse: page.url() });
  },
};

async function drive(name = "") {
  const journey = JOURNEYS[name];
  check(journey, `Parcours : ${Object.keys(JOURNEYS).join(", ")}`);
  const { origin, sources: built } = await doctor();
  const out = join(HOME, "preuves", name);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const steps: { width: number; name: string; observed: unknown }[] = [];
  let failure: string | undefined;
  const browser = await openBrowser();
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ] as const) {
      const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", ({ message }) => errors.push(message));
      page.on("response", (response) => {
        if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
      });
      await page.mouse.move(width / 2, height / 2);
      try {
        await journey(page, origin, async (step, observed) => {
          steps.push({ width, name: step, observed });
          const file = `${width}-${String(steps.length).padStart(2, "0")}-${step}.png`;
          await page.screenshot({ path: join(out, file) });
          console.log(`${width} px, ${step} : ${JSON.stringify(observed)}`);
        });
        check(errors.length === 0, `Erreurs dans la page : ${errors.join(" ; ")}`);
      } catch (error) {
        await page.screenshot({ path: join(out, `${width}-echec.png`) });
        throw error;
      }
      await context.close();
    }
  } catch (error) {
    failure = (error as Error).message;
  } finally {
    await browser.close();
  }
  const report = {
    parcours: name,
    sources: built,
    réussi: !failure,
    échec: failure,
    étapes: steps,
  };
  writeFileSync(join(out, "rapport.json"), JSON.stringify(report, null, 2));
  console.log(`Preuves : ${out}`);
  check(!failure, `Échec de ${name} : ${failure}`);
}

async function compare(base = "origin/main") {
  const commit = git("merge-base", base, "HEAD");
  const out = join(HOME, "compare");
  const { changed, views } = await compareRenders(commit, undefined, out);
  if (changed.length === 0) {
    return console.log(
      `Rien de visible ne change depuis ${commit.slice(0, 7)} : ${views ? `${views} vues identiques` : "le site bâti est le même"}.`,
    );
  }
  console.log(`${changed.length} vues sur ${views} changent depuis ${commit.slice(0, 7)} :`);
  for (const name of changed) console.log(`  ${name}`);
  console.log(`Images avant et après : ${out}`);
}

const [command = "", argument] = process.argv.slice(2);
const commands: Record<string, () => Promise<unknown>> = {
  launch,
  doctor,
  stop,
  drive: () => drive(argument),
  compare: () => compare(argument),
  async _serve() {
    const { origin } = await serve(DIST, String(process.pid));
    writeFileSync(INSTANCE, JSON.stringify({ pid: process.pid, origin, sources: argument }));
  },
};
try {
  check(
    commands[command],
    "Usage : node --run verify -- launch | doctor | drive <parcours> | compare [base] | stop",
  );
  await commands[command]();
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
