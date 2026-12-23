import { readFileSync } from "node:fs";
import { cite } from "./manifesto.ts";

/** Une écriture de 戈 relevée sur un scan par `scripts/writings.py`. */
export type Writing = {
  id: string;
  character: string;
  regular: boolean;
  piece: string;
  image: string;
  box: [number, number, number, number];
  width: number;
  height: number;
  path: string;
};

const read = (name: string) => JSON.parse(readFileSync(`src/${name}.json`, "utf8")) as unknown;

export const writings = read("writings") as Writing[];
/** La régulière de TW-Kai, dans un carré de 1000. */
export const models = read("models") as Record<string, string>;

/** Les formes régulières n'ont pas leur place du côté libre. */
export const free = writings.filter(({ regular }) => !regular);

/** Les 龍 dans un ordre choisi à l'œil : chacun contraste avec le précédent, et le premier avec le modèle. */
const DRAGONS = [3, 12, 9, 1, 11, 6, 2, 10, 4, 8, 13, 5, 7, 0];
export function freeOf(character: string): Writing[] {
  const set = free.filter((writing) => writing.character === character);
  if (character !== "龍") return set;
  if (set.length !== DRAGONS.length) throw new Error(`${set.length} 龍 : l'ordre est à refaire.`);
  return DRAGONS.map((index) => set[index]!);
}

/** Les caractères assez récrits pour porter seuls le prototype B. */
export const CARRIERS = { long: "龍", teng: "騰", yue: "躍", hu: "虎" } as const;

/** Le champ de C : les caractères alternent, pour que deux 龍 ne se touchent pas. */
export const field = (() => {
  const groups = [...new Set(free.map(({ character }) => character))].map(freeOf);
  const placed = groups.flatMap((group) =>
    group.map((writing, index) => ({ writing, at: (index + 0.5) / group.length })),
  );
  return placed.sort((a, b) => a.at - b.at).map(({ writing }) => writing);
})();

/** Le paragraphe 7, coupé à sa virgule. */
export const CLASSICAL = cite({
  paragraph: 7,
  zh: "古典书法只有一个形象，",
  fr: "Il n'y a qu'une seule image en calligraphie classique,",
});
export const FREE = cite({
  paragraph: 7,
  zh: "而自由书法则有一千个形象。",
  fr: "et mille images en calligraphie libre.",
});

export function sprite(set: Writing[]): string {
  const symbols = set.map(
    ({ id, width, height, path }) =>
      `<symbol id="${id}" viewBox="0 0 ${width} ${height}"><path fill-rule="evenodd" d="${path}"/></symbol>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`;
}

/** 龍騰虎躍, « le dragon s'élance, le tigre bondit » : un mot de quatre caractères par ligne. */
export const PHRASE = [..."龍騰虎躍"];

/**
 * Huit lignes, car 虎 n'a que huit formes libres. Elles sont composées à l'œil, par parenté de trait ;
 * seule la dernière a été écrite d'un tenant, dans la pièce long-teng-hu-yue.
 */
const PHRASE_IDS = [
  [
    "long-teng-v1a-01-1716-2795",
    "long-teng-v1a-06-450-1257",
    "hu-yue-v1a-01-538-957",
    "hu-yue-v1a-03-387-1920",
  ],
  [
    "long-teng-v1a-02-262-405",
    "long-teng-v1a-04-169-1114",
    "hu-yue-v1a-02-1433-404",
    "hu-yue-v1a-03-274-249",
  ],
  [
    "long-teng-v1a-02-1846-2300",
    "long-teng-v1a-05-422-337",
    "hu-yue-v1a-01-1043-1640",
    "hu-yue-v1a-03-1081-740",
  ],
  [
    "long-teng-v1a-01-1551-1598",
    "long-teng-v1a-06-1583-1132",
    "hu-yue-v1a-01-1583-1012",
    "hu-yue-v1a-03-1057-218",
  ],
  [
    "long-teng-v1a-02-1354-1414",
    "long-teng-v1a-06-469-239",
    "hu-yue-v1a-01-613-256",
    "hu-yue-v1a-03-1722-2101",
  ],
  [
    "long-teng-v1a-02-1727-834",
    "long-teng-v1a-06-1570-277",
    "hu-yue-v1a-03-1114-2421",
    "hu-yue-v1a-03-1692-887",
  ],
  [
    "long-teng-v1a-02-1273-385",
    "long-teng-v1a-06-1592-1970",
    "hu-yue-v1a-02-584-399",
    "hu-yue-v1a-03-1124-1503",
  ],
  [
    "long-teng-hu-yue-v1a-1682-173",
    "long-teng-hu-yue-v1a-1672-941",
    "long-teng-hu-yue-v1a-1534-1560",
    "long-teng-hu-yue-v1a-1550-2108",
  ],
];
const byId = new Map(free.map((writing) => [writing.id, writing]));
export const phraseRows = PHRASE_IDS.map((ids) =>
  ids.map((id, column) => {
    const writing = byId.get(id);
    if (!writing || writing.character !== PHRASE[column])
      throw new Error(`${id} n'écrit pas ${PHRASE[column]}.`);
    return writing;
  }),
);

/** Ce que les phrases n'ont pas pris : aucune écriture ne paraît deux fois sur la page. */
export const remaining = field.filter(({ id }) => !PHRASE_IDS.flat().includes(id));

/** Deux cadres du même scan qui se recouvrent de plus de moitié relèvent la même écriture. */
export function sameSource(a: Writing, b: Writing): boolean {
  if (a.piece !== b.piece || a.image !== b.image) return false;
  const [ax, ay, aw, ah] = a.box;
  const [bx, by, bw, bh] = b.box;
  const width = Math.min(ax + aw, bx + bw) - Math.max(ax, bx);
  const height = Math.min(ay + ah, by + bh) - Math.max(ay, by);
  return width > 0 && height > 0 && width * height > 0.5 * Math.min(aw * ah, bw * bh);
}
