/** Après le build : la page porte les 18 paragraphes au caractère près, et ses polices la dessinent. */
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import { SYSTEM_DRAWN } from "../src/characters.ts";
import { FONT_FILES, openFont, undrawnCharacters } from "../src/fonts.ts";
import { manifesto } from "../src/manifesto.ts";
import { FIVE_STYLES, SIXTH_STYLE } from "../src/passages.ts";
import { SITE_NAME } from "../src/site.ts";
import { PHRASE, free, sameSource, writings } from "../src/writings.ts";

const PAGE = "dist/index.html";
const page = load(readFileSync(PAGE, "utf8"));
const fonts = Object.values(FONT_FILES).map(openFont);
const problems: string[] = [];

/** Le texte d'un paragraphe, planches réunies, sans les tours du puits que l'on n'entend pas. */
function shownText(item: ReturnType<typeof page>, language: "zh" | "fr"): string {
  return item
    .find(`[data-text="${language}"]`)
    .toArray()
    .filter((element) => page(element).closest('[aria-hidden="true"]').length === 0)
    .map((element) => page(element).text().trim())
    .join(language === "zh" ? "" : " ");
}

const items = page("#manifeste > li").toArray();
const shown = {
  zh: items.map((item) => shownText(page(item), "zh")),
  fr: items.map((item) => shownText(page(item), "fr")),
};
for (const language of ["zh", "fr"] as const) {
  const texts = shown[language];
  if (texts.length !== manifesto.paragraphs.length) {
    problems.push(`${language} : ${texts.length} paragraphes au lieu de 9.`);
  }
  for (const { number, [language]: expected } of manifesto.paragraphs) {
    if (texts[number - 1] !== expected) {
      problems.push(`${language}, paragraphe ${number} :\n  ${texts[number - 1]}\n  ${expected}`);
    }
  }
}

/* Le titre est dessiné : il doit garder son nom, et ses trois formes. */
const name = page("h1 .name--chinese");
if (name.attr("aria-label") !== SITE_NAME.zh || name.find("svg path").length !== 3) {
  problems.push(`Le titre ne se lit plus ${SITE_NAME.zh}, ou n'a plus ses trois formes.`);
}

/* Les six styles : le même 道, six formes différentes, chacune avec son nom. */
const styles = page('[aria-label="Les cinq styles et le sixième"] li').toArray();
const names = [...FIVE_STYLES, SIXTH_STYLE];
const forms = new Set(styles.map((style) => page(style).find("svg path").attr("d")));
if (
  styles.length !== names.length ||
  forms.size !== names.length ||
  forms.has(undefined) ||
  !names.every(
    ({ zh, fr }, index) =>
      page(styles[index]!).find("svg").attr("aria-label") === `道，${zh}` &&
      page(styles[index]!).text().trim() === fr,
  )
) {
  problems.push("Les six styles n'écrivent plus six 道 différents, chacun avec son nom.");
}

/* Côté classique, une seule forme par caractère ; côté libre, aucune écriture deux fois sur la page. */
const image = page("#p7");
const models = image.find("[data-model]").toArray();
if (models.map((model) => page(model).attr("data-model")).join("") !== PHRASE.join("")) {
  problems.push(
    `${models.length} formes classiques au lieu d'une par caractère de ${PHRASE.join("")}.`,
  );
}
const drawn = load(readFileSync("dist/ecritures.svg", "utf8"), { xml: true });
const paths = new Map(
  drawn("symbol")
    .toArray()
    .map((symbol) => [drawn(symbol).attr("id"), drawn(symbol).find("path").attr("d")]),
);
const written = page("[data-writing]")
  .toArray()
  .map((element) => page(element).attr("data-writing")!);
if (
  new Set(written.map((id) => paths.get(id))).size !== written.length ||
  !written.every((id) => paths.has(id))
) {
  problems.push("Une écriture manque, ou paraît deux fois.");
}
const sources = written.map((id) => free.find((writing) => writing.id === id));
for (const [index, a] of sources.entries()) {
  if (!a) {
    problems.push(`${written[index]} n'est pas une forme libre relevée.`);
    continue;
  }
  for (const b of sources.slice(0, index)) {
    if (b && sameSource(a, b)) problems.push(`${a.id} et ${b.id} : la même écriture.`);
  }
}
for (const row of image.find(".phrases .row").toArray()) {
  const read = page(row)
    .find("[data-writing]")
    .toArray()
    .map((element) => free.find(({ id }) => id === page(element).attr("data-writing"))?.character);
  if (read.join("") !== PHRASE.join("")) problems.push(`Une ligne se lit ${read.join("")}.`);
}
for (const place of ["#p7", "#ecritures"]) {
  if (!page(`${place} .credit`).text().includes("戈"))
    problems.push(`${place} : écritures sans crédit.`);
}

page("script, style").remove();
/* L'emoji du sélecteur est dessiné par le système, pas par une police du site. */
const text = page("body")
  .text()
  .replace(/\p{Extended_Pictographic}/gu, "");
const undrawn = undrawnCharacters(text, fonts);
if (undrawn.length > 0) problems.push(`Aucune police servie ne dessine : ${undrawn.join(" ")}`);

/* La planche montre chaque écriture relevée, une fois, avec sa pièce. */
const board = load(readFileSync("dist/planche/index.html", "utf8"));
const boardImage = load(readFileSync("dist/planche.svg", "utf8"), { xml: true });
const boardPaths = new Set(
  boardImage("symbol path")
    .toArray()
    .map((path) => boardImage(path).attr("d")),
);
const boardIds = board("[data-writing]")
  .toArray()
  .map((element) => board(element).attr("data-writing"));
if (boardIds.length !== writings.length || new Set(boardIds).size !== writings.length) {
  problems.push(`Planche : ${boardIds.length} écritures montrées sur ${writings.length}.`);
}
if (boardPaths.size !== writings.length) problems.push("Planche : une écriture manque ou revient.");
if (
  board("figcaption")
    .toArray()
    .some((caption) => board(caption).text().trim() === "")
) {
  problems.push("Planche : une écriture sans sa pièce.");
}
board("script, style").remove();
const undrawnOnBoard = undrawnCharacters(board("body").text().replaceAll(SYSTEM_DRAWN, ""), fonts);
if (undrawnOnBoard.length > 0) {
  problems.push(`Planche : aucune police servie ne dessine ${undrawnOnBoard.join(" ")}`);
}

if (problems.length > 0) {
  console.error(`${PAGE}\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(
  `${PAGE} : ${shown.zh.length} paragraphes chinois et ${shown.fr.length} français au caractère près, tous les caractères dessinés ; ${models.length} formes classiques, ${written.length} écritures libres sans doublon.`,
);
