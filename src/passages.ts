import { cite, manifesto } from "./manifesto.ts";

/** 五体 : les cinq styles que le premier paragraphe énumère. */
export const FIVE_STYLES = [
  cite({ paragraph: 1, zh: "篆书", fr: "sceau" }),
  cite({ paragraph: 1, zh: "隶书", fr: "scribes" }),
  cite({ paragraph: 1, zh: "正书", fr: "régulière" }),
  cite({ paragraph: 1, zh: "行书", fr: "courante" }),
  cite({ paragraph: 1, zh: "草书", fr: "cursive" }),
];

/** 第六体 : le sixième, nommé court. */
export const SIXTH_STYLE = cite({ paragraph: 7, zh: "自由", fr: "libre" });

/** Les trois formes visibles du sixième paragraphe. */
export const VISIBLE_FORMS = {
  straight: cite({ paragraph: 6, zh: "直", fr: "droite" }),
  bent: cite({ paragraph: 6, zh: "曲", fr: "pliée" }),
  curved: cite({ paragraph: 6, zh: "弯", fr: "courbée" }),
};

/** L'épigraphe est en traditionnel : son simplifié doit se lire au dernier paragraphe. */
export const EPIGRAPH = {
  traditional: manifesto.epigraph,
  ...cite({
    paragraph: 9,
    zh: manifesto.epigraph.replace("針", "针"),
    fr: "une danse sur la pointe d'une aiguille",
  }),
};
