"""Собирает src/avatars.webp (6x5) из листов 3x3 в art/avatars: a, b, c, d."""
from pathlib import Path
from PIL import Image, ImageDraw
from eyes import fix
R = Path(__file__).parent
PICK = "a0 b4 c1 b0 a4 c8 a1 b1 d4 a3 b8 c5 a7 b2 c4 d2 a2 b3 c6 a6 b5 c0 d7 a8 b7 c3 b6 a5 c2 d8".split()
S = 320
out = Image.new("RGB", (S * 6, S * 5))
sheets = {k: fix(k, Image.open(R / f"avatars/{k}.jpg")) for k in "abcd"}
for i, p in enumerate(PICK):
    n = int(p[1]); x, y = n % 3, n // 3
    t = sheets[p[0]].crop((x * S + 3, y * S + 3, x * S + S - 3, y * S + S - 3)).resize((S, S), Image.LANCZOS)
    d = ImageDraw.Draw(t)
    # у листа скруглены углы: закрашиваем их фоном плитки
    for cx, cy in ((0, 0), (2, 0), (0, 2), (2, 2)):
        if (x, y) == (cx, cy):
            gx, gy = (0 if cx == 0 else S - 1), (0 if cy == 0 else S - 1)
            sx, sy = (1 if cx == 0 else -1), (1 if cy == 0 else -1)
            for a in range(26):
                for b in range(26):
                    if (26 - a) ** 2 + (26 - b) ** 2 > 20 ** 2:
                        # берём цвет с той же строки чуть дальше от угла
                        t.putpixel((gx + sx * a, gy + sy * b), t.getpixel((gx + sx * 30, gy + sy * b)) if b > 2 or cy == 0 and False else t.getpixel((gx + sx * 30, gy + sy * 4)))
    out.paste(t, (i % 6 * S, i // 6 * S))
out.save(R.parent / "src/avatars.webp", quality=80, method=6)
print(len(PICK), len(set(PICK)))
