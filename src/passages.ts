import { cite, manifesto } from "./manifesto.ts";

/** 五体 : les cinq styles que le premier paragraphe énumère. */
export const FIVE_STYLES = [
  cite({ paragraph: 1, zh: "篆书", fr: "sigillaire" }),
  cite({ paragraph: 1, zh: "隶书", fr: "scribes" }),
  cite({ paragraph: 1, zh: "正书", fr: "régulière" }),
  cite({ paragraph: 1, zh: "行书", fr: "courante" }),
  cite({ paragraph: 1, zh: "草书", fr: "cursive" }),
];

/** 第六体 : le sixième, nommé court. */
export const SIXTH_STYLE = cite({ paragraph: 7, zh: "自由", fr: "libre" });

/**
 * Les mots appuyés, par paires : un mot chinois et sa traduction, jamais l'un sans l'autre.
 * 故乡 vient deux fois au paragraphe 8 ; seule la première est rendue par « palais intérieur originel ».
 */
export const STRESSES = [
  cite({ paragraph: 8, zh: "灵魂", fr: "l'âme" }),
  cite({ paragraph: 8, zh: "故乡", fr: "palais intérieur originel" }),
  cite({ paragraph: 8, zh: "自由书法", fr: "la calligraphie libre" }),
  cite({ paragraph: 8, zh: "唯一", fr: "seul et unique" }),
];

/** L'épigraphe est en traditionnel : son simplifié doit se lire au dernier paragraphe. */
export const EPIGRAPH = {
  traditional: manifesto.epigraph,
  ...cite({
    paragraph: 9,
    zh: manifesto.epigraph.replace("針", "针"),
    fr: "une danse sur la pointe d'une aiguille",
  }),
};
