from pathlib import Path
from PIL import Image

for path in Path("Frontend/images").glob("*.png"):
    img = Image.open(path)
    img.thumbnail((900, 900))
    img.save(path, optimize=True)
    print(path.name, path.stat().st_size // 1024, "KB")