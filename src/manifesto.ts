import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { z } from "zod";

/** Le texte du manifeste, copié tel quel du dépôt 背山臨水. Relatif à la racine du projet. */
export const MANIFESTO_FILE = "content/manifeste.yaml";

/** Ce que la relecture change à la traduction de 山山. Le fichier, lui, reste l'original. */
const REVISIONS = [{ paragraph: 1, from: "Celle du sceau,", to: "Celle du sceau (sigillaire)," }];

function revise(number: number, fr: string): string {
  return REVISIONS.filter(({ paragraph }) => paragraph === number).reduce((text, { from, to }) => {
    if (!text.includes(from))
      throw new Error(`« ${from} » ne se lit plus au paragraphe ${number}.`);
    return text.replace(from, to);
  }, fr);
}

const text = z.string().min(1);

const manifestoSchema = z
  .strictObject({
    title: text,
    french_title: text,
    author: text,
    place: text,
    date: text,
    translator: text,
    source: text,
    epigraph: text,
    paragraphs: z.array(z.strictObject({ zh: text, fr: text })).length(9),
  })
  .transform(({ french_title, source: _source, paragraphs, ...rest }) => ({
    ...rest,
    frenchTitle: french_title,
    paragraphs: paragraphs.map(({ zh, fr }, index) => ({
      number: index + 1,
      zh,
      fr: revise(index + 1, fr),
    })),
  }));

export type Manifesto = z.infer<typeof manifestoSchema>;
export type Paragraph = Manifesto["paragraphs"][number];

function readManifesto(): Manifesto {
  const parsed = manifestoSchema.safeParse(parse(readFileSync(MANIFESTO_FILE, "utf8")));
  if (!parsed.success) throw new Error(`${MANIFESTO_FILE} :\n${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

export const manifesto = readManifesto();

/** Un passage chinois du manifeste et sa traduction, avec le paragraphe qui les porte. */
export type Passage = { paragraph: number; zh: string; fr: string };

/** Rend le passage s'il se lit au caractère près dans son paragraphe, sinon fait échouer le build. */
export function cite(passage: Passage): Passage {
  const paragraph = manifesto.paragraphs[passage.paragraph - 1];
  for (const language of ["zh", "fr"] as const) {
    if (!paragraph?.[language].includes(passage[language])) {
      throw new Error(
        `« ${passage[language]} » ne se lit pas dans le paragraphe ${passage.paragraph} (${language}) de ${MANIFESTO_FILE}.`,
      );
    }
  }
  return passage;
}
