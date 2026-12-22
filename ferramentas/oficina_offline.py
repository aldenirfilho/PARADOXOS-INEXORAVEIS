"""Gera uma edição autônoma da oficina a partir dos arquivos públicos do ensaio."""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "ciencia-fe-e-futuro"
SITE = "https://aldenirfilho.github.io/PARADOXOS-INEXORAVEIS/"


def embed(file, mime):
    payload = base64.b64encode((PAGE / file).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{payload}"


def build():
    doc = (PAGE / "index.html").read_text(encoding="utf-8")
    for sheet in re.findall(r'<link rel="stylesheet" href="([^"]+)">', doc):
        css = (PAGE / sheet).read_text(encoding="utf-8")
        doc = doc.replace(f'<link rel="stylesheet" href="{sheet}">', f"<style>{css}</style>")
    script = (PAGE / "futuro.js").read_text(encoding="utf-8")
    doc = doc.replace('<script src="futuro.js" defer></script>', '')
    doc = doc.replace('</body>', f'<script>{script}</script>\n</body>')
    for file in ('capa.webp', 'ponte.webp'):
        doc = doc.replace(f'src="{file}"', f'src="{embed(file, "image/webp")}"')
    doc = doc.replace('href="../', f'href="{SITE}')
    doc = doc.replace('href="previsoes.csv" download',
                      f'href="{embed("previsoes.csv", "text/csv")}" download="previsoes.csv"')
    doc = re.sub(r'<div class="download" id="baixar">.*?</div></div>|<div class="download" id="baixar">[^\n]*',
                 '<p class="offline-label">Edição sem conexão · Os links externos precisam de internet.</p>', doc)
    assert 'href="oficina-offline.html"' not in doc
    return '\n'.join(line.rstrip() for line in doc.splitlines()) + '\n'


if __name__ == "__main__":
    (PAGE / "oficina-offline.html").write_text(build(), encoding="utf-8")
