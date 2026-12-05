#!/usr/bin/env python3
"""Package the extension source files into a ZIP archive."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import json

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'addon'
FILES = ('manifest.json', 'content.js', 'README.md')


def main():
    manifest = json.loads((SOURCE / 'manifest.json').read_text(encoding='utf-8'))
    output = ROOT / 'dist' / f"happy-autoscroll-{manifest['version']}.zip"
    output.parent.mkdir(exist_ok=True)
    with ZipFile(output, 'w') as archive:
        for name in FILES:
            info = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, (SOURCE / name).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(output) as archive:
        assert archive.testzip() is None
        assert archive.namelist() == list(FILES)
        for name in FILES:
            if archive.read(name) != (SOURCE / name).read_bytes():
                raise RuntimeError(f'File mismatch: {name}')
    print(f'Created and verified: {output}')


if __name__ == '__main__':
    main()
