"""
Découpe du laurier pour l'ouverture (à relancer seulement si static/splash/laurier.webp change).

Entrée : static/splash/laurier.webp (calque du laurier seul, 1600 × 908, même cadrage que hm/typographie).
Sorties :
  static/splash/tige.webp      la tige « redressée » : bande de pixels prélevée le long de sa ligne centrale
                               (épaisseur variable conservée, dorure et relief d'origine)
  static/splash/feuilles.webp  atlas des feuilles, chacune isolée, pivotée pour que son axe soit horizontal,
                               base (attache) à gauche
  static/splash/laurier.json   ligne centrale au repos (64 points, longueur constante), et pour chaque feuille :
                               attache en longueur normalisée, angle de repos, position dans l'atlas

La ligne centrale est tracée à la main (points relevés sur l'image) puis lissée et rééchantillonnée.
Usage : python3 tools/laurier-decoupe.py
"""
import json
import math
import pathlib

import cv2
import numpy as np
from scipy.interpolate import splev, splprep

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "static/splash/laurier.webp"
OUT = ROOT / "static/splash"

# Ligne centrale de la tige, de la queue (sous le H) à la pointe (base de la feuille du haut), en pixels
STEM = [(312, 404), (345, 368), (385, 330), (430, 300), (480, 278), (540, 262), (600, 253), (660, 256),
        (700, 264), (750, 283), (800, 305), (850, 322), (900, 330), (950, 330), (1000, 325), (1050, 313),
        (1100, 297), (1140, 273), (1173, 247), (1200, 220), (1214, 190), (1221, 158)]
N = 64            # points de la ligne centrale (segments de longueur égale)
HALF = 15         # demi-épaisseur de la bande prélevée pour la tige (px)
CUT = 9           # bande fine qui sépare les feuilles de la tige

img = cv2.imread(str(SRC), cv2.IMREAD_UNCHANGED)  # BGRA
H, W = img.shape[:2]
alpha = img[:, :, 3]

# 1. Ligne centrale lisse, échantillonnage dense puis à pas constant
pts = np.array(STEM, float).T
tck, _ = splprep(pts, s=len(STEM) * 2.0, k=3)
dense = np.array(splev(np.linspace(0, 1, 4000), tck)).T
seg = np.hypot(*np.diff(dense, axis=0).T)
cum = np.concatenate([[0], np.cumsum(seg)])
L = float(cum[-1])


def at(u):
    """point et angle (repère image, y vers le bas) à l'abscisse curviligne u (px)."""
    i = int(np.clip(np.searchsorted(cum, u) - 1, 0, len(dense) - 2))
    k = (u - cum[i]) / max(seg[i], 1e-9)
    p = dense[i] + (dense[i + 1] - dense[i]) * k
    d = dense[i + 1] - dense[i]
    return p, math.atan2(d[1], d[0])



def analyse(dense):
    """distance à la ligne centrale, composantes « feuilles » (bande fine retirée)."""
    line = np.zeros((H, W), np.uint8)
    cv2.polylines(line, [dense.round().astype(np.int32).reshape(-1, 1, 2)], False, 255, 1)
    dist = cv2.distanceTransform(255 - line, cv2.DIST_L2, 5)
    cut = mask.copy()
    cut[dist <= CUT] = 0
    n, lab, stats, _ = cv2.connectedComponentsWithStats(cut, 8)
    ids = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 300 and dist[lab == i].max() > 22]
    return dist, lab, ids


mask = (alpha > 8).astype(np.uint8)
# 2. Recalage de la ligne centrale sur le milieu réel de la tige (2 passes) : le long de chaque normale,
#    barycentre de la matière qui n'appartient pas à une feuille
for _ in range(3):
    dist, lab, leaf_ids = analyse(dense)
    stem_alpha = alpha.astype(float) * (~np.isin(lab, leaf_ids))
    snapped = []
    for u in np.linspace(0, L, 60):
        p, a = at(u)
        nx, ny = -math.sin(a), math.cos(a)
        offs = np.arange(-12, 12.5, 0.5)
        xs = np.clip((p[0] + nx * offs).round().astype(int), 0, W - 1)
        ys = np.clip((p[1] + ny * offs).round().astype(int), 0, H - 1)
        w = stem_alpha[ys, xs]
        o = (w * offs).sum() / w.sum() if w.sum() > 50 else 0.0
        snapped.append((p[0] + nx * o, p[1] + ny * o))
    sp = np.array(snapped).T
    tck, _ = splprep(sp, s=len(snapped) * 1.5, k=3)
    dense = np.array(splev(np.linspace(0, 1, 4000), tck)).T
    seg = np.hypot(*np.diff(dense, axis=0).T)
    cum = np.concatenate([[0], np.cumsum(seg)])
    L = float(cum[-1])
rest = [at(L * i / (N - 1))[0].round(2).tolist() for i in range(N)]

# 3. Feuilles (et petites branches secondaires) : composantes de la matière une fois la bande fine retirée
dist, lab, leaf_ids = analyse(dense)
leafmask = np.isin(lab, leaf_ids)

# 4. Tige redressée : on prélève la bande ±HALF le long de la ligne centrale, sans les pixels des feuilles
stem_img = img.copy()
stem_img[leafmask] = 0
Lpx = int(math.ceil(L))
mapx = np.zeros((2 * HALF, Lpx), np.float32)
mapy = np.zeros((2 * HALF, Lpx), np.float32)
for u in range(Lpx):
    p, a = at(u)
    nx, ny = -math.sin(a), math.cos(a)
    for v in range(2 * HALF):
        o = v - HALF + 0.5
        mapx[v, u] = p[0] + nx * o
        mapy[v, u] = p[1] + ny * o
strip = cv2.remap(stem_img, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
cv2.imwrite(str(OUT / "tige.webp"), strip, [cv2.IMWRITE_WEBP_QUALITY, 92])

# 5. Chaque feuille : attache = pixel le plus proche de la tige ; axe = attache → pixel le plus éloigné
#    On pivote la feuille pour que l'axe soit horizontal, attache à gauche, puis on range dans un atlas.
nearest_u = {}
dd = dense.round().astype(int)
leaves, crops = [], []
for i in leaf_ids:
    ys, xs = np.nonzero(lab == i)
    j = int(np.argmin(dist[ys, xs]))
    bx, by = xs[j], ys[j]
    k = int(np.argmin(np.hypot(dense[:, 0] - bx, dense[:, 1] - by)))
    u = float(cum[k])
    base, ang_stem = at(u)
    far = int(np.argmax(np.hypot(xs - base[0], ys - base[1])))
    axis = math.atan2(ys[far] - base[1], xs[far] - base[0])
    length = math.hypot(xs[far] - base[0], ys[far] - base[1])
    # isole la feuille (alpha de la composante, légèrement dilatée pour garder l'anticrénelage du bord)
    m = (lab == i).astype(np.uint8) * 255
    m = cv2.dilate(m, np.ones((3, 3), np.uint8))
    one = img.copy()
    one[:, :, 3] = np.minimum(one[:, :, 3], m)
    one[m == 0] = 0
    # rotation autour de l'attache : axe → horizontal
    pad = 6
    half_w = int(max(np.hypot(xs - base[0], ys - base[1]).max(), 10)) + pad
    M = cv2.getRotationMatrix2D((float(base[0]), float(base[1])), math.degrees(axis), 1.0)
    M[0, 2] += -base[0] + pad
    M[1, 2] += -base[1] + half_w
    rot = cv2.warpAffine(one, M, (int(length) + 2 * pad, 2 * half_w), flags=cv2.INTER_LINEAR, borderValue=0)
    a = rot[:, :, 3]
    rows = np.nonzero(a.max(axis=1) > 0)[0]
    y0, y1 = max(rows.min() - 2, 0), min(rows.max() + 3, rot.shape[0])
    rot = rot[y0:y1]
    crops.append(rot)
    leaves.append({"s": round(u / L, 5), "axis": round(axis, 5), "stem": round(ang_stem, 5),
                   "bx": int(pad), "by": int(half_w - y0), "w": int(rot.shape[1]), "h": int(rot.shape[0])})

# atlas en étagères
AW = 1024
x = y = row = 0
for lf, c in zip(leaves, crops):
    if x + c.shape[1] > AW:
        x, y, row = 0, y + row + 2, 0
    lf["ax"], lf["ay"] = int(x), int(y)
    x += c.shape[1] + 2
    row = max(row, c.shape[0])
atlas = np.zeros((y + row, AW, 4), np.uint8)
for lf, c in zip(leaves, crops):
    atlas[lf["ay"]:lf["ay"] + c.shape[0], lf["ax"]:lf["ax"] + c.shape[1]] = c
cv2.imwrite(str(OUT / "feuilles.webp"), atlas, [cv2.IMWRITE_WEBP_QUALITY, 92])

leaves.sort(key=lambda l: l["s"])
json.dump({"w": W, "h": H, "L": round(L, 2), "half": HALF, "rest": rest, "leaves": leaves},
          open(OUT / "laurier.json", "w"), separators=(",", ":"))
print(f"longueur {L:.0f} px, {len(leaves)} feuilles, atlas {atlas.shape[1]}×{atlas.shape[0]}, tige {strip.shape[1]}×{strip.shape[0]}")
