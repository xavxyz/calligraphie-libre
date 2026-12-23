/**
 * Tire les polices du site : TW-Kai, prise dans le dépôt voisin et réduite aux caractères
 * montrés, puis Geist Mono, prise dans le paquet npm et réduite au français.
 */
import { readFile, writeFile } from "node:fs/promises";
import subsetFont from "subset-font";
import { chineseCharacters } from "../src/characters.ts";
import { FONT_FILES, openFont, undrawnCharacters } from "../src/fonts.ts";

const TW_KAI = "../bei-shan-lin-shui/packages/grilles/fonts/TW-Kai-98_1.ttf";
const GEIST_MONO = "node_modules/geist/dist/fonts/geist-mono";

const range = (first: number, last: number) =>
  String.fromCodePoint(...Array.from({ length: last - first + 1 }, (_, index) => first + index));
/** L'ASCII, le latin-1 sans son trait d'union virtuel, ce que le français et l'interface y ajoutent, et le pinyin de 孙山山. */
const FRENCH = `${range(0x20, 0x7e)}${range(0xa0, 0xac)}${range(0xae, 0xff)}ŒœŸ–—‘’“”…−→↗āūŪ`;

async function subset(source: string, characters: string, target: string) {
  const undrawn = undrawnCharacters(characters, [openFont(source)]);
  if (undrawn.length > 0) throw new Error(`${source} ne dessine pas : ${undrawn.join(" ")}`);
  const font = await subsetFont(await readFile(source), characters, { targetFormat: "woff2" });
  await writeFile(target, font);
  console.log(`${target} : ${new Set(characters).size} caractères, ${font.length} octets`);
}

await subset(TW_KAI, [...chineseCharacters()].join(""), FONT_FILES.twKai);
await subset(`${GEIST_MONO}/GeistMono-Regular.ttf`, FRENCH, FONT_FILES.geistMono);
await subset(`${GEIST_MONO}/GeistMono-SemiBold.ttf`, FRENCH, FONT_FILES.geistMonoSemiBold);
