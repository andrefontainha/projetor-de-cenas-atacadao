# Projetor de Cenas — Atacadão

App 3D (three.js) para montar cenas de loja, fachadas, carrinhos e personagens e exportar PNG.
O resultado é **um único arquivo HTML offline** (`Projetor_de_Cenas_Atacadao.html`): abre por duplo clique, sem internet, sem login e sem Claude.

## Para quem vai trabalhar nele com o Claude
Abra esta pasta no Claude Code e peça o que precisar. O `CLAUDE.md` já explica o projeto.

```bash
./montar.sh   # remonta Projetor_de_Cenas_Atacadao.html a partir de base/ + fonte/
```

Requisitos: Python 3 e Node.js (só para conferir a sintaxe). Detalhes, decisões e testes: `LEIA-ME.md`.

## Estrutura
- `base/` — HTML original do projeto (ponto de partida do build).
- `fonte/projetor/*.js` — módulos do app (fachadas, cenas prontas, luz, câmera, loja, etc.).
- `fonte/vendor/` — three.js r160 e addons, em script clássico.
- `fonte/fontes/` — fontes em base64.
- `fonte/offline.py` — converte para arquivo único e recusa gravar se sobrar algo que dependa de internet.
- `testes/` — scripts de teste (Chrome headless por `file://`, `cdp.mjs`).
