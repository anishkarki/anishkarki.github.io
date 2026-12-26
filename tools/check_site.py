"""Offline integrity check. Run from any directory with Python 3."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json

root = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.links = set(), []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if 'id' in attrs:
            self.ids.add(attrs['id'])
        for key in ('href','src'):
            if attrs.get(key):
                self.links.append(attrs[key])

pages = {p.name: Page(p) for p in root.glob('*.html')}
errors = []
for page, data in pages.items():
    for link in data.links:
        url = urlsplit(link)
        if url.scheme or url.netloc:
            continue
        target = unquote(url.path) or page
        if not (root / target).is_file():
            errors.append(f'{page}: missing {target}')
        elif target in pages and url.fragment and unquote(url.fragment) not in pages[target].ids:
            errors.append(f'{page}: unknown anchor {link}')
    if page != 'library.html' and 'library.html' not in data.links:
        errors.append(f'{page}: missing Library navigation')

def catalogue(filename):
    return json.loads((root / filename).read_text())

documents = [row.get('url') or row['file'] for name in ('posts.json','cheatsheets.json') for row in catalogue(name)]
for course, data in catalogue('lesson-data.json').items():
    for chapter in data['chapters']:
        if chapter.get('published') is not False:
            documents.append('lessons/'+course+'/'+chapter['file'])
for path in documents:
    if not (root/path).is_file() or not (root/path).read_text().strip():
        errors.append(f'Missing or empty library item: {path}')
if errors:
    raise SystemExit('\n'.join(errors))
print(f'Checked {len(pages)} pages and {len(documents)} library entries.')
