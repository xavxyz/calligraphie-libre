/** Le domaine prévu, pas encore acheté. */
export const SITE_URL = "https://calligraphie-libre.fr";

export const SITE_NAME = { zh: "自由書法", fr: "Calligraphie libre" };

export const LANGUAGE_MODES = [
  { value: "both", label: "中法", name: "Chinois et français" },
  { value: "zh", label: "中", name: "Chinois" },
  { value: "fr", label: "法", name: "Français" },
] as const;

/** La pièce montrée en exemple, selon sa fiche (content/pieces/long-teng-hu-yue de 背山臨水). */
export const SAMPLE_PIECE = {
  title: "龍騰虎躍",
  calligrapher: "戈",
  freeStyleCharacters: ["龍", "騰"],
  url: "https://beishanlinshui.netlify.app/long-teng-hu-yue/long-teng-hu-yue",
} as const;

export const SIBLING_SITE_URL = "https://beishanlinshui.netlify.app";
