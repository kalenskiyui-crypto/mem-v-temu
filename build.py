"""Собирает src/ в один файл index.html. Запуск: python3 build.py"""
import base64
import hashlib
import json
from pathlib import Path

src = Path(__file__).parent / "src"
memes = json.loads((src / "memes.json").read_text("utf-8"))
base = [f"{kind}:{name}" for kind, names in memes.items() for name in names.split()]
cards = {l: [c.strip() for c in (src / f"cards.{l}.txt").read_text("utf-8").splitlines() if c.strip()] for l in ("ru", "uk", "en")}
assert len({len(v) for v in cards.values()}) == 1, "В трёх файлах cards.*.txt должно быть поровну строк"
html = (src / "index.src.html").read_text("utf-8")
data = lambda f, t: f"data:{t};base64," + base64.b64encode((src / f).read_bytes()).decode()
for mark, value in {
    "/*ROAD*/": (src / "road.js").read_text("utf-8"),
    "/*ROADUI*/": (src / "road.ui.js").read_text("utf-8"),
    "/*ENVJ*/{}": (src / "env.json").read_text("utf-8"),
    "/*ENV*/''": "'" + data("env.webp", "image/webp") + "'",
    "/*RSP*/": data("road.webp", "image/webp"),
    "/*RIT*/": data("items.webp", "image/webp"),
    "/*ELV*/": data("elves.webp", "image/webp"),
    "/*NAMES*/{}": json.dumps(json.loads((src / "names.json").read_text("utf-8")), ensure_ascii=False),
    "/*GR*/": data("grass.webp", "image/webp"),
    "/*SL*/": data("slot.webp", "image/webp"),
    "/*W2*/": data("w2.webp", "image/webp"),
    "/*FONTS*/": (src / "fonts.css").read_text("utf-8"),
    "/*BASE*/[]": json.dumps(base),
    "/*AVI*/": data("avatars.webp", "image/webp"),
    "/*UI*/{}": json.dumps(json.loads((src / "ui.json").read_text("utf-8")), ensure_ascii=False),
    "/*CARDS*/[]": json.dumps(cards, ensure_ascii=False),
}.items():
    html = html.replace(mark, value)
ver = hashlib.sha256(html.encode()).hexdigest()[:8]
html = html.replace("/*VER*/", ver)
(src.parent / "version.txt").write_text(ver)
(src.parent / "index.html").write_text(html, "utf-8")
print(f"Готово: {len(base)} мемов, {len(cards['ru'])} ситуаций")
