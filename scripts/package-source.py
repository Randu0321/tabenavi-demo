"""Package tracked source and available WebP assets without secrets or dependencies.
Run: python3 scripts/package-source.py --assets /path/to/images --output /path/to/TABENAVI.zip
"""
from pathlib import Path
import argparse
import re
import subprocess
import zipfile

parser = argparse.ArgumentParser()
parser.add_argument('--assets', required=True)
parser.add_argument('--output', required=True)
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
assets = Path(args.assets).resolve()
output = Path(args.output).resolve()
output.parent.mkdir(parents=True, exist_ok=True)
files = subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode().split('\0')
# Include this new script before its final commit too.
files = sorted(set(filter(None, files)) | {'scripts/package-source.py'})
original = {'/tabenavi-storage/async-images/YDdcqzOLLsOH9D6WUVLz5B/image-1.webp': '/images/hero.webp'}
for index, name in enumerate(['sri-lankan', 'nepalese', 'filipino', 'chinese', 'other'], 1):
    original[f'/tabenavi-storage/async-images/fPLVwabq1vl58UbAwg8NS5/image-{index}.webp'] = f'/images/{name}.webp'
with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED, compresslevel=7) as archive:
    for relative in files:
        source = root / relative
        if not source.is_file():
            continue
        if relative == '.env' or relative.startswith(('.git/', 'node_modules/', 'dist/', '.tabenavi-logs/')):
            continue
        data = source.read_bytes()
        if relative in ('shared/catalog.ts', 'client/src/lib/imageAssets.ts'):
            text = data.decode()
            for managed, local in original.items():
                text = text.replace(managed, local)
            text = re.sub(r'/tabenavi-storage/((?:sri-lankan|nepalese|filipino|chinese|other)-(?:480|960))_[a-f0-9]+\.webp', r'/images/\1.webp', text)
            data = text.encode()
        archive.writestr('tabenavi/' + relative, data)
    for image in sorted(assets.glob('*.webp')):
        archive.write(image, 'tabenavi/client/public/images/' + image.name)
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    names = archive.namelist()
    required = ['README.md', '.env.example', 'package.json', 'pnpm-lock.yaml', 'shared/catalog.ts', 'client/src/lib/imageAssets.ts', 'drizzle/schema.ts', 'scripts/seed.ts', 'client/public/images/hero.webp']
    for name in required:
        assert 'tabenavi/' + name in names, name
    assert 'tabenavi/.env' not in names
    assert '/tabenavi-storage/' not in archive.read('tabenavi/shared/catalog.ts').decode()
    assert '/tabenavi-storage/' not in archive.read('tabenavi/client/src/lib/imageAssets.ts').decode()
    assert len([name for name in names if name.endswith('.webp')]) == 16
    print(f'Archive verified: {len(names)} files, 16 bundled image assets, no .env, no dependency/build folders.')
    print(f'{output} ({output.stat().st_size:,} bytes)')
