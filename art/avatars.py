"""Режет листы из Google Flow (art/avatars a-d, 3x3) и складывает 35 аватарок в src/avatars.webp (7x5). Ничего не дорисовывает."""
from pathlib import Path
from PIL import Image
R = Path(__file__).parent
PICK = "a0 c1 b4 a1 d3 b2 c0 a4 c4 b5 d0 c7 b1 d5 a3 c6 b3 d4 a6 b0 c5 d6 b7 c2 a5 d2 a8 c3 b8 d7 a2 d8 a7 c8 d1".split()
S, M = 320, 8
sheets = {k: Image.open(R / f"avatars/{k}.jpg").convert("RGB") for k in "abcd"}
out = Image.new("RGB", (S * 7, S * 5))
for i, p in enumerate(PICK):
    x, y = int(p[1]) % 3 * S, int(p[1]) // 3 * S
    out.paste(sheets[p[0]].crop((x + M, y + M, x + S - M, y + S - M)).resize((S, S), Image.LANCZOS), (i % 7 * S, i // 7 * S))
assert len(set(PICK)) == 35
out.save(R.parent / "src/avatars.webp", quality=82, method=6)
