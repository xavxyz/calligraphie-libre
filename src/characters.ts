import { manifesto, type Paragraph } from "./manifesto.ts";
import { LANGUAGE_MODES, SITE_NAME, TRANSLATION_CREDIT } from "./site.ts";

/** Les caractères que TW-Kai doit dessiner : tout ce que le site déclare en chinois. */
export function chineseCharacters(): Set<string> {
  const { title, author, place, date, translator, epigraph, paragraphs } = manifesto;
  const texts = [
    ...[title, author, place, date, translator, epigraph],
    ...paragraphs.map((paragraph) => paragraph.zh),
    ...LANGUAGE_MODES.flatMap((mode) => mode.label.match(/\p{Script=Han}/gu) ?? []),
    ...[SITE_NAME.zh, TRANSLATION_CREDIT.zh],
  ];
  return new Set(texts.join("").replace(/\s/g, ""));
}

export type IndexedCharacter = { character: string; occurrences: number; paragraphs: number[] };

/** Chaque caractère chinois des paragraphes, une fois, dans l'ordre de sa première apparition. */
export function indexCharacters(paragraphs: Paragraph[]): IndexedCharacter[] {
  const index = new Map<string, IndexedCharacter>();
  for (const { number, zh } of paragraphs) {
    for (const character of zh.match(/\p{Script=Han}/gu) ?? []) {
      const entry = index.get(character) ?? { character, occurrences: 0, paragraphs: [] };
      entry.occurrences += 1;
      if (!entry.paragraphs.includes(number)) entry.paragraphs.push(number);
      index.set(character, entry);
    }
  }
  return [...index.values()];
}
