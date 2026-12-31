"""Эльфы-победители: из листов art/elf/win_good.png и win_bad.png (Google Flow, по два кадра) в src/win.webp.
Лист 6x3: добрые, потом злые. Ряды: 0 первый кадр, 1 второй, 2 (только добрые) второй кадр с подмигиванием."""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageFilter
R = Path(__file__).parent; S = 240; N = 404
out = Image.new("RGBA", (S * 6, S * 3)); X = {"good": [267, 799, 1332], "bad": [287, 800, 1311]}
EYE = [(313, 238), (846, 243), (1378, 229)]  # правый глаз добрых в первом кадре


def key(a):
    a = a.astype(float); m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    core = m > 120; bg = np.median(a[core], axis=0); mb = np.median(m[core])
    near = np.asarray(Image.fromarray((core * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7))) > 0; near |= m > 42
    al = np.where(core, 0, np.where(near, 1 - np.clip((m - 14) / (mb * .7 - 14), 0, 1), 1)); k = np.clip(al, .2, 1)[..., None]
    c = np.clip(np.where(near[..., None], (a - (1 - k) * bg) / k, a), 0, 255)
    ex = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 12, 0, None) * near; c[..., 0] -= ex; c[..., 2] -= ex
    return Image.fromarray(np.dstack([c, al * 255]).astype("uint8"), "RGBA").resize((S, S), Image.LANCZOS)


for side, n in enumerate(("good", "bad")):
    im = np.asarray(Image.open(R / f"elf/win_{n}.png").convert("RGB"))
    for i, cx in enumerate(X[n]):
        # голова второго кадра совмещается с первой по колпаку
        t = im[30:170, cx - 120:cx + 120]; q = im[440:640, cx - 145:cx + 145]
        _, sc, _, (dx, dy) = cv2.minMaxLoc(cv2.matchTemplate(q, t, cv2.TM_CCOEFF_NORMED)); ox, oy = dx - 25, 410 + dy
        bot = min(447, (874 if side == 0 else 898) - oy); y0, x0 = bot - N, cx - N // 2
        pad = np.pad(im, ((40, 0), (60, 60), (0, 0)), mode="edge")
        cut = lambda x, y: pad[y + 40:y + 40 + N, x + 60:x + 60 + N].copy()
        a, b = cut(x0, y0), cut(x0 + ox, y0 + oy); print(n, i, round(sc, 3), ox, oy, bot)
        fr = [a, b]
        if side == 0:
            ex, ey = EYE[i][0] - x0, EYE[i][1] - y0; yy, xx = np.mgrid[:N, :N]
            w = np.clip((1 - np.hypot((xx - ex) / 34, (yy - ey) / 32)) * 5, 0, 1)[..., None]
            fr = [a, (b * (1 - w) + a * w).astype("uint8"), b]
        for j, f in enumerate(fr): out.paste(key(f), ((side * 3 + i) * S, j * S))
out.save(R.parent / "src/win.webp", quality=74, alpha_quality=80, method=6)
bg = Image.new("RGBA", out.size, (92, 120, 160, 255)); bg.alpha_composite(out); bg.convert("RGB").save("/tmp/win.png")
