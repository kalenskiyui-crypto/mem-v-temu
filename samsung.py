"""Samsung Internet в тёмной теме сам перекрашивает сайт, и запретить это сайт не может.
Проверено на телефоне: не трогает он то, что нарисовано через paint() и canvas, цвета внутри шрифта (COLR) и CSS-фильтры.
Здесь из обычных стилей собирается второй набор sm.css, где те же цвета сделаны именно так. Подключается только в Samsung Internet."""
import base64
import io
import re

from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.ttLib import TTFont

INK = "#2B1D2E"


def rgb(h):
    h = h.lstrip("#")
    h = "".join(c * 2 for c in h) if len(h) < 5 else h
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


def rules(css, media=""):
    """(условие @media, селектор, [(свойство, значение)]) по порядку"""
    i = 0
    while (j := css.find("{", i)) >= 0:
        head, depth, k = css[i:j].strip(), 1, j + 1
        while depth:
            depth += {"{": 1, "}": -1}.get(css[k], 0)
            k += 1
        body = css[j + 1:k - 1]
        i = k
        if head.startswith("@media"):
            yield from rules(body, head)
        elif not head.startswith("@"):
            yield media, head, [tuple(x.strip() for x in d.split(":", 1)) for d in re.split(r";(?![^(]*\))", body) if ":" in d]


def split(sel):
    return [s.strip() for s in re.split(r",(?![^(]*\))", sel)]


COLOR = re.compile(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|var\(--\w+(?:,[^()]*)?\)|\btransparent\b|\bnone\b|\bcurrentColor\b")


def css(source):
    source = re.sub(r"/\*(?![A-Z0-9]+\*/).*?\*/", "", source, flags=re.S)
    root = {k: v for _, s, d in rules(source) if s == ":root" for k, v in d if k.startswith("--")}
    out, colors = [], {}
    for media, sel, decl in rules(source):
        if ":root" in sel or sel in ("html", "body"):
            continue
        new, box = [], False
        for k, v in decl:
            imp = " !important" if "!important" in v else ""
            v = v.replace("!important", "").strip()
            if k in ("background", "background-color"):
                c = COLOR.search(re.sub(r"url\(.*\)|[a-z-]*gradient\(.*\)", "", v))
                c = c[0] if c else "transparent"
                new += [f"--bc:{'transparent' if c == 'none' else c}{imp}", f"background-color:transparent{imp}"]
                box = True
            elif k == "box-shadow":
                new += [f"--bs:{'0 0 0 #0000' if v == 'none' else v}{imp}", f"box-shadow:none{imp}"]
                box = True
            elif k.startswith("border") and "radius" not in k and "collapse" not in k:
                box = True
            elif k == "color" or k == "fill" and "text" in sel:
                r = re.sub(r"var\((--\w+)\)", lambda m: root[m[1]], v)
                if r.startswith(("#", "rgb")):
                    new.append(f"font-palette:{colors.setdefault(r, f'--p{len(colors)}')}{imp}")
                else:
                    new.append(f"font-palette:inherit{imp}")
        if box:
            new.append("border-image:paint(bx) 0 fill/0/24px")
        if new:
            text = ",".join(".sm " + s for s in split(sel)) + "{" + ";".join(new) + "}"
            out.append(f"{media}{{{text}}}" if media else text)
    pal = "".join(f"@font-palette-values {n}{{font-family:{f};override-colors:0 {c}}}" for c, n in colors.items() for f in ("Inter", "'Dela Gothic One'"))
    return pal + "\n".join(out)


def font(b64):
    f = TTFont(io.BytesIO(base64.b64decode(b64)), recalcTimestamp=False)
    g = f["glyf"]
    f["COLR"] = buildCOLR({n: [(n, 0)] for n in f.getGlyphOrder() if n != ".notdef" and g[n].numberOfContours}, version=0)
    f["CPAL"] = buildCPAL([[(*rgb(INK), 1)]])
    f.flavor = "woff2"
    b = io.BytesIO()
    f.save(b)
    return base64.b64encode(b.getvalue()).decode()


def fonts(source):
    return re.sub(r"(base64,)([A-Za-z0-9+/=]+)", lambda m: m[1] + font(m[2]), source)
