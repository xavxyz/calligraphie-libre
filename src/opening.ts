import { FONT_FILES, openFont } from "./fonts.ts";
import { SITE_NAME } from "./site.ts";

/*
 * Le trajet du titre, en em du titre chinois. L'arrivée est la ligne de Hero.astro ; le départ est
 * une colonne, 自 en haut, espacée d'après l'encre. Un quart de tour horaire mène de l'une à l'autre.
 * L'échelle est exponentielle : chaque cran de défilement grossit la page d'autant.
 */
/** L'écart d'encre entre deux caractères du titre, en em : le même en ligne et en colonne. */
export const GAP = 0.23;
const STEPS = 40;
const font = openFont(FONT_FILES.twKai);
const em = (value: number) => value / font.unitsPerEm;
const baseline = 0.5 + em(font.ascent + font.descent) / 2;

const glyphs = [...SITE_NAME.zh].map((character) => {
  const { bbox } = font.glyphForCodePoint(character.codePointAt(0)!);
  return {
    minX: em(bbox.minX),
    ink: em(bbox.maxX - bbox.minX),
    /** L'encre par rapport au centre du carré. */
    top: baseline - em(bbox.maxY) - 0.5,
    bottom: baseline - em(bbox.minY) - 0.5,
  };
});
export const rowWidth = glyphs.reduce((sum, { ink }) => sum + ink, GAP * (glyphs.length - 1));
const columnHeight = glyphs.reduce(
  (sum, { top, bottom }) => sum + bottom - top,
  GAP * (glyphs.length - 1),
);

let right = rowWidth / 2;
let y = -columnHeight / 2;
const ends = glyphs.map(({ minX, ink, top, bottom }) => {
  const row = right - ink - minX + 0.5;
  const column = y - top;
  right -= ink + GAP;
  y += bottom - top + GAP;
  return { row, column };
});
const rowTop = Math.min(...glyphs.map(({ top }) => top));
const rowBottom = Math.max(...glyphs.map(({ bottom }) => bottom));

const ease = (p: number) => p * p * (3 - 2 * p);
const frames = Array.from({ length: STEPS + 1 }, (_, step) => {
  const p = step / STEPS;
  const t = ease(p);
  const angle = (t * Math.PI) / 2;
  const places = ends.map(({ row, column }) => {
    const radius = -column * (1 - t) + row * t;
    return { x: radius * Math.sin(angle), y: -radius * Math.cos(angle) };
  });
  /* Le haut de l'encre ne bouge pas ; la suite de la page suit le bas de l'encre. */
  const lift = rowTop - Math.min(...places.map(({ y }, i) => y + glyphs[i]!.top));
  const push = lift + Math.max(...places.map(({ y }, i) => y + glyphs[i]!.bottom)) - rowBottom;
  return { p, t, lift, push, places };
});

const n = (value: number) => +value.toFixed(4);
const keyframes = (name: string, body: (frame: (typeof frames)[number]) => string) =>
  `@keyframes ${name}{${frames.map((f) => `${n(f.p * 100)}%{${body(f)}}`).join("")}}`;

/** Ce que la colonne ajoute à la hauteur de la page au départ, en em du titre. */
export const startPush = frames[0]!.push;

/** --em : le corps du titre chinois, en longueur, pour ce qui n'est pas dans le titre. */
export const openingKeyframes = [
  ...ends.map(({ row }, i) =>
    keyframes(
      `turn-${i}`,
      ({ places, lift }) => `translate:${n(places[i]!.x - row)}em ${n(places[i]!.y + lift)}em`,
    ),
  ),
  keyframes("push", ({ push }) => `translate:0 calc(${n(push)}*var(--em))`),
  keyframes("zoom", ({ p }) => `scale:pow(var(--start),${n(1 - p)})`),
].join("\n");
