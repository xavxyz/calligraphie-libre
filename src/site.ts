/** L'adresse publiée. Le domaine prévu, calligraphie-libre.fr, n'est pas encore acheté. */
export const SITE_URL = "https://calligraphie-libre.netlify.app";

export const SITE_NAME = { zh: "自由書法", fr: "Calligraphie libre" };

export const LANGUAGE_MODES = [
  { value: "zh", label: "中", name: "Chinois" },
  { value: "both", label: "🤝", name: "Chinois et français" },
  { value: "fr", label: "FR", name: "Français" },
] as const;

/**
 * La signature du manifeste en français. Le nom suit la traduction (« Écrit par Shanshan SUN »),
 * avec les tons du pinyin ; le lieu et la date n'y sont pas : ils sont traduits ici, pas par 山山.
 */
export const FRENCH_SIGNATURE = { author: "Shānshān SŪN", place: "à Paris", date: "juillet 2004" };

/**
 * Le crédit du colophon. Les deux lignes nomment la page de 戈泽宇 (布局, la disposition, mot du paragraphe 1) ;
 * le chinois crédite aussi 山山 de la traduction, le français du texte.
 */
export const CREDIT = {
  zh: "山山译，戈泽宇布局",
  fr: "Texte de Shānshān, page de Xavier CAZALOT",
};

export const SIBLING_SITE_URL = "https://beishanlinshui.netlify.app";

/** Les sources d'où viennent zhuan.svg et li.svg, dans src/assets/styles. */
export const SEAL_SCRIPT_URL = "https://commons.wikimedia.org/wiki/File:道-seal.svg";
export const CLERICAL_SCRIPT_URL =
  "https://commons.wikimedia.org/wiki/File:NPM-故書000175_元俞和篆隸千文_冊.pdf";

/** La licence du second. */
export const CC_BY_URL = "https://creativecommons.org/licenses/by/4.0/deed.fr";
