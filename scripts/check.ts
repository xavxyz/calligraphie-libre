/** Avant le build : le manifeste est celui du dépôt voisin, et la police dessine son chinois. */
import { existsSync, readFileSync } from "node:fs";
import { chineseCharacters } from "../src/characters.ts";
import { FONT_FILES, openFont, undrawnCharacters } from "../src/fonts.ts";
import { MANIFESTO_FILE } from "../src/manifesto.ts";
import "../src/passages.ts";

const SIBLING = "../bei-shan-lin-shui";
const problems: string[] = [];

if (!existsSync(SIBLING)) {
  console.log(`${SIBLING} absent : ${MANIFESTO_FILE} n'est pas comparé à son original.`);
} else if (!readFileSync(MANIFESTO_FILE).equals(readFileSync(`${SIBLING}/${MANIFESTO_FILE}`))) {
  problems.push(`${MANIFESTO_FILE} diffère de ${SIBLING}/${MANIFESTO_FILE}.`);
}

const characters = chineseCharacters();
const undrawn = undrawnCharacters(characters, [openFont(FONT_FILES.twKai)]);
if (undrawn.length > 0) {
  problems.push(`${FONT_FILES.twKai} ne dessine pas : ${undrawn.join(" ")}. Lancez pnpm fonts.`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Manifeste et police vérifiés : ${characters.size} caractères chinois dessinés.`);
