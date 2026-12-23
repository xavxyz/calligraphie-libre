/** Le domaine prévu, pas encore acheté. */
export const SITE_URL = "https://calligraphie-libre.fr";

export const SITE_NAME = { zh: "自由書法", fr: "Calligraphie libre" };

export const LANGUAGE_MODES = [
  { value: "both", label: "法中", name: "Français et chinois" },
  { value: "fr", label: "法", name: "Français" },
  { value: "zh", label: "中", name: "Chinois" },
] as const;

/**
 * La signature du manifeste en français. Le nom suit la traduction (« Écrit par Shanshan SUN ») ;
 * le lieu et la date n'y sont pas : ils sont traduits ici, pas par 山山.
 */
export const FRENCH_SIGNATURE = { author: "Shanshan SUN", place: "à Paris", date: "juillet 2004" };

/** Qui a revu la traduction de 山山 (voir REVISIONS dans manifesto.ts). */
export const REVISER = "戈泽宇";

export const SIBLING_SITE_URL = "https://beishanlinshui.netlify.app";

/** L'estampage d'où viennent 行 et 書 de src/assets/styles/xing.svg. */
export const RUNNING_SCRIPT_URL =
  "https://commons.wikimedia.org/wiki/File:NPM-故帖000014_宋拓聖教序_冊.pdf";
