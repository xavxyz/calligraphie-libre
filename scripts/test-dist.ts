/** Après le build : la page porte les 18 paragraphes au caractère près, et ses polices la dessinent. */
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import { FONT_FILES, openFont, undrawnCharacters } from "../src/fonts.ts";
import { manifesto } from "../src/manifesto.ts";

const PAGE = "dist/index.html";
const page = load(readFileSync(PAGE, "utf8"));
const problems: string[] = [];

const shown = {
  zh: page('#manifeste p[lang="zh-Hans"]').toArray(),
  fr: page('#manifeste p[lang="fr"]').toArray(),
};
for (const language of ["zh", "fr"] as const) {
  const texts = shown[language].map((element) => page(element).text());
  if (texts.length !== manifesto.paragraphs.length) {
    problems.push(`${language} : ${texts.length} paragraphes au lieu de 9.`);
  }
  for (const { number, [language]: expected } of manifesto.paragraphs) {
    if (texts[number - 1] !== expected) {
      problems.push(`${language}, paragraphe ${number} :\n  ${texts[number - 1]}\n  ${expected}`);
    }
  }
}

page("script, style").remove();
/* L'emoji du sélecteur est dessiné par le système, pas par une police du site. */
const text = page("body")
  .text()
  .replace(/\p{Extended_Pictographic}/gu, "");
const undrawn = undrawnCharacters(text, Object.values(FONT_FILES).map(openFont));
if (undrawn.length > 0) problems.push(`Aucune police servie ne dessine : ${undrawn.join(" ")}`);

if (problems.length > 0) {
  console.error(`${PAGE}\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(
  `${PAGE} : ${shown.zh.length} paragraphes chinois et ${shown.fr.length} français au caractère près, tous les caractères dessinés.`,
);
