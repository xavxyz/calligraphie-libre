/**
 * La description d'une PR porte ses captures : ni place laissée vide, ni image restée sur un disque.
 * node --run check:pr -- <numéro>, ici comme dans .github/workflows/pr.yml
 */
import { execFileSync } from "node:child_process";

const number = process.argv[2];
if (!/^\d+$/.test(number ?? "")) {
  console.error("Usage : node --run check:pr -- <numéro de la PR>");
  process.exit(1);
}
const { body, files } = JSON.parse(
  execFileSync("gh", ["pr", "view", number!, "--json", "body,files"], { encoding: "utf8" }),
) as { body: string; files: { path: string }[] };

/* Un exemple de code peut contenir un commentaire ou une image : on ne lit que la prose. */
const prose = body.replace(/^(```|~~~)[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`/g, "");
const problems: string[] = [];

for (const [comment] of prose.matchAll(/<!--[\s\S]*?-->/g)) {
  problems.push(`place laissée vide : ${comment}`);
}
const images = [
  ...[...prose.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((match) => match[1]!),
  ...[...prose.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map((match) => match[1]!),
];
for (const image of images.filter((source) => !source.startsWith("https://"))) {
  problems.push(`image non jointe : ${image}`);
}
const visual = files.filter(({ path }) =>
  /^src\/(components|styles|assets)\/|^src\/pages\/.*\.astro$/.test(path),
);
if (visual.length > 0 && images.length === 0) {
  problems.push(
    `aucune capture, alors que la page change : ${visual.map(({ path }) => path).join(", ")}`,
  );
}

if (problems.length > 0) {
  console.error(
    `PR #${number}\n${problems.join("\n")}\n\nJoindre les captures : gh pr edit ${number} --attach './apres.png#Ce que montre la capture'`,
  );
  process.exit(1);
}
console.log(`PR #${number} : ${images.length} capture(s), aucune place vide.`);
