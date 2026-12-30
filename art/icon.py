"""Режет иконку сайта из листа Google Flow (art/icon/icons.jpg). Запуск: python3 art/icon.py"""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).parent.parent
big = Image.open(root / "art/icon/icons.jpg").convert("RGB").crop((33, 37, 337, 341)).resize((512, 512), Image.LANCZOS)
mask = Image.new("L", (2048, 2048), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 2047, 2047), 440, fill=255)
tab = big.copy()
tab.putalpha(mask.resize((512, 512), Image.LANCZOS))
tab.resize((64, 64), Image.LANCZOS).save(root / "favicon.png", optimize=True)
tab.save(root / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
big.resize((180, 180), Image.LANCZOS).save(root / "apple-touch-icon.png", optimize=True)
