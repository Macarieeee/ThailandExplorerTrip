"""Restore the reviewed photo manifest. Requires Python, Pillow and curl."""
import io
import json
import subprocess
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'src/data/experiencePhotos.json').read_text(encoding='utf-8'))
for photo in {p['src']: p for group in manifest.values() for p in group}.values():
    target = root / 'public' / photo['src'].lstrip('/')
    if target.exists():
        continue
    target.parent.mkdir(parents=True, exist_ok=True)
    data = subprocess.check_output([
        'curl', '--location', '--fail', '--silent', '--show-error',
        '--retry', '3', '--max-time', '60', photo['downloadUrl'],
    ])
    image = ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert('RGB')
    image.thumbnail((960, 960))
    image.save(target, 'WEBP', quality=82)
    print(target.name)
