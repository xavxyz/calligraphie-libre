"""Relève le titre calligraphié sur sa photo : 自由 en un seul caractère, 書, 法.

Une seule échelle pour les trois, au pixel de la photo : rien n'est redessiné ni redressé. `x` et `y`
sont la place dans la colonne, `rise` ce qui sort du carré par le haut, et ne compte pas pour aligner.

  uv run --with pillow,pillow-heif,numpy,scipy,potracer scripts/title.py
"""
import json
import numpy as np
import potrace
from PIL import Image
from pillow_heif import register_heif_opener
from scipy import ndimage as nd

register_heif_opener()

# La photo, debout : la colonne de droite, signée 戈. Les hauteurs sont comptées dans ce cadre.
TAILLE, CADRE = (3024, 4032), (1984, 800, 2544, 2720)
FORMES = {"自由": (0, 785), "書": (785, 1368), "法": (1368, 1920)}
K = 2  # on agrandit avant le seuil, pour garder le bord du pinceau

photo = Image.open("scripts/title.heic").convert("L")
assert photo.size == TAILLE, "les cadres sont à reprendre pour cette photo"
colonne = photo.crop(CADRE)
gris = np.asarray(colonne.resize((colonne.width * K, colonne.height * K), Image.LANCZOS)).astype(float)
gris = nd.gaussian_filter(gris, 1.2 * K)
encre, papier = np.percentile(gris, 2), np.percentile(gris, 90)
masque = gris < encre * 0.45 + papier * 0.55
noms, n = nd.label(masque, np.ones((3, 3)))


def tracer(forme):
    d = []
    p = lambda q: f"{q.x / K:.1f} {q.y / K:.1f}"
    for c in potrace.Bitmap(~forme).trace(turdsize=50 * K, alphamax=1.0, opttolerance=0.6):
        d.append(f"M{p(c.start_point)}")
        for s in c.segments:
            d.append(f"L{p(s.c)}L{p(s.end_point)}" if s.is_corner else f"C{p(s.c1)} {p(s.c2)} {p(s.end_point)}")
        d.append("Z")
    return "".join(d)


titre = []
for nom, (y0, y1) in FORMES.items():
    forme = np.zeros_like(masque)
    traits = []
    for i, cadre in enumerate(nd.find_objects(noms), 1):
        ys = cadre[0]
        if y0 <= (ys.start + ys.stop) / 2 / K < y1 and (noms[cadre] == i).sum() > 300 * K * K:
            forme |= noms == i
            traits.append(ys.start)
    y, x = np.nonzero(forme)
    haut, bas, gauche, droite = y.min(), y.max() + 1, x.min(), x.max() + 1
    # le haut du carré de 自由 est celui du 丿, son deuxième trait en partant du haut
    sortie = sorted(traits)[1] - haut if nom == "自由" else 0
    titre.append({"text": nom, "x": float(gauche) / K, "y": float(haut) / K, "width": float(droite - gauche) / K,
                  "height": float(bas - haut) / K, "rise": float(sortie) / K, "path": tracer(forme[haut:bas, gauche:droite])})
json.dump(titre, open("src/title.json", "w"), ensure_ascii=False, indent=2)
open("src/title.json", "a").write("\n")
for f in titre:
    print({k: v for k, v in f.items() if k != "path"}, len(f["path"]), "octets,", f["path"].count("M"), "contours")
