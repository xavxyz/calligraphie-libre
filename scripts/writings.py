"""Relève les écritures de 戈 sur les scans de ../bei-shan-lin-shui (lus, jamais écrits).

Chaque écriture est un cadre posé à l'œil sur un scan, puis un seuil et un contour (potrace) :
rien n'est redessiné, redressé ni déformé.

  uv run --with pillow,numpy,scipy,potracer,fonttools scripts/writings.py
"""
import json
import sys
from collections import Counter
from multiprocessing import Pool
import numpy as np
import potrace
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image
from scipy import ndimage as nd

PIECES = "../bei-shan-lin-shui/content/pieces"
OUT = "src/writings.json"

# Devant le caractère : « = » une forme régulière, écartée du côté libre ; « ! » pas nette, écartée :
# soudée à sa voisine, ou cicatrisée par le retrait de la grille.
# pièce, image, échelle vers le scan, décalage (x, y) du repère, grille noire à retirer, cadres
S = []
def feuille(piece, image, scale, dx, dy, *cadres, grille=False, sauf=()):
    S.append((piece, image, scale, dx, dy, grille, sauf, cadres))

A = 2480 / 990
feuille("long-teng", "v1a-01", A, 0, 0,
  ("=龍", 590, 25, 890, 300), ("龍", 585, 345, 870, 615), ("龍", 615, 630, 875, 885),
  ("龍", 650, 880, 845, 1105), ("龍", 680, 1110, 840, 1265), ("龍", 205, 135, 500, 435),
  ("龍", 240, 480, 470, 745))
feuille("long-teng", "v1a-02", A, 0, 0,
  ("龍", 690, 55, 940, 275), ("龍", 685, 330, 945, 600), ("龍", 715, 620, 950, 908),
  ("龍", 735, 908, 960, 1240), ("龍", 500, 150, 692, 512), ("龍", 535, 555, 700, 890),
  ("龍", 100, 160, 475, 540))
B = 2480 / 660
feuille("long-teng", "v1a-04", B, 0, 907,
  ("=騰", 398, 965, 597, 1122), ("=騰", 350, 1155, 640, 1372), ("=騰", 318, 1374, 628, 1616),
  ("=騰", 55, 940, 335, 1192), ("騰", 45, 1200, 372, 1496),
  sauf=((318, 1374, 378, 1480, "=騰", 2), (345, 1290, 362, 1328, "=騰", 1)))
feuille("long-teng", "v1a-05", B, 660, 907,
  ("=騰", 1090, 955, 1255, 1122), ("騰", 1065, 1145, 1248, 1312), ("騰", 1030, 1345, 1243, 1512),
  ("騰", 1040, 1538, 1228, 1697), ("騰", 768, 988, 978, 1158))
feuille("long-teng", "v1a-06", B, 1320, 907,
  ("騰", 1732, 978, 1902, 1177), ("騰", 1738, 1205, 1920, 1402), ("騰", 1738, 1425, 1942, 1617),
  ("騰", 1438, 965, 1655, 1222), ("騰", 1438, 1238, 1690, 1532), sauf=((1474, 1446, 1530, 1535, "騰", 4),))
C = 2480 / 1649
feuille("hu-yue", "v1a-01", C, 0, 0,
  ("=虎", 1055, 170, 1460, 530), ("虎", 1045, 665, 1460, 1090), ("虎", 400, 165, 740, 525),
  ("虎", 350, 630, 740, 995), ("虎", 685, 1085, 1085, 1580))
feuille("hu-yue", "v1a-02", C, 0, 0, ("虎", 945, 260, 1370, 862), ("虎", 380, 255, 740, 842),
  ("=書", 1010, 908, 1390, 1430), ("書", 445, 880, 830, 1430))
feuille("hu-yue", "v1a-03", C, 0, 0,
  ("=躍", 1155, 160, 1435, 410), ("躍", 1120, 585, 1410, 955), ("躍", 1135, 1020, 1397, 1342),
  ("躍", 1140, 1390, 1392, 1725), ("躍", 695, 140, 955, 445), ("躍", 710, 485, 955, 900),
  ("躍", 740, 990, 950, 1355), ("躍", 180, 165, 550, 460), ("躍", 250, 1270, 670, 1705),
  ("虎", 735, 1605, 950, 1862))
D = 2480 / 825
feuille("long-teng-hu-yue", "v1a", D, 825, 1134,
  ("龍", 1380, 1185, 1610, 1437), ("騰", 1375, 1440, 1555, 1625), ("虎", 1330, 1648, 1600, 1840),
  ("躍", 1335, 1826, 1610, 2026))
feuille("tian-gan-liu", "v1a-02", D, 825, 0,
  ("=流", 1345, 226, 1475, 366), ("!流", 1490, 376, 1622, 522), ("!流", 1345, 376, 1475, 520),
  ("!流", 1180, 376, 1362, 556), ("=流", 1025, 376, 1158, 520), ("=流", 875, 376, 1010, 520), grille=True,
  sauf=((1338, 376, 1365, 490, "!流", 3),))
feuille("tian-gan-liu", "v1a-03", D, 0, 1134,
  ("=流", 648, 1508, 797, 1662), ("流", 500, 1508, 642, 1660), ("!流", 352, 1508, 484, 1660),
  ("!流", 190, 1500, 350, 1674), ("流", 40, 1508, 180, 1674), grille=True)
E_ = 2480 / 500
feuille("shi-ren-jin-ge", "v1a-01", E_, 1000, 0, ("=流", 1255, 342, 1372, 456))
xs = {"修": (1085, 1258), "養": (916, 1085), "虛": (743, 914)}
ys = {"修": (35, 219, 374, 551, 710, 890), "養": (45, 215, 377, 557, 712, 876), "虛": (48, 213, 375, 547, 714, 878)}
feuille("lian-dan", "v1a-02", B, 660, 0,
  # le premier de chaque colonne est régulier ; le 3e et le 4e 養 se touchent, le 5e 修 est cicatrisé
  *[(("=" if k == 0 else "!" if (c, k) in (("養", 2), ("養", 3), ("修", 4)) else "") + c, xs[c][0], ys[c][k], xs[c][1], ys[c][k + 1])
    for c in xs for k in range(5)], grille=True)
feuille("song-kua", "v1a-01", B, 1320, 0,
  ("松", 1815, 172, 1979, 362), ("胯", 1770, 358, 1912, 556), ("胯", 1808, 568, 1932, 778),
  ("松", 1520, 108, 1806, 333), ("胯", 1562, 333, 1742, 545), ("松", 1520, 575, 1808, 812),
  ("!松", 1362, 362, 1562, 618), ("!胯", 1388, 585, 1492, 752))
feuille("fang-xin-song-kua", "v1a-03", B, 660, 907,
  ("放", 893, 1000, 1092, 1182), ("心", 912, 1200, 1062, 1362), ("松", 898, 1402, 1072, 1552),
  ("胯", 903, 1572, 1028, 1728))
feuille("zhu-yi-song-kua", "v1a", B, 1320, 907,
  ("=龍", 1362, 983, 1468, 1127), ("=虎", 1342, 1140, 1468, 1262), ("胯", 1625, 1418, 1728, 1552),
  ("合", 1340, 1393, 1502, 1518))
F = 2480 / 366.8
feuille("tai-quan-zhu-shan-an", "v1a-02", F, 0, 504, ("胎", 132, 640, 230, 730), ("𫝑", 128, 726, 230, 852))
feuille("tai-quan-zhu-shan-an", "v1a-04", F, 366.8, 504, ("泉", 512, 640, 590, 757), ("注", 508, 757, 605, 868))
feuille("tai-quan-zhu-shan-an", "v1a-06", F, 733.6, 504, ("山", 875, 645, 972, 748), ("安", 865, 755, 978, 868))
feuille("tu-na", "v1b", F, 1100.4, 504, ("吐", 1238, 655, 1340, 751), ("納", 1240, 749, 1335, 860))
feuille("yi-wang-hui-chan-zhi-ya", "v1a-01", F, 1467, 504,
  ("医", 1590, 545, 1712, 682), ("王", 1595, 682, 1706, 797), ("会", 1608, 797, 1700, 928))
feuille("yi-wang-hui-chan-zhi-ya", "v1a-02", F, 0, 1008,
  ("禪", 125, 1052, 225, 1207), ("指", 108, 1203, 222, 1322), ("压", 118, 1312, 245, 1440))
feuille("you-shou-he-zhang", "v1a", F, 366.8, 1008,
  ("又手", 448, 1025, 625, 1167), ("合", 495, 1163, 622, 1252), ("掌", 470, 1250, 610, 1485))
feuille("shu-heng-zhuo-an", "v1a", F, 1467, 0, ("山", 1608, 28, 1670, 88), ("竪", 1595, 160, 1690, 231), ("橫", 1605, 231, 1690, 368))
feuille("ning-ju-ju-jing-hui-shen", "v1a-02", E_, 1500, 726, ("會", 1695, 1055, 1828, 1200), ("神", 1693, 1205, 1812, 1365))
feuille("shui-huo-tiao-ji", "v1a-02", E_, 1000, 0, ("劑", 1190, 498, 1300, 652))
feuille("xian-xian-ji", "v1a", E_, 0, 687, ("閒", 182, 797, 308, 938), ("仙", 168, 938, 318, 1090), ("機", 182, 1092, 348, 1250))
feuille("diao-shen", "v1a", F, 0, 0, ("氣", 148, 276, 207, 352))
feuille("yi-shou-yi-dian-jin-gang-qi", "v1a-01", F, 366.8, 0, ("氣", 520, 420, 575, 497))


def sans_grille(mask):
    """Retire les filets imprimés : droits sur 150 px et minces, là où aucune encre ne les épaissit."""
    out = mask.copy()
    for m, o in ((mask, out), (mask.T, out.T)):
        # ouverture par un segment, en filtres à une dimension : rapide sur toute la feuille
        filet = nd.minimum_filter1d(m.astype("uint8"), 151, axis=1)
        filet = nd.maximum_filter1d(nd.maximum_filter1d(filet, 151, axis=1), 7, axis=0).astype(bool) & m
        y, x = np.nonzero(filet)
        fin = _epaisseur(m, y, x) <= 14
        o[y[fin], x[fin]] = False
    return out


def _epaisseur(m, y, x, borne=16):
    """La hauteur d'encre qui passe par chaque point, comptée jusqu'à la borne."""
    haut = np.ones(len(x), int)
    for sens in (-1, 1):
        vivant = np.ones(len(x), bool)
        for pas in range(1, borne):
            yy = y + sens * pas
            vivant &= (yy >= 0) & (yy < m.shape[0])
            vivant &= m[np.clip(yy, 0, m.shape[0] - 1), x]
            haut += vivant
    return haut


def trace(mask):
    """Le contour en coordonnées relatives, au pixel d'une écriture de 500 px."""
    d = []
    for c in potrace.Bitmap(~mask).trace(turdsize=12, alphamax=1.0, opttolerance=0.6):
        ici = (round(c.start_point.x), round(c.start_point.y))
        d.append(f"M{ici[0]} {ici[1]}")
        for s in c.segments:
            points = [(round(q.x), round(q.y)) for q in ((s.c, s.end_point) if s.is_corner else (s.c1, s.c2, s.end_point))]
            nombres = [v for x, y in points for v in (x - ici[0], y - ici[1])]
            if s.is_corner:
                nombres[2:] = [points[1][0] - points[0][0], points[1][1] - points[0][1]]
            d.append(("l" if s.is_corner else "c") + "".join(f" {v}" if v >= 0 and i else str(v) for i, v in enumerate(nombres)))
            ici = points[-1]
        d.append("z")
    return "".join(d)


def _carre(mask):
    """L'écriture ramenée à 64 × 64, pour comparer les formes sans leur taille."""
    return np.asarray(Image.fromarray((mask * 255).astype("uint8")).resize((64, 64), Image.BOX)) > 100


def relever(sheet):
    piece, image, k, dx, dy, grille, sauf, cadres = sheet
    out = []
    im = np.asarray(Image.open(f"{PIECES}/{piece}/images/{image}.jpg").convert("RGB")).astype(int)
    rouge = im[..., 0] - im[..., 1:].min(axis=2) > 45
    g = im.mean(axis=2)
    g[rouge] = 255
    g = nd.gaussian_filter(g, 0.8)
    for rang, cadre in enumerate(cadres):
        ch = cadre[0].lstrip("=!")
        if cadre[0][0] == "!":
            continue
        x0, y0, x1, y1 = [round(v) for v in ((cadre[1] - dx) * k, (cadre[2] - dy) * k, (cadre[3] - dx) * k, (cadre[4] - dy) * k)]
        x0, y0 = max(x0, 0), max(y0, 0)
        crop = g[y0:y1, x0:x1]
        encre, papier = np.percentile(crop, 2), np.percentile(crop, 90)
        mask = g < (encre * 0.45 + papier * 0.55)
        if grille:
            mask = nd.binary_closing(sans_grille(mask), iterations=2)
        m = 60  # on regarde autour du cadre pour ne pas couper un trait qui en sort
        Y0, X0 = max(y0 - m, 0), max(x0 - m, 0)
        win = mask[Y0:y1 + m, X0:x1 + m]
        inside = np.zeros_like(win)
        inside[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = True
        for a, b, c, d, quoi, r in sauf:
            if (cadre[0], rang) != (quoi, r):
                continue
            inside[round((b - dy) * k) - Y0:round((d - dy) * k) - Y0, round((a - dx) * k) - X0:round((c - dx) * k) - X0] = False
        lab, n = nd.label(win, np.ones((3, 3)))
        aire = np.bincount(lab.ravel(), minlength=n + 1)
        dans = np.bincount(lab[inside], minlength=n + 1)
        keep = np.zeros_like(win)
        for i in range(1, n + 1):
            if aire[i] < 90:
                continue
            part = dans[i] / aire[i]
            if part >= 0.8:
                keep |= lab == i
            elif part > 0.2 and dans[i] > 1500:
                keep |= (lab == i) & inside
                print("coupé au cadre :", ch, piece, image, round(part, 2), file=sys.stderr)
        yy, xx = np.nonzero(keep)
        keep = keep[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
        h, w = keep.shape
        f = 500 / max(h, w)
        petit = np.asarray(Image.fromarray((keep * 255).astype("uint8")).resize((max(1, round(w * f)), max(1, round(h * f))), Image.LANCZOS)) > 127
        out.append({"id": f"{piece}-{image}-{int(X0 + xx.min())}-{int(Y0 + yy.min())}", "character": ch, "regular": cadre[0][0] == "=", "piece": piece, "image": f"{image}.jpg",
            "box": [int(X0 + xx.min()), int(Y0 + yy.min()), int(w), int(h)], "width": petit.shape[1], "height": petit.shape[0], "path": trace(petit), "_forme": _carre(keep)})
    return out


if __name__ == "__main__":
    # une feuille par tâche, quatre à la fois
    with Pool(4) as pool:
        out = [o for sheet in pool.map(relever, S, chunksize=1) for o in sheet]
    formes = [o.pop("_forme") for o in out]
    pire = max(((a & b).sum() / (a | b).sum(), out[i]["id"], out[j]["id"]) for i, a in enumerate(formes) for j, b in enumerate(formes[:i]))
    print("paire la plus ressemblante (1 = identique) :", round(float(pire[0]), 2), *pire[1:])
    assert pire[0] < 0.85, "deux relevés de la même écriture"
    print("libres :", dict(Counter(o["character"] for o in out if not o["regular"])), sum(not o["regular"] for o in out))
    # le modèle : la régulière de TW-Kai, comme zheng.svg
    font = TTFont("../bei-shan-lin-shui/packages/grilles/fonts/TW-Kai-98_1.ttf")
    glyphs, cmap, em, models = font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm, {}
    for ch in "龍騰躍虎流":
        pen = SVGPathPen(glyphs, lambda v: str(round(v)))
        k = 1000 / em
        glyphs[cmap[ord(ch)]].draw(TransformPen(pen, (k, 0, 0, -k, 0, 1000 * font["hhea"].ascent / (font["hhea"].ascent - font["hhea"].descent))))
        models[ch] = pen.getCommands()
    json.dump(models, open("src/models.json", "w"), ensure_ascii=False, indent=1)
    json.dump(out, open(OUT, "w"), ensure_ascii=False, indent=1)
    print(len(out), dict(Counter(o["character"] for o in out)), sum(len(o["path"]) for o in out) // 1000, "Ko")
