"""Собирает src/ в один файл index.html. Запуск: python3 build.py"""
import base64
import hashlib
import json
from pathlib import Path

src = Path(__file__).parent / "src"
memes = json.loads((src / "memes.json").read_text("utf-8"))
base = [f"{kind}:{name}" for kind, names in memes.items() for name in names.split()]
cards = [c.strip() for c in (src / "cards.txt").read_text("utf-8").splitlines() if c.strip()]
html = (src / "index.src.html").read_text("utf-8")
data = lambda f, t: f"data:{t};base64," + base64.b64encode((src / f).read_bytes()).decode()
for mark, value in {
    "/*NAMES*/{}": json.dumps(json.loads((src / "names.json").read_text("utf-8")), ensure_ascii=False),
    "/*W1*/": data("w1.webp", "image/webp"),
    "/*W2*/": data("w2.webp", "image/webp"),
    "/*FONTS*/": (src / "fonts.css").read_text("utf-8"),
    "/*BASE*/[]": json.dumps(base),
    "/*AVS*/[]": json.dumps(json.loads((src / "avatars.json").read_text("utf-8"))),
    "/*CARDS*/[]": json.dumps(cards, ensure_ascii=False),
}.items():
    html = html.replace(mark, value)
ver = hashlib.sha256(html.encode()).hexdigest()[:8]
html = html.replace("/*VER*/", ver)
(src.parent / "version.txt").write_text(ver)
(src.parent / "index.html").write_text(html, "utf-8")
print(f"Готово: {len(base)} мемов, {len(cards)} ситуаций")
