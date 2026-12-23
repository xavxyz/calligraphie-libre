import { readFileSync } from "node:fs";
import * as fontkit from "fontkit";

/** Les polices servies par le site, tirées par `pnpm fonts`. Relatives à la racine du projet. */
export const FONT_FILES = {
  twKai: "src/fonts/tw-kai.woff2",
  geistMono: "src/fonts/geist-mono.woff2",
  geistMonoSemiBold: "src/fonts/geist-mono-semibold.woff2",
};

export function openFont(file: string): fontkit.Font {
  return fontkit.create(readFileSync(file)) as fontkit.Font;
}

/** Les caractères d'un texte qu'aucune des polices ne dessine. */
export function undrawnCharacters(text: Iterable<string>, fonts: fontkit.Font[]): string[] {
  return [...new Set(text)].filter(
    (character) =>
      !/\s/.test(character) &&
      !fonts.some((font) => font.hasGlyphForCodePoint(character.codePointAt(0)!)),
  );
}
