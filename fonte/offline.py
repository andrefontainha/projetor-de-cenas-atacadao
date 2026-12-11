#!/usr/bin/env python3
"""Converte o Projetor de Cenas (saída modular do patch2.py: importmap + <script type="module"> + CDN)
num ARQUIVO ÚNICO que abre por duplo clique, sem servidor e sem internet (file://).

DIRECIONAMENTO, seção 2 e 6.2-F:
- three.js r160 + addons embutidos como IIFE num <script> clássico (nada de module/importmap/CDN);
- import() dinâmico trocado por Promise.resolve do addon já embutido;
- fontes do Google embutidas como woff2 em base64 (fonte/fontes/fontes.css);
- montagem por concatenação, '</script' escapado, conferências no arquivo gerado.
uso: offline.py <entrada_modular.html> <saida.html>
"""
import os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
ent, sai = sys.argv[1], sys.argv[2]


def ler(*p):
    with open(os.path.join(AQUI, *p), encoding='utf-8') as f:
        return f.read()


def falha(msg):
    print('ERRO: ' + msg); sys.exit(1)


html = open(ent, encoding='utf-8').read()

# ---------- 1. tira o importmap e o script módulo ----------
html, n = re.subn(r'<script type="importmap">.*?</script>\s*', '', html, flags=re.S)
if n != 1: falha('importmap não encontrado (%d)' % n)
m = re.search(r'<script type="module">(.*?)</script>', html, flags=re.S)
if not m: falha('script módulo não encontrado')
app = m.group(1)

# imports estáticos que o app usa: viram nomes já definidos pelo motor embutido
ESPERADOS = {
    "import * as THREE from 'three';": None,
    "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';": None,
    "import { OrbitControls } from 'three/addons/controls/OrbitControls.js';": None,
    "import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';": None,
    "import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';": None,
}
for linha in re.findall(r'^\s*import\s[^;]*;', app, flags=re.M):
    if linha.strip() not in ESPERADOS: falha('import não previsto: ' + linha.strip())
app = re.sub(r'^\s*import\s[^;]*;\s*$', '', app, flags=re.M)
# import() dinâmico → addon já embutido
DINAMICOS = {
    "import('three/addons/loaders/RGBELoader.js')": "Promise.resolve({ RGBELoader })",
    "import('three/addons/objects/GroundProjectedSkybox.js')": "Promise.resolve({ GroundProjectedSkybox })",
}
for a, b in DINAMICOS.items():
    app = app.replace(a, b)
if re.search(r'\bimport\s*\(', app): falha('sobrou import() dinâmico: ' + re.search(r'.{40}\bimport\s*\(.{60}', app).group(0))
# fontes: o glass.js injeta um <link> do Google; as fontes agora vêm embutidas
app, nf = re.subn(r"fl\.href = 'https://fonts\.googleapis\.com/[^']*';", "fl.href = 'data:text/css,';", app)
if nf != 1: falha('link de fontes do glass.js não encontrado (%d)' % nf)


# ---------- 2. motor: three IIFE + addons convertidos ----------
def addon(arq, nome):
    s = ler('vendor', arq)
    s = re.sub(r"import\s*\{([^}]*)\}\s*from\s*'three';", lambda mm: 'const {' + mm.group(1) + '} = THREE;', s)
    s = re.sub(r'^export\s*\{[^}]*\};?\s*$', '', s, flags=re.M)
    if re.search(r'^\s*(import|export)\s', s, flags=re.M): falha('import/export restante em ' + arq)
    return '\nconst { ' + nome + ' } = (function (THREE) {\n' + s + '\nreturn { ' + nome + ' };\n})(THREE);\n'


motor = ler('vendor', 'three-r160-iife.js')   # define THREE, BGU, { OrbitControls }, { GLTFLoader }
for arq, nome in (('RoomEnvironment.js', 'RoomEnvironment'), ('RoundedBoxGeometry.js', 'RoundedBoxGeometry'),
                  ('RGBELoader.js', 'RGBELoader'), ('GroundProjectedSkybox.js', 'GroundProjectedSkybox')):
    motor += addon(arq, nome)

# primeiro script: mostra na tela o PRIMEIRO erro (se o principal quebrar, o colega vê a causa)
guarda = ler('guarda_erros.js')
codigo = ("/* Projetor de Cenas — Atacadão. Arquivo único: abre em file://, sem internet.\n"
          "   three.js r160 + addons embutidos como funções isoladas (sem módulos ES). */\n"
          "(function () {\n'use strict';\n" + motor + "\n// ===================== app =====================\n" + app + "\n})();\n")
codigo = re.sub(r'</(script)', r'<\\/\1', codigo, flags=re.I)
html = html[:m.start()] + '<script>\n' + codigo + '</script>' + html[m.end():]

# ---------- 3. fontes embutidas no lugar do <link> do Google ----------
html = re.sub(r'<link rel="preconnect"[^>]*fonts\.g[^>]*>\s*', '', html)
html, nl = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^"]*">',
                   lambda _: '<style>\n' + ler('fontes', 'fontes.css') + '\n</style>', html)
if nl != 1: falha('link de fontes da página não encontrado (%d)' % nl)
# o guarda de erros entra logo no começo do <head>
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script>\n' + guarda + '\n</script>', 1)

# ---------- 4. conferências no ARQUIVO GERADO ----------
prob = []
if '<meta charset="utf-8">' not in html: prob.append('falta <meta charset="utf-8">')
for p in (r'type="module"', r'importmap', r'Content-Security-Policy', r'https?://(unpkg|cdn\.jsdelivr|fonts\.g)',
          r'<link[^>]+stylesheet[^>]+https?:'):
    for mm in re.finditer(p, html):
        prob.append('padrão proibido "%s": %s' % (p, html[max(0, mm.start() - 50):mm.start() + 60].replace('\n', ' ')))
for p in (r'new Worker', r'DRACOLoader\(', r'KTX2Loader\(', r'html2canvas', r'dom-to-image'):
    if re.search(p, app): prob.append('padrão proibido no app: ' + p)
# fetch só é aceito para o envio de sugestões ao Google Forms (só funciona online, opcional)
for mm in re.finditer(r'\bfetch\s*\(', app):
    trecho = app[mm.start():mm.start() + 80]
    if 'FORM' not in trecho: prob.append('fetch não previsto: ' + trecho)
if len(re.findall(r'<script\b', html)) != len(re.findall(r'</script>', html)):
    prob.append('número de <script> e </script> não bate')
if html.count('addEventListener') < app.count('addEventListener'):
    prob.append('faltam addEventListener no gerado')
if prob:
    open(sai + '.falhou.html', 'w', encoding='utf-8').write(html); print('\n'.join(prob)); falha('o arquivo NÃO foi gravado (cópia para diagnóstico: ' + sai + '.falhou.html)')
open(sai, 'w', encoding='utf-8').write(html)
print('ok', sai, round(os.path.getsize(sai) / 1e6, 2), 'MB')
