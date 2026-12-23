import { defineConfig } from "astro/config";

/** Les prototypes du paragraphe 7 : bâtis à part, jamais dans `dist`. */
export default defineConfig({
  srcDir: "./prototypes/src",
  outDir: "./prototypes/dist",
  devToolbar: { enabled: false },
});
