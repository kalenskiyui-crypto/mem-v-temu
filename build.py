"""Собирает src/ в один файл index.html. Запуск: python3 build.py"""
import hashlib
import json
from pathlib import Path

src = Path(__file__).parent / "src"
memes = json.loads((src / "memes.json").read_text("utf-8"))
base = [f"{kind}:{name}" for kind, names in memes.items() for name in names.split()]
cards = [c.strip() for c in (src / "cards.txt").read_text("utf-8").splitlines() if c.strip()]
html = (src / "index.src.html").read_text("utf-8")
for mark, value in {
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
