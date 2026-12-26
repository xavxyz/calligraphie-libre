/** Bâtir le site, le servir et le photographier : ce que partagent verify.ts et check-pr.ts. */
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { promisify } from "node:util";
import { chromium, type Browser, type Page } from "playwright-core";

const TYPES: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

export const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();

const run = (cwd: string, ...args: string[]) =>
  promisify(execFile)("pnpm", args, { cwd, maxBuffer: 2 ** 26 });

/** Bâtit le dossier de travail, tel quel, hors de `dist`. */
export async function buildHere(outDir: string) {
  await run(process.cwd(), "exec", "astro", "build", "--outDir", outDir);
}

/** Bâtit un commit dans un worktree jetable, avec ses propres dépendances. */
async function buildCommit(commit: string, outDir: string) {
  const parent = mkdtempSync(join(tmpdir(), "calligraphie-"));
  const tree = join(parent, "site");
  try {
    git("worktree", "add", "--detach", tree, commit);
    await run(tree, "install", "--frozen-lockfile", "--prefer-offline");
    await run(tree, "exec", "astro", "build", "--outDir", outDir);
  } finally {
    if (existsSync(tree)) git("worktree", "remove", "--force", tree);
    rmSync(parent, { recursive: true, force: true });
  }
}

export async function serve(root: string, identity = "") {
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url!, "http://localhost");
    if (pathname === "/__verify") return void response.end(identity);
    let file = join(root, decodeURIComponent(pathname));
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) return void response.writeHead(404).end();
    response.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
    response.end(readFileSync(file));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => server.close(),
  };
}

/** Le Chrome de la machine, ou celui de VERIFY_CHROME. */
export function openBrowser() {
  const executablePath = process.env["VERIFY_CHROME"];
  return chromium.launch(executablePath ? { executablePath } : { channel: "chrome" });
}

/** Attend les polices et la fin des apparitions. Les animations liées au défilement, elles, ne finissent pas. */
export async function settle(page: Page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    await document.fonts.ready;
    for (let i = 0; i < 4; i++) await frame();
    const timed = document
      .getAnimations()
      .filter(({ timeline }) => timeline instanceof DocumentTimeline);
    await Promise.allSettled(timed.map(({ finished }) => finished));
    await frame();
  });
}

const HEIGHTS = { 390: 844, 1024: 768, 1440: 900 } as const;
interface View {
  path: string;
  width: keyof typeof HEIGHTS;
  language: "zh" | "both" | "fr";
  motion: "no-preference" | "reduce";
}
const HOME_VIEWS: View[] = [
  ...([390, 1440] as const).flatMap((width) =>
    (["zh", "both", "fr"] as const).map((language): View => ({
      path: "/",
      width,
      language,
      motion: "no-preference",
    })),
  ),
  { path: "/", width: 1024, language: "both", motion: "no-preference" },
  { path: "/", width: 390, language: "both", motion: "reduce" },
  { path: "/", width: 1440, language: "both", motion: "reduce" },
];

/** Les vues d'un build : l'accueil, puis chaque autre page qu'il contient. */
const viewsOf = (dist: string) => [
  ...HOME_VIEWS,
  ...readdirSync(dist, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith("/index.html"))
    .flatMap((file) =>
      ([390, 1440] as const).map((width): View => {
        const path = `/${file.slice(0, -"index.html".length)}`;
        return { path, width, language: "both", motion: "reduce" };
      }),
    ),
];

/** Descend la page par trois quarts d'écran, et la photographie à chaque arrêt. */
async function shootView(browser: Browser, origin: string, view: View) {
  const { path, width, language, motion } = view;
  const context = await browser.newContext({
    viewport: { width, height: HEIGHTS[width] },
    reducedMotion: motion,
  });
  const shots = new Map<string, Buffer>();
  try {
    await context.addInitScript((value) => localStorage.setItem("language", value), language);
    const page = await context.newPage();
    await page.goto(origin + path, { waitUntil: "load" });
    const name = [
      path === "/" ? "accueil" : path.slice(1, -1).replaceAll("/", "-"),
      width,
      language,
      ...(motion === "reduce" ? ["fixe"] : []),
    ].join("-");
    for (let stop = 0; ; stop++) {
      const last = await page.evaluate(
        (top) => {
          scrollTo({ top, behavior: "instant" });
          return top + innerHeight >= document.documentElement.scrollHeight;
        },
        stop * Math.round(HEIGHTS[width] * 0.75),
      );
      await settle(page);
      shots.set(`${name}-${String(stop + 1).padStart(2, "0")}`, await page.screenshot());
      if (last) break;
    }
  } finally {
    await context.close();
  }
  return shots;
}

async function shootSite(browser: Browser, dist: string) {
  const { origin, close } = await serve(dist);
  const queue = viewsOf(dist);
  const shots = new Map<string, Buffer>();
  try {
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        for (let view; (view = queue.shift());) {
          for (const [name, shot] of await shootView(browser, origin, view)) shots.set(name, shot);
        }
      }),
    );
  } finally {
    close();
  }
  return shots;
}

/**
 * Chrome ne dessine pas deux fois la page au pixel près : quelques pixels bougent d'un niveau.
 * Une vue change quand au moins PIXELS d'entre eux s'écartent de plus de LEVELS sur 255.
 */
const LEVELS = 2;
const PIXELS = 20;

async function differs(page: Page, a: Buffer, b: Buffer) {
  if (a.equals(b)) return false;
  const count = await page.evaluate(
    async ([images, levels]) => {
      const [x, y] = await Promise.all(
        images.map(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      let changed = 0;
      for (let i = 0; i < x!.length; i += 4) {
        if ([0, 1, 2].some((c) => Math.abs(x![i + c]! - y![i + c]!) > levels)) changed++;
      }
      return changed;
    },
    [[a.toString("base64"), b.toString("base64")], LEVELS] as const,
  );
  return count >= PIXELS;
}

/** L'empreinte de tout ce qui est publié. */
function fingerprint(dist: string) {
  const hash = createHash("sha256");
  for (const file of readdirSync(dist, { recursive: true, encoding: "utf8" }).sort()) {
    if (statSync(join(dist, file)).isFile())
      hash.update(file).update(readFileSync(join(dist, file)));
  }
  return hash.digest("hex");
}

/**
 * Les vues qui changent de `base` à `head` (sans `head` : le dossier de travail). Leurs images
 * avant et après vont dans `out`. Aucune vue : le changement ne se voit pas.
 */
export async function compareRenders(base: string, head: string | undefined, out: string) {
  rmSync(out, { recursive: true, force: true });
  const builds = mkdtempSync(join(tmpdir(), "calligraphie-dist-"));
  const before = join(builds, "avant");
  const after = join(builds, "apres");
  try {
    /* allSettled : un échec n'efface pas le dossier où l'autre build écrit encore. */
    const built = await Promise.allSettled([
      buildCommit(base, before),
      head ? buildCommit(head, after) : buildHere(after),
    ]);
    for (const build of built) if (build.status === "rejected") throw build.reason;
    if (fingerprint(before) === fingerprint(after)) return { changed: [], views: 0 };

    const browser = await openBrowser();
    try {
      const [old, now] = await Promise.all([shootSite(browser, before), shootSite(browser, after)]);
      const names = [...new Set([...old.keys(), ...now.keys()])].sort();
      const page = await browser.newPage();
      const changed: string[] = [];
      for (const name of names) {
        const [a, b] = [old.get(name), now.get(name)];
        if (!a || !b || (await differs(page, a, b))) changed.push(name);
      }
      if (changed.length > 0) mkdirSync(out, { recursive: true });
      for (const name of changed) {
        for (const [side, shots] of [
          ["avant", old],
          ["apres", now],
        ] as const) {
          const shot = shots.get(name);
          if (shot) writeFileSync(join(out, `${name}-${side}.png`), shot);
        }
      }
      return { changed, views: names.length };
    } finally {
      await browser.close();
    }
  } finally {
    rmSync(builds, { recursive: true, force: true });
  }
}
