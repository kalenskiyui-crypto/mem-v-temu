"""Одинаковые глаза всем героям: белая U с прямыми боками и ровная чёрная планка сверху."""
import cv2, numpy as np
from PIL import Image, ImageDraw
# лист: (x центра, y планки, масштаб) в координатах листа
E = {
"a": [(100,147,1),(168,147,1),(746,143,1.25),(815,143,1.25),(105,473,1.1),(170,473,1.1),(431,486,1.05),(491,486,1.05),(755,456,1),(811,456,1),(103,797,1.1),(167,797,1.1),(435,793,.9),(486,793,.9)],
"b": [(432,167,1),(755,163,1),(110,473,1.05),(165,473,1.05),(434,468,1.05),(490,468,1.05),(750,461,1.05),(808,461,1.05),(139,750,1.1),(101,790,1.15),(182,788,1.15),(436,807,1.05),(491,805,1.05),(754,788,.95),(810,786,.95)],
"c": [(103,156,.95),(160,156,.95),(429,168,1.05),(747,153,.95),(804,153,.95),(136,450,1.3),(201,450,1.3),(411,448,1.45),(530,448,1.45),(742,478,.95),(751,793,1.15),(822,793,1.15)],
"d": [(816,138,1.3),(431,476,1.05),(735,773,1.05),(805,773,1.25)],
"chests": [(215,606,1.35),(305,606,1.35)],
"elves": [(102,157,1.05),(161,157,1.05),(424,150,1.1),(480,150,1.1),(747,150,1.1),(811,150,1.1),(104,798,1.1),(160,798,1.1),(110,480,1.1),(174,480,1.1),(429,482,1.1),(494,482,1.1),(757,467,1),(813,467,1),(432,800,.9),(485,800,.9),(760,798,1.05),(833,798,1.1)],
}
RED = {("elves", i) for i in (0,1,2,3,4,5,6,7,17)}
def fix(name, im):
    a = np.asarray(im.convert("RGB")).copy(); mask = np.zeros(a.shape[:2], "uint8")
    for x, y, s in E[name]:
        w, u, d = int(30 * s), int(12 * s), int(42 * s)
        r = a[y-u:y+d, x-w:x+w].astype(int); lum = r.mean(-1)
        red = (r[..., 0] > 190) & (r[..., 1] < 75) & (r[..., 2] < 75) & (name == "elves")
        n, lab, st, _ = cv2.connectedComponentsWithStats((((r.min(-1) > 205) | red) * 255).astype("uint8"))
        # белок: самое большое пятно ближе к центру; вокруг него старый контур и планка
        k = max(range(1, n), key=lambda q: (lab[u:u+int(30*s), w-9:w+9] == q).sum(), default=0)
        core = (lab == k).astype("uint8") if k else np.zeros(lum.shape, "uint8")
        ring = cv2.dilate(core, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))) > 0
        yy, xx = np.mgrid[-u:d, -w:w]
        bar = (np.abs(yy) < 9 * s) & (np.abs(xx) < 25 * s)
        m = core.astype(bool) | ((lum < 105) & (ring | bar))
        # то, что накроет новый глаз, чистить незачем
        cov = ((np.abs(xx) < 14 * s) & (yy > 0) & (yy < 24 * s)) | ((np.abs(xx) < 22 * s) & (np.abs(yy) < 3 * s))
        mask[y-u:y+d, x-w:x+w] |= ((m & ~cov) * 255).astype("uint8")
    mask = cv2.dilate(mask, np.ones((3, 3), "uint8"))
    b = cv2.inpaint(cv2.cvtColor(a, cv2.COLOR_RGB2BGR), mask, 3, cv2.INPAINT_TELEA)
    K = 4; o = Image.fromarray(cv2.cvtColor(b, cv2.COLOR_BGR2RGB)); big = Image.new("RGBA", (o.width * K, o.height * K)); dr = ImageDraw.Draw(big); ink = (24, 14, 26, 255)
    for i, (x, y, s) in enumerate(E[name]):
        def U(hw, h, c): # прямые бока, круглый низ
            dr.rectangle([(x-hw)*K, y*K, (x+hw)*K, (y+h-hw)*K], fill=c); dr.ellipse([(x-hw)*K, (y+h-2*hw)*K, (x+hw)*K, (y+h)*K], fill=c)
        t = 4.6 * s ** .5; hw, h = 12 * s, 34 * s
        U(hw + t, h + t, ink); U(hw, h, (238, 40, 34, 255) if (name, i) in RED else (255, 255, 255, 255))
        dr.rounded_rectangle([(x-hw*1.95)*K, (y-3.6*s)*K, (x+hw*1.95)*K, (y+4*s)*K], radius=int(2.4*K), fill=ink)
    o = o.convert("RGBA"); o.alpha_composite(big.resize(o.size, Image.LANCZOS)); return o.convert("RGB")
if __name__ == "__main__":
    from pathlib import Path
    R = Path(__file__).parent; c = Image.new("RGB", (960 * 3, 960 * 2))
    for i, (n, p) in enumerate([("a","avatars/a"),("b","avatars/b"),("c","avatars/c"),("d","avatars/d"),("elves","elf/elves")]):
        c.paste(fix(n, Image.open(R / f"{p}.jpg")).crop((0, 0, 960, 960)), (i % 3 * 960, i // 3 * 960))
    c.crop((0,0,2880,960)).resize((1950,650)).save('/tmp/eyes2.png'); c.resize((1920, 1280)).save("/tmp/eyes.png")
