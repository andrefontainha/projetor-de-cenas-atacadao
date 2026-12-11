#!/bin/bash
# Projetor de Cenas — versão compartilhável (arquivo único offline).
# 1) patch2.py monta o app igual ao do projeto antigo (base + módulos de fonte/projetor/)
# 2) offline.py troca módulo/CDN/fontes web por tudo embutido → Projetor_de_Cenas_Atacadao.html
# 3) node --check confere a sintaxe do script final
set -e
cd "$(dirname "$0")"
MODULOS="grid lens extras gizmo kv historico thumbs salvar personagens sacola_tex sacolas barco lancha loja_glb interior loja fachadas cenarios camera chao chao_area hdri luz cenas_prontas especial menus usabilidade glass ferramentas assistente guia sugestoes ajustes compartilhavel luz_interna"
L=""; for f in $MODULOS; do L="$L,fonte/projetor/$f.js"; done
T="$(mktemp -t projetor).html"
python3 fonte/projetor/patch2.py base/Carrinho_B2B_3D_Atacadao_v1-original.html "${L#,}" "$T"
python3 fonte/offline.py "$T" Projetor_de_Cenas_Atacadao.html
rm -f "$T"
if command -v node >/dev/null; then
  J="$(mktemp -t projetor).js"
  python3 -c "import re,sys;s=open('Projetor_de_Cenas_Atacadao.html',encoding='utf-8').read();b=re.findall(r'<script>(.*?)</script>',s,re.S);open(sys.argv[1],'w',encoding='utf-8').write(max(b,key=len))" "$J"
  node --check "$J" && echo "sintaxe ok"
  rm -f "$J"
fi
# cópia para o visualizador local (localhost:8140)
P=/private/tmp/claude-1556908204/s/690493540190/scratchpad/cenarios3d
mkdir -p "$P" && cp Projetor_de_Cenas_Atacadao.html "$P/index.html"
