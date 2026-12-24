from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

folder = Path("Frontend/images")
backup = folder / "original"
backup.mkdir(exist_ok=True)

for path in folder.glob("*.png"):
    saved = backup / path.name
    if not saved.exists():
        saved.write_bytes(path.read_bytes())  # original ka backup

    img = Image.open(saved).convert("RGBA")
    # Ek border jodo taaki fill chaaron taraf se shuru ho
    img = ImageOps.expand(img, border=2, fill=img.getpixel((0, 0)))
    # Sirf bahar ka safed hatega; kaali lines ke andar ka safed rahega
    ImageDraw.floodfill(img, (0, 0), (0, 0, 0, 0), thresh=45)
    img.crop(img.getchannel("A").getbbox()).save(path)
    print("Done:", path.name)