"""Relève cinq des six 道 de src/assets/styles sur les recadrages de scripts/dao ; le sigillaire est déjà un tracé.

Un seuil et un contour (potrace) : rien n'est redessiné, redressé ni déformé. Les sources sont dans le README.

  uv run --with pillow,numpy,scipy,potracer scripts/styles.py [dossier des planches de contrôle]
"""
import sys
from multiprocessing import Pool
import numpy as np
import potrace
from PIL import Image, ImageDraw
from scipy import ndimage as nd

# Les cinq premiers occupent la même surface, au milieu d'un même carré : à hauteur égale, les scribes, plus
# larges que hauts, déborderaient de leur case. Le sixième sort du quadrillage, son cadre suit l'encre.
SURFACE, CARRE = 1000, 1200
ROUGE = 18  # l'écart du rouge au vert, au-delà duquel c'est du crayon

# fichier, agrandissement avant le seuil, flou, seuil (0 = encre, 1 = papier), plus petite tache gardée
# (en part de l'encre), zones à exclure (polygones, au pixel du recadrage)
SOURCES = {
    # petit caractère : on l'agrandit avant le seuil, pour garder le bord du pinceau
    "li": ("li.png", 6, 1.4, 0.6, 0.005, []),
    # le cadre au crayon, qui touche les deux bouts du 辶
    "zheng": ("zheng.jpg", 1, 1.2, 0.55, 0.01, [
        [(0, 0), (28, 0), (28, 953), (18, 958), (18, 1270), (0, 1270)],
        [(0, 968), (22, 976), (34, 1006), (700, 1270), (0, 1270)],
        [(1075, 0), (1160, 0), (1160, 1212), (1140, 1208), (1110, 1193), (1085, 1178), (1075, 1165)],
        [(1080, 1270), (1080, 1228), (1110, 1221), (1160, 1218), (1160, 1270)]]),
    "xing": ("xing.jpg", 1, 1.2, 0.55, 0.01, []),
    "cao": ("cao.jpg", 1, 1.2, 0.55, 0.01, []),
    # seuil plus haut, pour les bouts de traits où l'encre pâlit ; une fibre du papier à écarter
    "ziyou": ("ziyou.jpg", 1, 1.5, 0.66, 0.01, [
        [(643, 393), (650, 391), (653, 395), (651, 410), (643, 410)]]),
}


def masque(nom):
    fichier, k, flou, seuil, tache, exclus = SOURCES[nom]
    image = Image.open(f"scripts/dao/{fichier}").convert("RGB")
    grand = image.resize((image.width * k, image.height * k), Image.LANCZOS)
    rvb = np.asarray(grand).astype(float)
    # le crayon rouge n'est pas de l'encre ; le papier est mesuré autour de chaque point, sinon le bout
    # pâle des traits se perd dans l'ombre de la photo
    gris = nd.gaussian_filter(rvb.max(axis=2), flou * k)
    fond = nd.gaussian_filter(nd.percentile_filter(gris[::8, ::8], 85, size=45), 4)
    fond = nd.zoom(fond, [a / b for a, b in zip(gris.shape, fond.shape)], order=1)
    rapport = gris / fond
    encre = np.percentile(rapport, 2)
    rouge = nd.gaussian_filter(rvb[..., 0] - rvb[..., 1], flou * k) > ROUGE
    forme = (rapport < encre + (1 - encre) * seuil) & ~rouge
    if exclus:
        cache = Image.new("1", grand.size)
        for polygone in exclus:
            ImageDraw.Draw(cache).polygon([(x * k, y * k) for x, y in polygone], fill=1)
        forme &= ~np.asarray(cache)
    taches, n = nd.label(forme, np.ones((3, 3)))
    aires = np.bincount(taches.ravel(), minlength=n + 1)
    aires[0] = 0
    return rvb, np.isin(taches, np.flatnonzero(aires > tache * aires.sum()))


def tracer(nom, forme):
    y, x = np.nonzero(forme)
    forme = forme[y.min():y.max() + 1, x.min():x.max() + 1]
    f = SURFACE / forme.size ** 0.5
    haut, large = (round(v * f) for v in forme.shape)
    dx, dy = (0, 0) if nom == "ziyou" else ((CARRE - large) / 2, (CARRE - haut) / 2)
    p = lambda q: f"{q.x * f + dx:.0f} {q.y * f + dy:.0f}"
    d = []
    for c in potrace.Bitmap(~forme).trace(turdsize=forme.size // 20000, alphamax=1.0, opttolerance=0.6):
        d.append(f"M{p(c.start_point)}")
        for s in c.segments:
            d.append(f"L{p(s.c)}L{p(s.end_point)}" if s.is_corner else f"C{p(s.c1)} {p(s.c2)} {p(s.end_point)}")
        d.append("Z")
    return f"{large} {haut}" if nom == "ziyou" else f"{CARRE} {CARRE}", "".join(d)


def relever(nom):
    rvb, forme = masque(nom)
    cadre, d = tracer(nom, forme)
    with open(f"src/assets/styles/{nom}.svg", "w") as sortie:
        sortie.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {cadre}" fill="currentColor">\n'
                     f'  <path fill-rule="evenodd" d="{d}"/>\n</svg>\n')
    if len(sys.argv) > 1:
        bord = forme ^ nd.binary_erosion(forme, iterations=2)
        controle = rvb.copy()
        controle[bord] = (255, 0, 0)
        planche = np.hstack([rvb, controle, np.repeat(np.where(forme, 20, 250)[..., None], 3, axis=2)])
        Image.fromarray(planche.astype("uint8")).save(f"{sys.argv[1]}/controle_{nom}.png")
    return nom, cadre, d.count("M"), len(d)


if __name__ == "__main__":
    with Pool(3) as pool:
        for nom, cadre, contours, octets in pool.imap(relever, SOURCES):
            print(f"{nom} : {cadre}, {contours} contours, {octets} octets")
