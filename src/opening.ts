import title from "./title.json" with { type: "json" };

/*
 * Le trajet du titre calligraphié, en hauteurs de 書. L'arrivée est la ligne de Hero.astro ; le départ
 * est la colonne telle qu'elle a été écrite, 自由 en haut. Un quart de tour horaire mène de l'une à
 * l'autre. L'échelle est exponentielle : chaque cran de défilement grossit la page d'autant.
 */
/** L'écart d'encre entre deux caractères de la ligne, au pixel de la photo. */
const GAP = 90;
const STEPS = 40;
const UNIT = title.find(({ text }) => text === "書")!.height;

const columnTop = Math.min(...title.map(({ y }) => y));
const columnBottom = Math.max(...title.map(({ y, height }) => y + height));
const columnLeft = Math.min(...title.map(({ x }) => x));
const columnRight = Math.max(...title.map(({ x, width }) => x + width));

/** Les corps s'alignent par leur milieu ; le trait de 自由 qui sort de son carré n'y compte pas. */
const glyphs = title.map(({ x, y, width, height, rise }) => {
  const middle = (rise + height) / 2;
  return {
    ink: width / UNIT,
    top: -middle / UNIT,
    bottom: (height - middle) / UNIT,
    /** La place du milieu dans la colonne écrite, par rapport au centre de celle-ci. */
    column: (y + middle - (columnTop + columnBottom) / 2) / UNIT,
    aside: (x + width / 2 - (columnLeft + columnRight) / 2) / UNIT,
  };
});
export const rowWidth =
  glyphs.reduce((sum, { ink }) => sum + ink, 0) + (GAP / UNIT) * (glyphs.length - 1);

let right = rowWidth / 2;
const ends = glyphs.map(({ ink, column, aside }) => {
  const row = right - ink / 2;
  right -= ink + GAP / UNIT;
  return { row, column, aside };
});
const rowTop = Math.min(...glyphs.map(({ top }) => top));
const rowBottom = Math.max(...glyphs.map(({ bottom }) => bottom));

const ease = (p: number) => p * p * (3 - 2 * p);
const frames = Array.from({ length: STEPS + 1 }, (_, step) => {
  const p = step / STEPS;
  const t = ease(p);
  const angle = (t * Math.PI) / 2;
  const places = ends.map(({ row, column, aside }) => {
    const radius = -column * (1 - t) + row * t;
    return { x: radius * Math.sin(angle) + aside * (1 - t), y: -radius * Math.cos(angle) };
  });
  /* Le haut de l'encre ne bouge pas ; la suite de la page suit le bas de l'encre. */
  const lift = rowTop - Math.min(...places.map(({ y }, i) => y + glyphs[i]!.top));
  const push = lift + Math.max(...places.map(({ y }, i) => y + glyphs[i]!.bottom)) - rowBottom;
  return { p, t, lift, push, places };
});

const n = (value: number) => +value.toFixed(4);
const keyframes = (name: string, body: (frame: (typeof frames)[number]) => string) =>
  `@keyframes ${name}{${frames.map((f) => `${n(f.p * 100)}%{${body(f)}}`).join("")}}`;

/** Une longueur du titre, en part de la largeur de la ligne : `cqi` ne suit pas le grossissement du texte. */
const cqi = (value: number) => `${n((value / rowWidth) * 100)}cqi`;

/** Les caractères à leur place dans la ligne, dans l'ordre de lecture. */
export const titleRow = title.map(({ width, height, path }, i) => ({
  viewBox: `0 0 ${width} ${height}`,
  path,
  style: [
    `width:${cqi(width / UNIT)}`,
    `margin-top:${cqi(glyphs[i]!.top - rowTop)}`,
    `margin-inline-end:${cqi(i > 0 ? GAP / UNIT : 0)}`,
  ].join(";"),
}));

/** Ce que la colonne ajoute à la hauteur de la page au départ, en hauteurs de 書. */
export const startPush = frames[0]!.push;

/** --em : la hauteur de 書, en longueur, pour ce qui n'est pas dans le titre. */
export const openingKeyframes = [
  ...ends.map(({ row }, i) =>
    keyframes(
      `turn-${i}`,
      ({ places, lift }) => `translate:${cqi(places[i]!.x - row)} ${cqi(places[i]!.y + lift)}`,
    ),
  ),
  keyframes("push", ({ push }) => `translate:0 calc(${n(push)}*var(--em))`),
  keyframes("zoom", ({ p }) => `scale:pow(var(--start),${n(1 - p)})`),
].join("\n");
