"""Предметы и эльфы для Bad Good Elf: из листов art/elf в src/items.webp и src/elves.webp."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from eyes import fix
R = Path(__file__).parent; S = 320; C = 256
im = Image.open(R / "elf/items.jpg").convert("RGB")
# сундуки отдельным листом 2x2, вид спереди
ch = fix("chests", Image.open(R / "elf/chests.jpg"))
# дом, сундук, золото, жаба, лопата, ключ, огонь, лупа, новая лопата
SIZE = [.98, .9, .98, .98, .92, .92, .96, .92, .92]
out = Image.new("RGBA", (C * 9, C))
for i in range(9):
    x, y = i % 3, i // 3
    q = {1: (22, 22), 2: (482, 22), 3: (22, 482)}.get(i)
    a = np.asarray(ch.crop((*q, q[0] + 450, q[1] + 450)) if q else im.crop((x * S + 3, y * S + 3, x * S + S - 3, y * S + S - 3))).astype(float)
    m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    core = m > (60 if i == 5 else 125)
    near = np.asarray(Image.fromarray((core * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7))) > 0
    bg = np.median(a[core], axis=0); mb = np.median(m[core])
    al = np.where(core, 0, np.where(near, 1 - np.clip((m - 12) / (mb * .72 - 12), 0, 1), 1))
    k = np.clip(al, .2, 1)[..., None]
    c = np.clip(np.where(near[..., None], (a - (1 - k) * bg) / k, a), 0, 255)
    # убираем остаток розового по контуру
    ex = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 14, 0, None) * near
    c[..., 0] -= ex; c[..., 2] -= ex
    t = Image.fromarray(np.dstack([c, al * 255]).astype("uint8"), "RGBA")
    t = t.crop(Image.fromarray(((al > .3) * 255).astype("uint8")).getbbox())
    f = C * .98 / 386 if q else C * SIZE[i] / max(t.size); t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS)
    out.alpha_composite(t, (i * C + (C - t.width) // 2, (C - t.height) // 2))
out.save(R.parent / "src/items.webp", quality=84, method=6)
from PIL import ImageDraw
e = fix("elves", Image.open(R / "elf/elves.jpg")); o = Image.new("RGB", (S * 3, S * 3))
for i in range(9):
    x, y = i % 3, i // 3
    t = e.crop((x * S + 3, y * S + 3, x * S + S - 3, y * S + S - 3)).resize((S, S), Image.LANCZOS)
    if x != 1 and y != 1:
        gx, sx = (0, 1) if x == 0 else (S - 1, -1); gy, sy = (0, 1) if y == 0 else (S - 1, -1)
        for p in range(26):
            for q in range(26):
                if (26 - p) ** 2 + (26 - q) ** 2 > 400: t.putpixel((gx + sx * p, gy + sy * q), t.getpixel((gx + sx * 3 if q > 20 else gx + sx * 30, gy + sy * (q if q > 20 else 3))))
    o.paste(t, (x * S, y * S))
o.save(R.parent / "src/elves.webp", quality=80, method=6)
b = Image.new("RGBA", (C * 9, C * 2), (92, 150, 70, 255)); b.paste((40, 30, 50, 255), (0, C, C * 9, C * 2)); b.alpha_composite(out); b.alpha_composite(out, (0, C)); b.resize((1500, 334)).save("/tmp/items.png"); o.save("/tmp/elves.png")
