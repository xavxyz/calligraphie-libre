import { manifesto } from "./manifesto.ts";
import { CREDIT, LANGUAGE_MODES, SITE_NAME } from "./site.ts";

/** Les caractères que TW-Kai doit dessiner : tout ce que le site déclare en chinois. */
export function chineseCharacters(): Set<string> {
  const { title, author, place, date, translator, epigraph, paragraphs } = manifesto;
  const texts = [
    ...[title, author, place, date, translator, epigraph],
    ...paragraphs.map((paragraph) => paragraph.zh),
    ...LANGUAGE_MODES.flatMap((mode) => mode.label.match(/\p{Script=Han}/gu) ?? []),
    ...[SITE_NAME.zh, CREDIT.zh],
  ];
  return new Set(texts.join("").replace(/\s/g, ""));
}
