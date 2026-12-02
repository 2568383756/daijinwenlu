"""Build an offline ZIP from the editable app using Python's standard library."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib
import json
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'app'
DEST = ROOT / 'build' / 'daijinwenlu-minitool.zip'
ALLOWED = {'.html', '.css', '.js', '.json', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.woff', '.woff2'}

def asset(ref, parent):
    if ref.startswith('#'):
        return
    if ref.startswith(('data:', 'http:', 'https:', '//', '/')):
        raise ValueError('Expected a packaged relative resource: ' + ref[:100])
    target = (parent / ref.split('?')[0].split('#')[0]).resolve()
    if not target.is_relative_to(APP.resolve()) or not target.is_file():
        raise ValueError('Missing or out-of-scope resource: ' + ref)

class Entry(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in {'iframe', 'object', 'base'} or any(k.startswith('on') for k in attrs):
            raise ValueError('Unsupported embedded or inline behavior')
        if tag == 'script' and not attrs.get('src'):
            raise ValueError('Scripts must be separate files')
        for key in ('src', 'href'):
            if attrs.get(key):
                asset(attrs[key], APP)

def main():
    files = sorted(p for p in APP.rglob('*') if p.is_file())
    if not files or not (APP / 'index.html').is_file():
        raise ValueError('app/index.html is required')
    for path in files:
        if path.suffix.lower() not in ALLOWED:
            raise ValueError('Unexpected file: ' + str(path.relative_to(APP)))
        if path.suffix == '.css':
            for ref in re.findall(r'url\([\s\"\x27]*([^\)\"\x27]+)', path.read_text(encoding='utf-8-sig')):
                asset(ref.strip(), path.parent)
    Entry().feed((APP / 'index.html').read_text(encoding='utf-8-sig'))
    raw = (APP / 'patterns.js').read_text(encoding='utf-8-sig')
    patterns = json.loads(raw[raw.index('['):].strip().rstrip(';'))
    for item in patterns:
        asset(item['src'], APP)
    DEST.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(DEST, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            archive.write(path, path.relative_to(APP).as_posix())
    with zipfile.ZipFile(DEST) as archive:
        if archive.testzip() or 'index.html' not in archive.namelist():
            raise ValueError('Invalid ZIP structure')
        for path in files:
            if archive.read(path.relative_to(APP).as_posix()) != path.read_bytes():
                raise ValueError('ZIP differs from source')
    if DEST.stat().st_size > 10 * 1024 * 1024:
        raise ValueError('ZIP exceeds 10 MiB budget')
    print(json.dumps({'zip': DEST.relative_to(ROOT).as_posix(), 'files': len(files), 'bytes': DEST.stat().st_size,
        'sha256': hashlib.sha256(DEST.read_bytes()).hexdigest()}, indent=2))

if __name__ == '__main__':
    main()
