#!/usr/bin/env python3
"""Confere o mapa público e as URLs canônicas sem dependências externas."""
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://aldenirfilho.github.io/PARADOXOS-INEXORAVEIS/'
NS = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lang = ''
        self.in_head = False
        self.in_title = False
        self.title = ''
        self.canonicals = []
        self.descriptions = []
        self.robots = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html':
            self.lang = a.get('lang', '')
        elif tag == 'head':
            self.in_head = True
        elif self.in_head and tag == 'title':
            self.in_title = True
        elif self.in_head and tag == 'link' and 'canonical' in a.get('rel', '').lower().split():
            self.canonicals.append(a.get('href', ''))
        elif self.in_head and tag == 'meta':
            name = a.get('name', '').lower()
            if name == 'description':
                self.descriptions.append(a.get('content', ''))
            if name in ('robots', 'googlebot', 'bingbot'):
                self.robots.append(a.get('content', '').lower())

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'head':
            self.in_head = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def read_head(path):
    parser = Head()
    parser.feed(path.read_text(encoding='utf-8'))
    return parser


def main():
    index = {}
    for path in ROOT.rglob('index.html'):
        slug = path.parent.relative_to(ROOT).as_posix()
        url = BASE if slug == '.' else BASE + slug + '/'
        index[url] = path
    sm = ElementTree.parse(ROOT / 'sitemap.xml').getroot()
    assert sm.tag == '{' + NS['s'] + '}urlset', 'Namespace do sitemap incorreto'
    locs = [loc.text for loc in sm.findall('s:url/s:loc', NS)]
    assert len(locs) == len(set(locs)), 'URL duplicada no sitemap'
    assert set(locs) == set(index), 'O sitemap deve listar exatamente as páginas canônicas'
    titles = set()
    for url, path in sorted(index.items()):
        head = read_head(path)
        assert head.canonicals == [url], f'{path}: URL canônica inválida'
        assert head.lang.lower() == 'pt-br', f'{path}: idioma não declarado'
        assert head.title.strip() and head.title.strip() not in titles, f'{path}: título ausente/duplicado'
        titles.add(head.title.strip())
        assert len(head.descriptions) == 1 and head.descriptions[0].strip(), f'{path}: descrição ausente/duplicada'
        assert not any('noindex' in value or 'none' in value.split(',') for value in head.robots), f'{path}: indexação bloqueada'
    offline = ROOT / 'ciencia-fe-e-futuro' / 'oficina-offline.html'
    assert read_head(offline).canonicals == [BASE + 'ciencia-fe-e-futuro/'], 'Cópia offline deve apontar para ensaio'
    assert BASE + 'ciencia-fe-e-futuro/oficina-offline.html' not in locs
    print(f'{len(locs)} páginas canônicas conferidas; cópia offline sem duplicação.')


if __name__ == '__main__':
    main()
