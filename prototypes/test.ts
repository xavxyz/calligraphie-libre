/** Après le build des prototypes : une forme classique, aucun doublon côté libre, la phrase dite une fois. */
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import { manifesto } from "../src/manifesto.ts";
import { sameSource, writings } from "../src/writings.ts";

const DIST = "prototypes/dist";
const PAGES = ["a", "b/long", "b/teng", "b/yue", "b/hu", "c"];
const problems: string[] = [];
const byId = new Map(writings.map((writing) => [writing.id, writing]));
const seventh = manifesto.paragraphs[6]!;

for (const name of PAGES) {
  const page = load(readFileSync(`${DIST}/${name}/index.html`, "utf8"));
  const fail = (problem: string) => problems.push(`${name} : ${problem}`);
  const item = page("#p7");

  for (const language of ["zh", "fr"] as const) {
    const heard = item
      .find(`[data-text="${language}"]`)
      .toArray()
      .filter((element) => page(element).closest('[aria-hidden="true"]').length === 0)
      .map((element) => page(element).text().replace(/\s+/g, " ").trim())
      .join(language === "zh" ? "" : " ");
    if (heard !== seventh[language]) fail(`${language} lu « ${heard} »`);
  }

  const shown = item.find("[data-writing]").toArray();
  if (name === "a") {
    if (shown.length > 0) fail("des écritures dans la phrase seule");
    continue;
  }
  const models = item.find("[data-model]").length;
  if (models !== 1) fail(`${models} formes classiques au lieu d'une`);
  for (const element of [...shown, ...item.find("[data-model]").toArray()]) {
    if (page(element).closest('[aria-hidden="true"]').length === 0) fail("une image s'entend");
  }

  const set = shown.map((element) => byId.get(page(element).attr("data-writing")!)!);
  const sprite = page(shown[0]!).find("use").attr("href")!.split("#")[0]!;
  const drawn = load(readFileSync(`${DIST}${sprite}`, "utf8"), { xml: true });
  const paths = shown.map((element) => {
    const id = page(element).attr("data-writing")!;
    return drawn("symbol")
      .filter((_, symbol) => drawn(symbol).attr("id") === id)
      .find("path")
      .attr("d");
  });
  if (paths.some((path) => !path)) fail("une écriture manque dans son image");
  if (new Set(paths).size !== shown.length) fail("deux tracés identiques");
  if (set.some(({ regular }) => regular)) fail("une forme régulière du côté libre");
  set.forEach((a, index) =>
    set.slice(0, index).forEach((b) => {
      if (sameSource(a, b)) fail(`${a.id} et ${b.id} : la même écriture`);
    }),
  );
  const characters = new Set(set.map(({ character }) => character));
  if (name.startsWith("b/") && characters.size !== 1) fail("plusieurs caractères");
  if (item.find("[data-credit]").text().replace(/\s+/g, " ").trim() !== "Écritures : 戈") {
    fail("les écritures ne sont pas créditées à 戈");
  }
  console.log(
    `${name} : 1 forme classique, ${set.length} écritures libres, ${characters.size} caractère(s).`,
  );
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Prototypes vérifiés : aucun doublon, phrase entière et dite une seule fois.");
