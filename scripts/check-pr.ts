/**
 * La description d'une PR porte ses captures : ni place laissée vide, ni image restée sur un disque.
 * Sans image, on compare le rendu avant et après la PR : une capture n'est due que s'il change.
 * node --run check:pr -- <numéro>, ici comme dans .github/workflows/pr.yml
 */
import { execFileSync } from "node:child_process";
import { compareRenders, git } from "./render.ts";

const number = process.argv[2];
if (!/^\d+$/.test(number ?? "")) {
  console.error("Usage : node --run check:pr -- <numéro de la PR>");
  process.exit(1);
}
const FIELDS = "body,headRefOid,baseRefOid,mergeCommit";
const { body, headRefOid, baseRefOid, mergeCommit } = JSON.parse(
  execFileSync("gh", ["pr", "view", number!, "--json", FIELDS], { encoding: "utf8" }),
) as {
  body: string;
  headRefOid: string;
  baseRefOid: string;
  mergeCommit: { oid: string } | null;
};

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
let verdict = `${images.length} capture(s), aucune place vide.`;
if (images.length === 0) {
  git("fetch", "--quiet", "origin", `refs/pull/${number}/head`, baseRefOid);
  /* Une PR déjà fusionnée est dans sa base : on repart d'avant sa fusion. */
  const base = git("merge-base", mergeCommit ? `${mergeCommit.oid}^1` : baseRefOid, headRefOid);
  const out = `.verify/pr-${number}`;
  const { changed } = await compareRenders(base, headRefOid, out);
  verdict = "rien de visible ne change, aucune capture n'est due.";
  if (changed.length > 0) {
    problems.push(
      `aucune capture, alors que la page change : ${changed.join(", ")}\nimages avant et après : ${out}, ou node --run verify -- compare sur la branche`,
    );
  }
}

if (problems.length > 0) {
  console.error(
    `PR #${number}\n${problems.join("\n")}\n\nJoindre les captures : gh pr edit ${number} --attach './apres.png#Ce que montre la capture'`,
  );
  process.exit(1);
}
console.log(`PR #${number} : ${verdict}`);
