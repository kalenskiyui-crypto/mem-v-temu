"""Собирает src/ в один файл index.html. Запуск: python3 build.py"""
import base64
import hashlib
import json
from pathlib import Path
import re

import samsung

src = Path(__file__).parent / "src"
memes = json.loads((src / "memes.json").read_text("utf-8"))
base = [f"{kind}:{name}" for kind, names in memes.items() for name in names.split()]
# вопросы: в каждом файле одна тема, в строке три языка через " | "
THEMES = ["general", "it", "design", "marketing", "office", "sales", "logistics", "finance", "engineering", "science", "study", "medicine", "games"]
cards, themes = {"ru": [], "uk": [], "en": []}, []
for theme in THEMES:
    rows = [l.split(" | ") for l in (src / "cards" / f"{theme}.txt").read_text("utf-8").splitlines() if l.strip()]
    assert all(len(r) == 3 for r in rows), f"{theme}.txt: в каждой строке должно быть три языка"
    themes.append([theme, len(cards["ru"]), len(rows)])
    for lang, texts in zip(cards, zip(*rows)):
        cards[lang] += [t.strip() for t in texts]
assert len(set(cards["ru"])) == len(cards["ru"]), "Есть одинаковые вопросы"
html = (src / "index.src.html").read_text("utf-8")
data = lambda f, t: f"data:{t};base64," + base64.b64encode((src / f).read_bytes()).decode()
sm_js = (src / "sm.js").read_text("utf-8").replace("SMW", "'" + data("w2.webp", "image/webp") + "'")
fonts = (src / "fonts.css").read_text("utf-8")
styles = "\n".join(re.findall(r"<style>(.*?)</style>", html, re.S)).replace("/*FONTS*/", "")
sm_css = samsung.fonts(fonts) + "\n" + samsung.css(styles) + "\n" + (src / "sm.extra.css").read_text("utf-8")
for mark, value in {
    "/*SMJS*/": sm_js,
    "/*ROAD*/": (src / "road.js").read_text("utf-8"),
    "/*ROADUI*/": (src / "road.ui.js").read_text("utf-8"),
    "/*ENVJ*/{}": (src / "env.json").read_text("utf-8"),
    "/*ENV*/''": "'" + data("env.webp", "image/webp") + "'",
    "/*RSP*/": data("road.webp", "image/webp"),
    "/*RIT*/": data("items.webp", "image/webp"),
    "/*WIN*/": data("win.webp", "image/webp"),
    "/*ELV*/": data("elves.webp", "image/webp"),
    "/*NAMES*/{}": json.dumps(json.loads((src / "names.json").read_text("utf-8")), ensure_ascii=False),
    "/*GR*/": data("grass.webp", "image/webp"),
    "/*SL*/": data("slot.webp", "image/webp"),
    "/*W2*/": data("w2.webp", "image/webp"),
    "/*FONTS*/": fonts,
    "/*BASE*/[]": json.dumps(base),
    "/*AVI*/": data("avatars.webp", "image/webp"),
    "/*UI*/{}": json.dumps(json.loads((src / "ui.json").read_text("utf-8")), ensure_ascii=False),
    "/*CARDS*/[]": json.dumps(cards, ensure_ascii=False),
    "/*THEMES*/[]": json.dumps(themes),
}.items():
    html = html.replace(mark, value)
ver = hashlib.sha256((html + sm_css).encode()).hexdigest()[:8]
html = html.replace("/*VER*/", ver)
(src.parent / "sm.css").write_text(sm_css, "utf-8")
(src.parent / "version.txt").write_text(ver)
(src.parent / "index.html").write_text(html, "utf-8")
print(f"Готово: {len(base)} мемов, {len(cards['ru'])} вопросов")
