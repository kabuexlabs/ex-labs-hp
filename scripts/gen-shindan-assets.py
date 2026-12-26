#!/usr/bin/env python3
"""物語診断（/sunshine/shindan/）で使う素材を、支給の画像から切り抜いて作る。

2026-12-26 ユーザー指示「謎のクラゲとか月とかいらないから、これら（支給の3点）から素材を切り抜くか転用するかしてほしい」。
自作の図形（SVG のクラゲ・月）は使わず、次の3点から切り抜く。元の画像は大きいのでリポジトリには置かない（Drive／支給データから）。

  python3 scripts/gen-shindan-assets.py <2人の写真 LP.png> <キービジュアル.jpg> <Xヘッダー.jpg>

作るもの（public/assets/gensou2/shindan/）
  jf-1.webp 〜 jf-8.webp : クラゲ（2人の写真の水槽から1体ずつ。背景の青を抜いた透過画像）
  hero.webp              : はじめの画面の絵（キービジュアルから、月・題字・2人のうしろ姿の範囲。下を透かす）
  moon.webp              : 月（キービジュアルの右上。元の絵で上が切れているので、画面の端から出す形で使う）
  scripts/shindan-src/og-bg.jpg : 共有用の画像（OGP）の背景（Xヘッダー。scripts/gen-shindan-ogp.mjs が読む）

切り抜く位置は下の JELLY・HERO・MOON。元の画像の大きさ：LP.png 2719×3344、キービジュアル 2055×2576、Xヘッダー 1500×500。
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/assets/gensou2/shindan'
SRC_OUT = ROOT / 'scripts/shindan-src'

# クラゲ：LP.png の中の範囲（左, 上, 右, 下）と、書き出す長辺の大きさ
# keep は「この楕円の外は消す」（となりのクラゲや人物の髪が入るものだけ指定。中心x, 中心y, 横の半径, 縦の半径）
JELLY = [
    ('jf-1', (2150, 285, 2500, 620), 340, None),   # 右上の、4つの輪がはっきり見える1体
    ('jf-2', (1235, 205, 1560, 410), 300, None),   # 上の、横に広いかさ
    ('jf-3', (170, 30, 420, 270), 260, (288, 152, 100, 98)),      # 左上の輪のある1体
    ('jf-4', (1880, 300, 2170, 560), 280, (2022, 434, 116, 106)), # 右上の、白いかさの1体
    ('jf-5', (1790, 1160, 2210, 1540), 380, (1985, 1350, 172, 146)),  # 中央右の大きく明るい1体
    ('jf-6', (1690, 2080, 1910, 2300), 240, (1800, 2188, 96, 92)),  # 右下の輪のある1体
    ('jf-7', (1745, 520, 1970, 770), 240, None),   # 触手の見える1体
    ('jf-8', (270, 660, 445, 825), 190, None),     # 左の小さい1体
]
# はじめの画面の絵：キービジュアルの範囲（左, 上, 右, 下）
HERO = (400, 0, 1850, 1990)
# 月：キービジュアルの範囲（左, 上, 右, 下）。円の中心と半径（元の画像の座標）
MOON = (1313, 0, 1764, 280)
MOON_C = (1534, 64, 184)


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def keep_center_blob(mask):
    """mask（真偽）のうち、中央にいちばん近いかたまりだけを残す。"""
    h, w = mask.shape
    lab = np.zeros((h, w), np.int32)
    best, best_d, n = 0, 1e18, 0
    cy, cx = h / 2, w / 2
    for y0 in range(h):
        for x0 in np.nonzero(mask[y0])[0]:
            if lab[y0, x0]:
                continue
            n += 1
            st = [(y0, x0)]
            lab[y0, x0] = n
            ys, xs = [], []
            while st:
                y, x = st.pop()
                ys.append(y)
                xs.append(x)
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not lab[ny, nx]:
                        lab[ny, nx] = n
                        st.append((ny, nx))
            if len(ys) < 40:
                continue
            # 中央からの距離（大きいかたまりを少し優先）
            d = ((np.mean(ys) - cy) ** 2 + (np.mean(xs) - cx) ** 2) / (len(ys) ** 0.5)
            if d < best_d:
                best, best_d = n, d
    return lab == best


def cut_jelly(rgb, box, size, keep=None):
    x0, y0, x1, y1 = box
    c = rgb[y0:y1, x0:x1].astype(np.float32)
    h, w = c.shape[:2]
    # 背景の色：ふちの帯の中央値から、左右・上下になめらかにつなぐ
    b = max(6, min(h, w) // 14)
    L, R = np.median(c[:, :b].reshape(-1, 3), 0), np.median(c[:, -b:].reshape(-1, 3), 0)
    T, B = np.median(c[:b].reshape(-1, 3), 0), np.median(c[-b:].reshape(-1, 3), 0)
    # 4辺のうち、ほかと大きく違う辺（人物の髪などが入った辺）は、全体の中央値に置き換える
    M = np.median(np.stack([L, R, T, B]), 0)
    L, R, T, B = [v if abs(v.sum() - M.sum()) < 60 else M for v in (L, R, T, B)]
    gx = np.linspace(0, 1, w)[None, :, None]
    gy = np.linspace(0, 1, h)[:, None, None]
    bg = ((L * (1 - gx) + R * gx) + (T * (1 - gy) + B * gy)) / 2
    # 背景より明るくなった分だけを「クラゲの光」として残す（暗い青の地は透ける。明るい地に置いても黒ずまない）
    d = np.clip(c - bg - 7, 0, 255)
    m = d.max(axis=2)
    a = np.clip(m / 175, 0, 1) ** 0.9
    # 中央の1体だけを残す（まわりのクラゲを消す）
    if keep:
        kx, ky, rx, ry = keep
        yy, xx = np.mgrid[0:h, 0:w]
        a = a * (1 - smooth(np.hypot((xx - (kx - x0)) / rx, (yy - (ky - y0)) / ry), 0.82, 1.06))
    q = 3
    small = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((w // q, h // q), Image.BOX)) > 30
    blob = keep_center_blob(small)
    bm = Image.fromarray((blob * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    bm = bm.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(6))
    a = a * (np.asarray(bm).astype(np.float32) / 255)
    # 色：はっきり写っている所は元の色、淡い所は少し明るく寄せる
    fg = np.clip(c + (c - bg) * (1 - a[..., None]) * 0.8, 0, 255)
    out = np.dstack([fg, a * 255]).astype(np.uint8)
    im = Image.fromarray(out, 'RGBA')
    # 中身のある範囲で切り直す
    bb = Image.fromarray((a * 255).astype(np.uint8)).point(lambda v: 255 if v > 10 else 0).getbbox()
    if bb:
        pad = 8
        bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(w, bb[2] + pad), min(h, bb[3] + pad))
        im = im.crop(bb)
    im.thumbnail((size, size), Image.LANCZOS)
    return im


def fade_edges(im, left=0.0, right=0.0, top=0.0, bottom=0.0):
    w, h = im.size
    ax = np.ones(w, np.float32)
    ay = np.ones(h, np.float32)
    if left:
        n = int(w * left); ax[:n] = smooth(np.arange(n), 0, n)
    if right:
        n = int(w * right); ax[-n:] = smooth(np.arange(n)[::-1], 0, n)
    if top:
        n = int(h * top); ay[:n] = smooth(np.arange(n), 0, n)
    if bottom:
        n = int(h * bottom); ay[-n:] = smooth(np.arange(n)[::-1], 0, n)
    a = (ay[:, None] * ax[None, :] * 255).astype(np.uint8)
    out = im.convert('RGBA')
    out.putalpha(Image.fromarray(a, 'L'))
    return out


def main():
    if len(sys.argv) < 4:
        print(__doc__)
        sys.exit(1)
    lp_path, kv_path, xh_path = sys.argv[1:4]
    OUT.mkdir(parents=True, exist_ok=True)
    SRC_OUT.mkdir(parents=True, exist_ok=True)

    # クラゲ（LP.png は上下が透けているが、色は残っているので色だけを使う）
    lp = np.asarray(Image.open(lp_path).convert('RGB'))
    for name, box, size, keep in JELLY:
        im = cut_jelly(lp, box, size, keep)
        im.save(OUT / f'{name}.webp', quality=78, method=6)
        print(name, im.size, (OUT / f'{name}.webp').stat().st_size)

    kv = Image.open(kv_path).convert('RGB')
    # はじめの画面の絵
    hero = kv.crop(HERO)
    hero = hero.resize((1100, round(1100 * hero.height / hero.width)), Image.LANCZOS)
    hero = fade_edges(hero, bottom=0.24)
    hero.save(OUT / 'hero.webp', quality=80, method=6)
    print('hero', hero.size, (OUT / 'hero.webp').stat().st_size)

    # 月（円の外を透かす。ふちは少しぼかす）
    mx0, my0, mx1, my1 = MOON
    m = kv.crop(MOON)
    yy, xx = np.mgrid[my0:my1, mx0:mx1]
    r = np.hypot(xx - MOON_C[0], yy - MOON_C[1])
    a = 1 - smooth(r, MOON_C[2] - 5, MOON_C[2] + 1)
    mo = m.convert('RGBA')
    mo.putalpha(Image.fromarray((a * 255).astype(np.uint8), 'L'))
    mo.save(OUT / 'moon.webp', quality=86, method=6)
    print('moon', mo.size, (OUT / 'moon.webp').stat().st_size)

    # 共有用の画像の背景（Xヘッダーを 1200×630 に。題字が左寄りに来る位置）
    xh = Image.open(xh_path).convert('RGB')
    s = 630 / xh.height
    big = xh.resize((round(xh.width * s), 630), Image.LANCZOS)
    left = round(750 * s) - 345
    og = big.crop((left, 0, left + 1200, 630))
    og.save(SRC_OUT / 'og-bg.jpg', quality=90)
    print('og-bg', og.size)


if __name__ == '__main__':
    main()
