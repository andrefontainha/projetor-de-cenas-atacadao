import sys, re
src, js, out = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src, encoding='utf-8').read()
g = ''.join(open(f, encoding='utf-8').read() + '\n' for f in js.split(','))

def rep(old, new, count=1):
    global s
    assert s.count(old) == count, ('anchor', old[:70], s.count(old))
    s = s.replace(old, new)

# ---------- CSS ----------
rep('  const blob = grabPNG(), name = fileName();\n  const downloads = downloadsP', '  const blob = grabPNG(), name = fileName();\n  if (shotDir) {                                          // "PNG de cada objeto": the folder chosen once\n    try { const fh = await shotDir.getFileHandle(name, { create: true }), w = await fh.createWritable(); await w.write(blob); await w.close(); sNote.textContent = \'Salvo na pasta \' + shotDir.name + \': \' + name; return; }\n    catch (e) { console.error(e); }\n  } else if (window.showSaveFilePicker) {                 // "Salvar como": the user picks folder and name\n    try {\n      const fh = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: \'Imagem PNG\', accept: { \'image/png\': [\'.png\'] } }] });\n      const w = await fh.createWritable(); await w.write(blob); await w.close();\n      sNote.textContent = \'Imagem salva: \' + fh.name; return;\n    } catch (e) { if (e?.name === \'AbortError\') { sNote.textContent = \'Exportação cancelada.\'; return; } }   // blocked here (viewer frame): next way\n  }\n  const downloads = downloadsP')
rep("""  const a = document.createElement('a');                 // standalone file: plain browser download
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  sNote.textContent = 'Imagem salva.';""", """  if (window.top !== window) { shotShow(blob, name); sNote.textContent = 'Imagem pronta: clique com o botão direito nela e escolha Salvar imagem.'; return; }   // inside a viewer that blocks downloads
  const a = document.createElement('a');                 // standalone file: plain browser download
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  sNote.textContent = 'Imagem salva.';""")
rep("""        : 'Não deu para salvar aqui. Tente de novo em instantes.';
    }
    return;""", """        : 'Não deu para salvar direto: a imagem abriu na tela para você salvar.';
      if (e?.code !== 'declined') shotShow(blob, name);
    }
    return;""")
rep('.note { font-size: 0.78rem; color: var(--muted); }\n', """.note { font-size: 0.78rem; color: var(--muted); }
#shot-ov { position: fixed; inset: 0; z-index: 1000; background: rgba(0,0,0,0.62); display: grid; place-items: center; padding: 16px; }
#shot-ov .shot-box { background: var(--bg); color: var(--fg); border-radius: 14px; max-width: min(960px, 100%); max-height: 100%; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.4); }
#shot-ov .shot-top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 14px 16px; border-bottom: 1px solid rgba(127,127,127,0.25); }
#shot-ov .shot-help { flex: 1 1 260px; font-size: 0.85rem; opacity: 0.85; }
#shot-ov .shot-list { overflow: auto; padding: 14px 16px; display: grid; gap: 14px; }
#shot-ov figure { margin: 0; }
#shot-ov img { display: block; max-width: 100%; max-height: 62vh; margin: 0 auto; border-radius: 8px; background: repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 16px 16px; -webkit-touch-callout: default; user-select: auto; }
#shot-ov figcaption { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 8px; font-size: 0.82rem; }
#shot-ov .shot-n { overflow-wrap: anywhere; opacity: 0.8; }
#shot-ov .shot-nome { display: flex; align-items: center; gap: 8px; flex: 1 1 260px; min-width: 0; }
#shot-ov .shot-nome span { opacity: 0.7; }
#shot-ov .shot-nome input { flex: 1; min-width: 0; font: inherit; color: inherit; background: rgba(127,127,127,0.12); border: 1px solid rgba(127,127,127,0.35); border-radius: 8px; padding: 8px 10px; }
#shot-ov .shot-bts { display: flex; flex-wrap: wrap; gap: 8px; }
#shot-ov .shot-bts button { min-height: 40px; padding: 6px 14px; border-radius: 999px; }
#shot-ov .shot-save { display: inline-flex; flex-direction: column; align-items: center; line-height: 1.1; background: #FF671F; color: #fff; border-color: #FF671F; font-weight: 600; }
#shot-ov .shot-save small { font-weight: 400; font-size: 0.7rem; opacity: 0.9; }
#shot-ov [hidden] { display: none !important; }
#shot-ov .shot-dica { flex: 1 1 100%; font-size: 0.9rem; font-weight: 600; padding: 10px 12px; border-radius: 10px; background: rgba(255,103,31,0.14); border: 1px solid rgba(255,103,31,0.5); }
#shot-ov .shot-msg { flex: 1 1 100%; font-size: 0.8rem; opacity: 0.85; min-height: 1em; }
""")
rep('.note { font-size: 0.78rem; color: var(--muted); }\n', '''.note { font-size: 0.78rem; color: var(--muted); }

/* menus as coloured cards, one accent per group */
.controls .bar { --accent: var(--green); }
.controls .bar[aria-label="Modelo"] { --accent: #009A44; }
.controls .bar[aria-label="Ângulo"] { --accent: #2C7BE5; }
.controls .bar[aria-label="Lente"] { --accent: #7B5CD6; }
.controls .bar[aria-label="Mola da prancha"] { --accent: #12998F; }
.controls .bar[aria-label="Carga"] { --accent: #C98A00; }
.controls .bar[aria-label="Personagem"] { --accent: #D6457E; }
.controls .bar[aria-label="Carrinho Prancha - B2B"] { --accent: #E5383B; }
.controls .bar[aria-label="Carrinho Atacadista - B2C"] { --accent: #0E9AA7; }
.controls .bar[aria-label="Composição"] { --accent: #3D5A80; }
.controls .bar[aria-label="Base 3D"] { --accent: #B23A2E; }
.controls .bar.cartctl.perctl { --accent: #C2185B; }
.controls .bar.cartctl.perctl.sacctl { --accent: #FF5A14; }
.controls .bar[aria-label="Barco de papel"] { --accent: #3E8FC1; }
.controls .bar.cartctl[aria-label="Loja Atacadão"] { --accent: #009A44; }
.controls .bar > .label { cursor: pointer; user-select: none; display: inline-flex; align-items: center; gap: 4px; }
.controls .bar > .label::before { content: ""; width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid currentColor; transition: transform 0.15s; }
.controls .bar.fold > .label::before { transform: rotate(-90deg); }
.controls .bar.fold > :not(.label) { display: none !important; }
.controls .bar.fold { padding-top: 5px; padding-bottom: 5px; }
.controls .bar > .label:hover { text-decoration: underline; text-underline-offset: 3px; }
#m-fold { margin-right: 6px; }
/* menus in a side column on the right of the scene (wide windows); stacked under it on narrow ones */
@media (min-width: 901px) {
  body { margin: 0; }
  .app { display: grid; grid-template-columns: minmax(0, 1fr) clamp(330px, 30vw, 440px); grid-template-rows: auto minmax(0, 1fr) auto; grid-template-areas: "h h" "s c" "t c"; column-gap: 14px; row-gap: 10px; }
  .app > header { grid-area: h; }
  .app > .stage { grid-area: s; min-height: 0; }
  .app > .thumbs { grid-area: t; }
  .app > .controls { grid-area: c; max-height: none; min-height: 0; overflow-y: auto; flex-direction: column; flex-wrap: nowrap; align-content: stretch; padding-right: 4px; scrollbar-width: thin; }
  .app > .controls > .bar { flex: none; box-sizing: border-box; width: 100%; }
  .controls .bar .rng input { width: 110px; }
  #r-lens input { width: 140px; } #r-lens output { min-width: 0; }
}
.bpers { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; padding-left: 10px; border-left: 1px solid var(--line); }
.bpers.off select, .bpers.off .rng { opacity: 0.45; }
.perctl select.p-tipo, .perctl select.p-pose { font-weight: 600; }
.perctl .p-del, .cartctl .c-del { margin-left: auto; }
.addp button { padding: 6px 10px; }
.thumbs { display: flex; flex-wrap: nowrap; gap: 8px; align-items: center; justify-content: safe center; flex: none; overflow-x: auto; overflow-y: hidden; padding: 2px 2px 6px; scrollbar-width: thin; }
.thumb { flex: none; }
.controls { flex-shrink: 0; min-height: 150px; }
.thumbs[hidden], .thumb[hidden] { display: none; }
.thumb { position: relative; width: 128px; border: 2px solid #fff; border-radius: 6px; overflow: hidden; cursor: pointer; background: var(--stage); box-shadow: 0 2px 10px rgba(0,0,0,0.25); }
.thumb.sel { border-color: #FF671F; }
.thumb canvas { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; }
.thumb .name { position: absolute; left: 6px; bottom: 5px; font-size: 11px; font-weight: 600; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,0.8); pointer-events: none; }
.thumb .shot { position: absolute; right: 5px; bottom: 5px; width: 30px; height: 30px; min-width: 0; padding: 0; display: grid; place-items: center; border-radius: 50%; border: 0; background: rgba(0,0,0,0.6); color: #fff; cursor: pointer; }
.thumb .shot:hover { background: #FF671F; }
.thumb .shot svg { width: 16px; height: 16px; }
.thumb .x { position: absolute; right: 4px; top: 4px; width: 24px; height: 24px; min-width: 0; padding: 0; display: grid; place-items: center; border-radius: 50%; border: 0; background: rgba(0,0,0,0.6); color: #fff; font: 700 15px/1 system-ui, sans-serif; cursor: pointer; }
.thumb .x:hover { background: #E5383B; }
.cartctl .cores { display: inline-flex; align-items: center; gap: 5px; font-size: 0.78rem; color: var(--muted); }
.cartctl .cores button { width: 22px; height: 22px; min-width: 0; padding: 0; border-radius: 50%; background: var(--c); border: 1px solid var(--line); }
.cartctl .cores input { width: 28px; height: 24px; padding: 0; border: 0; background: none; }
.controls .bar.cartctl.sel { box-shadow: inset 0 0 0 2px var(--accent); }
.controls .bar.cartctl.sel .label::after { content: " · selecionado"; font-weight: 500; text-transform: none; letter-spacing: 0; }
.controls .bar[aria-label="Imagem"] { --accent: #FF671F; }
.controls .bar[aria-label="Grid"], .controls .bar[aria-label="Ajuste do grid"] { --accent: #5B7083; }
.controls .bar {
  background: color-mix(in srgb, var(--accent) 7%, var(--chip));
  border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--line));
  border-left: 4px solid var(--accent);
  border-radius: 12px; padding: 7px 12px;
}
.controls .bar .label { color: var(--accent); font-weight: 700; }
.controls .bar button:hover { border-color: var(--accent); }
.controls .bar button[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: #fff; }
.controls .bar .rng input { accent-color: var(--accent); }
.controls { gap: 8px 10px !important; }
:root[data-theme="dark"] .controls .bar { background: color-mix(in srgb, var(--accent) 13%, var(--chip)); border-color: color-mix(in srgb, var(--accent) 38%, var(--line)); }
:root[data-theme="dark"] .controls .bar .label { color: color-mix(in srgb, var(--accent) 65%, #fff); }
:root[data-theme="dark"] .stage canvas.gizmo:hover { background: rgba(255,255,255,0.07); }
button.ico { display: inline-flex; align-items: center; gap: 6px; }
button.ico svg { width: 16px; height: 16px; flex: none; }
header .theme { margin-left: auto; }
header .hist { display: inline-flex; gap: 6px; margin-right: 6px; }
header .hist button:disabled { opacity: 0.4; cursor: default; }
.telas { display: inline-flex; align-items: center; gap: 6px; margin-left: 6px; padding-left: 10px; border-left: 1px solid var(--line); }
.telas[hidden] { display: none; }
.telas .sub { font-size: 0.78rem; color: var(--muted); }
.lj-mover { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; width: 100%; }
.lj-mover .sub { font-size: 0.78rem; color: var(--muted); margin-right: 2px; }
.lj-mover button[data-lj] { min-width: 34px; padding-left: 0; padding-right: 0; touch-action: none; }
.stage canvas.grid { position: absolute; inset: 0; pointer-events: none; }
.stage canvas.gizmo { position: absolute; right: 10px; bottom: 10px; width: 112px; height: 112px; z-index: 4; cursor: grab; touch-action: none; border-radius: 50%; }
.stage canvas.gizmo:hover { background: rgba(0,0,0,0.05); }
.stage canvas.gizmo.dragging { cursor: grabbing; }
#c-sel { display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; color: var(--muted); }
#c-sel[hidden] { display: none; }
.stage.edit canvas.grid { pointer-events: auto; cursor: grab; }
.stage.edit > canvas:not(.grid):not(.gizmo) { pointer-events: none; }
.stage.edit canvas.grid.dragging { cursor: grabbing; }
.stage > canvas:not(.grid):not(.gizmo) { position: relative; z-index: 1; }
.stage canvas.grid { z-index: 0; }
.stage img.kv { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; z-index: 0; }
.stage img.kv.sobre { z-index: 2; }
.stage img.kv[hidden] { display: none; }
.stage.drop { outline: 3px dashed #FF671F; outline-offset: -6px; }
.hint { z-index: 3; } .status { z-index: 4; } .stage canvas.gizmo { z-index: 5; }
.controls .bar[aria-label="KV de referência"] { --accent: #A0522D; }
#kv-eye .eye-off { display: none; } #kv-eye[aria-pressed="false"] .eye-on { display: none; } #kv-eye[aria-pressed="false"] .eye-off { display: block; }
.bar .prop { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; flex-basis: 100%; }
.bar .prop .sub { font-size: 0.78rem; color: var(--muted); margin-right: 2px; }
.bar .prop button { min-width: 3.2em; font-variant-numeric: tabular-nums; }
.bar[hidden], .rng[hidden] { display: none; }
.rng { display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; color: var(--muted); }
.rng input { width: 96px; accent-color: var(--green); }
.rng output { min-width: 3.4em; color: var(--fg); font-variant-numeric: tabular-nums; }
#r-lens input { width: 170px; }
#r-lens output { min-width: 15em; }
.controls { gap: 8px 22px; max-height: 42vh; overflow-y: auto; }
button { padding: 6px 12px; }
select { font: 500 0.85rem var(--body); color: var(--fg); background: var(--chip); border: 1px solid var(--line); border-radius: 999px; padding: 6px 10px; }
''')
rep('<title>Carrinho B2B 3D</title>', '<title>Projetor de Cenas</title>')
rep('<h1>Carrinho <span class="tag">B2B</span> · Atacadão</h1>', '<h1 class="marca">Projetor <i>de Cenas</i><span class="cena-desc">Carrinho <span class="tag" id="h1-tag">B2B</span> · Atacadão</span></h1><span class="hist theme"><button id="h-undo" class="ico" title="Desfazer (⌘Z / Ctrl+Z)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>Desfazer</button><button id="h-redo" class="ico" title="Refazer (⇧⌘Z / Ctrl+Y)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>Refazer</button></span><button id="t-dark" class="ico" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>Modo escuro</button>')

# ---------- controls ----------
i0 = s.index('  <div class="controls">')
i1 = s.index('<span class="note" id="s-note" aria-live="polite"></span>')
i1 = s.index('</div>', i1) + len('</div>\n')
s = s[:i0] + '''  <div class="controls">
    <div class="bar" role="group" aria-label="Modelo">
      <span class="label">Modelo</span>
      <button data-modelo="b2b" aria-pressed="true">Carrinho Prancha - B2B</button>
      <button data-modelo="cesta" aria-pressed="false">Carrinho Atacadista - B2C</button>
      <button data-modelo="dois" aria-pressed="false">Os dois carrinhos</button>
      <button data-modelo="base" aria-pressed="false" title="Só a base 3D, sem carrinho">Base 3D</button>
      <button data-modelo="pers" aria-pressed="false" title="Só personagens, sem carrinho (a base 3D pode entrar junto)">Só personagens</button>
      <button id="m-base" aria-pressed="false" title="Junta a base 3D ao carrinho prancha, à cesta ou aos dois">+ Base 3D</button>
      <button data-modelo="barco" aria-pressed="false" title="Só o barco de papel (personagem dentro é opcional)">Barco de papel</button>
      <button id="m-barco" aria-pressed="false" title="Junta o barco de papel aos objetos da cena">+ Barco de papel</button>
      <span class="telas addp" role="group" aria-label="Loja Atacadão"><span class="sub">+ Loja Atacadão</span><button id="m-loja" aria-pressed="false" title="Liga ou desliga a fachada da loja Atacadão atrás dos objetos, em tamanho real">Loja</button><button data-loja="G" aria-pressed="false" title="Loja grande · 58 m · 10 pilares">Grande 58 m</button><button data-loja="M" aria-pressed="false" title="Loja média · 46 m · 8 pilares">Média 46 m</button><button data-loja="P" aria-pressed="false" title="Loja pequena · 34 m · 6 pilares">Pequena 34 m</button><button data-loja="F" aria-pressed="false" title="Fachada longa com o logo deitado · já vem no ângulo da imagem de referência">Fachada Filmes</button><button data-loja="Q" aria-pressed="false" title="Fachada com o A sobre o nome, prédio quase quadrado · já vem no ângulo da imagem de referência">Fachada média quadrada</button><button data-loja="S" aria-pressed="false" title="Fachada com o A sobre o nome, prédio estreito · já vem no ângulo da imagem de referência">Fachada pequena</button></span>
      <span class="telas addp" role="group" aria-label="Adicionar personagem"><span class="sub">+ Personagem</span><button data-addp="homem" title="Adulto · homem · 1,78 m">Homem</button><button data-addp="mulher" title="Adulta · mulher · 1,65 m">Mulher</button><button data-addp="c8" title="Criança de 8 anos · 1,28 m">Criança 8 anos</button><button data-addp="c4" title="Criança de 4 anos · 1,03 m">Criança 4 anos</button></span>
      <span class="telas addp" role="group" aria-label="Adicionar sacola"><span class="sub">+ Sacola</span><button data-adds="juntas" title="Sacola retornável Atacadão · 48 × 42 × 18 cm · alças levantadas">Sacola Atacadão</button><button data-adds="abaixadas" title="Sacola Atacadão com as alças caídas">Sacola Atacadão - Alças caídas</button><button data-adds="banheira:homem:mulher" title="Sacola Atacadão gigante cheia de gelo, cerveja, refrigerante e água, com duas pessoas dentro, como numa banheira de hidromassagem">Sacola Atacadão - Piscina</button><button data-adds="caiaque:homem:mulher" title="Sacola Atacadão gigante, com o mesmo formato da sacola, usada como caiaque por duas pessoas remando, uma atrás da outra">Sacola Atacadão - Barco</button></span>
      <span class="telas addp" role="group" aria-label="Adicionar objeto"><span class="sub">+ Objeto</span><button data-adds="carteira" title="Carteira escolar gigante e baixa · tampo branco 1,80 × 1,35 m com borda amarela, pernas curtas de aço cinza, porta-livros aramado · 1,19 m de altura">Carteira escolar</button></span>
      <span id="telas" class="telas" role="group" aria-label="Telas"><span class="sub">Tela</span><button data-tela="1" aria-pressed="false" title="Prancha em primeiro plano, cesta em segundo">1 · prancha na frente</button><button data-tela="2" aria-pressed="false" title="Cesta em primeiro plano, prancha em segundo">2 · cesta na frente</button></span>
    </div>
    <div class="bar" role="group" aria-label="Ângulo">
      <span class="label">Ângulo</span>
      <button id="v-foto" data-view="305,15" aria-pressed="true">Como a foto</button>
      <button id="v-frente" data-view="0,4">Frontal</button>
      <button id="v-34" data-view="322,16">3/4 direita</button>
      <button id="v-34e" data-view="38,16">3/4 esquerda</button>
      <button id="v-lat" data-view="270,4">Lateral direita</button>
      <button id="v-late" data-view="90,4">Lateral esquerda</button>
      <button id="v-t34" data-view="218,16">3/4 traseira dir.</button>
      <button id="v-t34e" data-view="142,16">3/4 traseira esq.</button>
      <button id="v-tras" data-view="180,12">Traseira (alça)</button>
      <button id="v-alto" data-view="90,89">Top view</button>
      <button id="v-plongee" data-view="315,42">Plongée</button>
      <button id="v-contra" data-view="325,-10,2.8,0.7">Contra-plongée</button>
      <button id="v-rot" aria-pressed="false">Girar sozinho</button>
    </div>
    <div class="bar" role="group" aria-label="Lente">
      <span class="label">Lente</span>
      <label class="rng" id="r-lens"><input type="range" min="0" max="13" step="1" value="7" aria-label="Lente da câmera"><output></output></label>
      <button data-lens="0">Fisheye</button><button data-lens="14">14</button><button data-lens="24">24</button><button data-lens="30">30</button><button data-lens="35" aria-pressed="true">35</button><button data-lens="50">50</button><button data-lens="85">85</button><button data-lens="135">135</button>
    </div>
    <div class="bar" id="g-mola" role="group" aria-label="Mola da prancha">
      <span class="label">Mola</span>
      <button id="m-alta" aria-pressed="true">Em pé</button>
      <button id="m-baixa" aria-pressed="false">Abaixada</button>
    </div>
    <div class="bar" role="group" aria-label="Carga">
      <span class="label">Carga</span>
      <button id="c-on" aria-pressed="false">Com produtos</button>
      <button id="c-rand" class="accent">Sortear produtos</button>
    </div>
    <div class="bar" role="group" aria-label="Personagem">
      <span class="label">Personagem</span>
      <button data-pessoa="0" aria-pressed="true">Sem</button>
      <button data-pessoa="1.6" aria-pressed="false">1,60 m</button>
      <button data-pessoa="1.75" aria-pressed="false">1,75 m</button>
      <button data-pessoa="1.9" aria-pressed="false">1,90 m</button>
    </div>
    <div class="bar" role="group" aria-label="Composição">
      <span class="label">Composição</span>
      <label class="rng" id="c-esc" title="Duplo clique volta a 100%">Escala dos dois <input type="range" min="25" max="300" step="1" value="100"><output></output></label>
      <select id="c-comp" aria-label="Composição dos dois carrinhos"><option value="">Os dois carrinhos em…</option><option value="lado34">Lado a lado · 3/4</option><option value="ladofr">Lado a lado · frontal</option><option value="fila">Fila · de perfil</option><option value="diag">Diagonal em profundidade</option><option value="frente">Frente a frente</option><option value="costas">Costas com costas</option><option value="pfrente">Prancha na frente, cesta ao fundo</option><option value="cfrente">Cesta na frente, prancha ao fundo</option><option value="v">Em V, abertos para a câmera</option></select>
      <span class="note">Gizmo no canto da cena: arraste para girar o carrinho selecionado, clique em X, Y ou Z. Clique num carrinho na cena para selecioná-lo.</span>
    </div>
    <div class="bar cartctl" id="g-cart-b2b" data-k="b2b" role="group" aria-label="Carrinho Prancha - B2B">
      <span class="label">Carrinho Prancha - B2B</span>
      <select class="c-ang" aria-label="Ângulo do carrinho prancha"><option value="">Ângulo…</option><option value="frente">Frontal</option><option value="34">3/4 direita</option><option value="34e">3/4 esquerda</option><option value="lado">Lateral direita</option><option value="ladoe">Lateral esquerda</option><option value="t34">3/4 traseira dir.</option><option value="t34e">3/4 traseira esq.</option><option value="tras">Traseira</option></select>
      <label class="rng" data-n="prof">Profundidade <input type="range" min="-3" max="15" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="lat">Lateral <input type="range" min="-6" max="6" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="giro">Giro <input type="range" min="-180" max="180" step="1" value="0"><output></output></label>
      <label class="rng" data-n="escala" title="Duplo clique volta a 100%">Escala <input type="range" min="25" max="300" step="1" value="100"><output></output></label>
      <button class="c-centro">Centralizar</button>
    </div>
    <div class="bar cartctl" id="g-cart-cesta" data-k="cesta" role="group" aria-label="Carrinho Atacadista - B2C">
      <span class="label">Carrinho Atacadista - B2C</span>
      <select class="c-ang" aria-label="Ângulo do carrinho cesta"><option value="">Ângulo…</option><option value="frente">Frontal</option><option value="34">3/4 direita</option><option value="34e">3/4 esquerda</option><option value="lado">Lateral direita</option><option value="ladoe">Lateral esquerda</option><option value="t34">3/4 traseira dir.</option><option value="t34e">3/4 traseira esq.</option><option value="tras">Traseira</option></select>
      <label class="rng" data-n="prof">Profundidade <input type="range" min="-3" max="15" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="lat">Lateral <input type="range" min="-6" max="6" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="giro">Giro <input type="range" min="-180" max="180" step="1" value="0"><output></output></label>
      <label class="rng" data-n="escala" title="Duplo clique volta a 100%">Escala <input type="range" min="25" max="300" step="1" value="100"><output></output></label>
      <button class="c-centro">Centralizar</button>
    </div>
    <div class="bar cartctl" id="g-cart-base" data-k="base" role="group" aria-label="Base 3D">
      <span class="label">Base 3D</span>
      <select class="c-ang" aria-label="Ângulo do base 3D"><option value="">Ângulo…</option><option value="frente">Frontal</option><option value="34">3/4 direita</option><option value="34e">3/4 esquerda</option><option value="lado">Lateral direita</option><option value="ladoe">Lateral esquerda</option><option value="t34">3/4 traseira dir.</option><option value="t34e">3/4 traseira esq.</option><option value="tras">Traseira</option></select>
      <label class="rng" data-n="prof">Profundidade <input type="range" min="-3" max="15" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="lat">Lateral <input type="range" min="-6" max="6" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="giro">Giro <input type="range" min="-180" max="180" step="1" value="0"><output></output></label>
      <label class="rng" data-n="escala" title="Duplo clique volta a 100%">Escala <input type="range" min="25" max="300" step="1" value="100"><output></output></label>
      <span class="cores">Cor <button data-cor="#C8281E" title="Vermelho" style="--c:#C8281E"></button><button data-cor="#009A44" title="Verde Atacadão" style="--c:#009A44"></button><button data-cor="#FF671F" title="Laranja" style="--c:#FF671F"></button><button data-cor="#F2F2EE" title="Branco" style="--c:#F2F2EE"></button><button data-cor="#1F2421" title="Preto" style="--c:#1F2421"></button><input type="color" id="base-cor" value="#C8281E" aria-label="Outra cor da base"></span>
      <button class="c-centro">Centralizar</button>
    </div>
    <div class="bar cartctl" id="g-cart-barco" data-k="barco" role="group" aria-label="Barco de papel">
      <span class="label">Barco de papel</span>
      <select class="c-ang" aria-label="Ângulo do barco"><option value="">Ângulo…</option><option value="frente">Frontal (proa)</option><option value="34">3/4 direita</option><option value="34e">3/4 esquerda</option><option value="lado">Lateral direita</option><option value="ladoe">Lateral esquerda</option><option value="t34">3/4 traseira dir.</option><option value="t34e">3/4 traseira esq.</option><option value="tras">Traseira (popa)</option></select>
      <label class="rng" data-n="prof">Profundidade <input type="range" min="-3" max="15" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="lat">Lateral <input type="range" min="-6" max="6" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="giro">Giro <input type="range" min="-180" max="180" step="1" value="0"><output></output></label>
      <label class="rng" data-n="escala" title="Duplo clique volta a 100%">Escala <input type="range" min="10" max="300" step="1" value="100"><output></output></label>
      <button class="c-centro">Centralizar</button>
      <span class="bpers"><button id="b-pers" aria-pressed="false" title="Põe um personagem dentro do barco, quase da altura da vela do meio">Personagem no barco</button>
      <select id="b-tipo" aria-label="Tipo do personagem no barco"></select><select id="b-pose" aria-label="Pose do personagem no barco"></select>
      <label class="rng" id="b-tam" title="Altura do personagem em relação à vela do meio · duplo clique volta a 92%">Tamanho <input type="range" min="40" max="140" step="1" value="92"><output></output></label></span>
    </div>
    <div class="bar cartctl" id="g-cart-loja" data-k="loja" role="group" aria-label="Loja Atacadão" hidden>
      <span class="label">Loja Atacadão</span>
      <select id="lj-tam" aria-label="Tamanho da loja"><option value="G">Grande · 58 m · 10 pilares</option><option value="M">Média · 46 m · 8 pilares</option><option value="P">Pequena · 34 m · 6 pilares</option><option value="F">Fachada Filmes</option><option value="Q">Fachada média quadrada</option><option value="S">Fachada pequena</option></select>
      <button id="lj-ver" title="Câmera de frente para a loja, com a fachada inteira na imagem">Enquadrar loja</button><button id="lj-ref" hidden title="Câmera na mesma posição e lente da imagem de referência desta fachada">Ângulo da imagem</button><select id="lj-luz" aria-label="Iluminação da loja" title="Esquema de iluminação da loja"><option value="dia">Luz: Dia</option><option value="tarde">Luz: Fim de tarde</option><option value="nublado">Luz: Nublado</option><option value="noite">Luz: Noite · luzes acesas</option></select>
      <select class="c-ang" aria-label="Ângulo da loja"><option value="">Ângulo…</option><option value="frente">Frontal</option><option value="34">3/4 direita</option><option value="34e">3/4 esquerda</option><option value="lado">Lateral direita</option><option value="ladoe">Lateral esquerda</option></select>
      <label class="rng" data-n="prof">Profundidade <input type="range" min="-10" max="120" step="0.1" value="0"><output></output></label>
      <label class="rng" data-n="lat">Lateral <input type="range" min="-60" max="60" step="0.1" value="0"><output></output></label>
      <label class="rng" data-n="giro">Giro <input type="range" min="-180" max="180" step="1" value="0"><output></output></label>
      <label class="rng" data-n="escala" title="Duplo clique volta a 100% (tamanho real)">Escala <input type="range" min="5" max="200" step="1" value="100"><output></output></label>
      <span class="lj-mover" role="group" aria-label="Mover a loja"><span class="sub">Mover (segure)</span>
        <button data-lj="lat:-1" title="Mover a loja para a esquerda (segure)" aria-label="Loja para a esquerda">◀</button><button data-lj="lat:1" title="Mover a loja para a direita (segure)" aria-label="Loja para a direita">▶</button>
        <button data-lj="prof:1" title="Afastar a loja, mais para trás (segure)" aria-label="Afastar a loja">▲</button><button data-lj="prof:-1" title="Trazer a loja para a frente (segure)" aria-label="Trazer a loja para a frente">▼</button>
        <button data-lj="giro:1" title="Girar a loja para a esquerda (segure)" aria-label="Girar a loja para a esquerda">↺</button><button data-lj="giro:-1" title="Girar a loja para a direita (segure)" aria-label="Girar a loja para a direita">↻</button>
        <button class="lj-drag" aria-pressed="false" title="Trava a câmera para você arrastar a loja na cena com o mouse (scroll gira)">✋ Arrastar na cena</button></span>
      <button class="c-centro">Centralizar</button>
    </div>
    <div class="bar" role="group" aria-label="Imagem">
      <span class="label">Imagem</span>
      <button id="s-shot" class="accent ico" title="Exportar a cena como PNG · abre a janela Salvar como para escolher onde salvar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>Exportar PNG</button>
      <button id="s-transp" aria-pressed="true">Fundo transparente</button>
      <button id="s-cada" class="ico" title="Um PNG para cada objeto da cena, cada um sozinho · pergunta a pasta onde salvar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg>PNG de cada objeto</button>
      <button id="s-thumbs" aria-pressed="true">Telinhas</button>
      <span class="note" id="s-note" aria-live="polite"></span>
      <span class="prop" role="group" aria-label="Proporção da imagem"><span class="sub">Proporção</span><button data-prop="">Livre</button><button data-prop="16:9">16:9</button><button data-prop="9:16">9:16</button><button data-prop="3:4">3:4</button><button data-prop="4:3">4:3</button><button data-prop="5:4">5:4</button><button data-prop="4:5">4:5</button><button data-prop="1:1">1:1</button></span>
    </div>
    <div class="bar" id="c-kv" role="group" aria-label="KV de referência">
      <span class="label">KV de referência</span>
      <button id="kv-add" class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>Anexar imagem</button>
      <input type="file" id="kv-file" accept="image/*" hidden>
      <button id="kv-eye" class="kv-on ico" aria-pressed="true" title="Mostrar ou ocultar o KV na cena"><svg class="eye-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><svg class="eye-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.5 17.5 0 0 1-3.2 4.2M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg><span>KV visível</span></button>
      <button id="kv-segue" class="kv-on" aria-pressed="true">Câmera segue o corte</button>
      <button id="kv-atras" class="kv-on" aria-pressed="true">Atrás da cena</button>
      <button id="kv-sobre" class="kv-on" aria-pressed="false">Sobre a cena</button>
      <label class="rng kv-on" id="kv-op">Opacidade <input type="range" min="5" max="100" step="1" value="100"><output></output></label>
      <button id="kv-png" class="kv-on" aria-pressed="false">KV no PNG</button>
      <button id="kv-del" class="kv-on">Remover</button>
      <span class="note" id="kv-note" aria-live="polite"></span>
    </div>
    <div class="bar" role="group" aria-label="Grid">
      <span class="label">Grid</span>
      <button id="g-on" aria-pressed="false">Grid</button>
      <select id="g-tpl" aria-label="Modelo de grid">
        <optgroup label="Ponto de fuga · câmera e lente se ajustam">
          <option value="tunel2d">Túnel 1 ponto · original (referência)</option>
          <option value="tunel">Túnel 1 ponto · 3D · 35 mm</option>
          <option value="corredor">Corredor de loja · 1 ponto · 24 mm</option>
          <option value="chao">Chão 1 ponto · altura do carrinho · 35 mm</option>
          <option value="olho">Chão 1 ponto · altura do olho · 50 mm</option>
          <option value="comodo">Cômodo 1 ponto · 24 mm</option>
          <option value="dois">2 pontos · 3/4 clássico · 35 mm</option>
          <option value="dois50">2 pontos · lateral suave · 50 mm</option>
          <option value="dois18">2 pontos · grande-angular baixo · 18 mm</option>
          <option value="tres">3 pontos · plongée · 28 mm</option>
          <option value="zenital">3 pontos · quase top view · 35 mm</option>
          <option value="contra">3 pontos · contra-plongée · 20 mm</option>
        </optgroup>
        <optgroup label="Ângulos de câmera · referências">
          <option value="verme">Vista de verme · olhando para cima · 18 mm</option>
          <option value="rente">Nível do chão · câmera rente · 24 mm</option>
          <option value="heroi">Herói · contra-plongée leve · 28 mm</option>
          <option value="drone">Drone · vista aérea · 24 mm</option>
          <option value="topo">Top-down · de cima · 35 mm</option>
          <option value="retrato">Retrato · altura do olho · 85 mm</option>
          <option value="tele">Tele comprimida · 135 mm</option>
          <option value="loja">Loja Atacadão · 3/4 de frente · 35 mm</option>
        </optgroup>
        <optgroup label="Composição">
          <option value="comp">Terços</option>
          <option value="aurea">Proporção áurea</option>
          <option value="quad">Quadriculado</option>
          <option value="cortes">Cortes de mídia (9:16 · 4:5 · 1:1)</option>
        </optgroup>
      </select>
      <button id="g-chao3d" aria-pressed="false">Chão 3D</button>
      <select id="g-cen" aria-label="Cenário 3D">
        <option value="nenhum">Cenário 3D: nenhum</option>
        <option value="sala">Sala de aula · olho de peixe</option>
        <option value="tunel">Túnel curvo · 14 mm</option>
        <option value="radial">Piso radial · contra-plongée</option>
        <option value="caixa">Caixa · plongée olho de peixe</option>
        <option value="rua">Rua · 1 ponto · 24 mm</option>
        <option value="praca">Praça · 2 e 3 pontos · 24 mm</option>
        <option value="ratinho">Merchan - Ratinho · estúdio de TV · 35 mm</option>
        <option value="estudio">Estúdio infinito · fundo curvo · 50 mm</option>
        <option value="corredor">Corredor de vidro · 1 ponto · 28 mm</option>
        <option value="quarto">Quarto · linha do olho baixa · 24 mm</option>
        <option value="campo">Campo · storyboard rente ao chão · 18 mm</option>
      </select>
      <select id="g-cencor" aria-label="Cor do cenário 3D" hidden>
        <option value="modelo">Cor da referência</option><option value="vermelho">Vermelho</option><option value="preto">Preto</option><option value="cinza">Cinza</option><option value="azul">Azul</option><option value="laranja">Laranja</option><option value="verde">Verde</option><option value="branco">Branco</option>
      </select>
      <button id="g-cencam" hidden>Câmera da referência</button>
    </div>
    <div class="bar" id="g-tools" role="group" aria-label="Ajuste do grid" hidden>
      <span class="label">Ajuste</span>
      <button id="g-edit" aria-pressed="false">Mover pontos</button>
      <button id="g-lock" class="accent" aria-pressed="false">Encaixar câmera</button>
      <button id="g-virar" disabled>Virar carrinho 90°</button>
      <label class="rng" id="r-lente">Lente <input type="range" min="14" max="135" step="1"><output></output></label>
      <label class="rng" id="r-giro">Giro <input type="range" min="-89" max="89" step="0.5"><output></output></label>
      <label class="rng" id="r-incl">Inclinação <input type="range" min="-40" max="87" step="0.5"><output></output></label>
      <label class="rng" id="r-faixa">Teto <input type="range" min="180" max="400" step="5"><output></output></label>
      <label class="rng" id="r-fundo">Largura <input type="range" min="200" max="900" step="10"><output></output></label>
      <label class="rng" id="r-dens">Densidade <input type="range" min="6" max="60" step="1"><output></output></label>
      <label class="rng" id="r-opac">Opacidade <input type="range" min="10" max="100" step="1"><output></output></label>
      <select id="g-cor" aria-label="Cor do grid">
        <option value="cinza">Cinza</option><option value="verde">Verde</option><option value="laranja">Laranja</option><option value="branco">Branco</option>
      </select>
      <button id="g-png" aria-pressed="false">Grid no PNG</button>
      <button id="g-reset">Restaurar modelo</button>
      <span class="note" id="g-note" aria-live="polite"></span>
    </div>
''' + s[i1:]

# ---------- JS: original code adjustments ----------
rep("const state = { mola: 'alta', caixas: false };", "const state = { mola: 'alta', caixas: false, modelo: 'b2b', pessoa: 0, lente: 7, pers: [] };")
rep("controls.minDistance = 0.8; controls.maxDistance = 7;\ncontrols.maxPolarAngle = Math.PI * 0.495;",
    "controls.minDistance = 0.4; controls.maxDistance = 30;\ncontrols.maxPolarAngle = Math.PI * 0.6;")
rep("const body = new THREE.Mesh(new RoundedBoxGeometry(L, H, W, 2, 0.006), kraftMat());",
    "const body = new THREE.Mesh(new RoundedBoxGeometry(L, H, W, 2, 0.006), Math.random() < 0.3 ? productMat() : kraftMat());")
rep('''function viewFrom(az, el, animate = true) {
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el), r = 3.3;
  const to = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)).multiplyScalar(r).add(TARGET);
  if (!animate || reduceMotion) { camera.position.copy(to); controls.target.copy(TARGET); return; }
  tween = { from: camera.position.clone(), fromT: controls.target.clone(), to, t0: performance.now(), dur: 650 };
}''', '''function viewFrom(az, el, animate = true, dist = 3.3, ty = TARGET.y) {
  const pers = state.pessoa > 0 || state.pers.length > 0;
  const tgt = TARGET.clone(); tgt.y = ty;
  if (pers) { tgt.x -= 0.3; tgt.y += 0.12; }
  const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el), r = dist * lensDist() * (pers ? 1.4 : 1);
  const to = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)).multiplyScalar(r).add(tgt);
  if (!animate || reduceMotion) { camera.position.copy(to); controls.target.copy(tgt); return; }
  tween = { from: camera.position.clone(), fromT: controls.target.clone(), to, toT: tgt, t0: performance.now(), dur: 650 };
}''')
rep('''  camera.fov = w / h < 0.9 ? 42 : 30;
  camera.updateProjectionMatrix();
''', '''  lensFov();
  camera.updateProjectionMatrix();
  gridOnResize();
''')
rep("controls.target.lerpVectors(tween.fromT, TARGET, s);", "controls.target.lerpVectors(tween.fromT, tween.toT, s);")
rep("renderer.render(scene, camera);", "renderFrame();", 2)
rep('''  views.forEach(x => press(x, x === b));
  const [az, el] = b.dataset.view.split(',').map(Number);
  viewFrom(az, el);''', '''  if (grid.locked) setLock(false);
  views.forEach(x => press(x, x === b));
  const [az, el, d, ty] = b.dataset.view.split(',').map(Number);
  viewFrom(az, el, true, d || 3.3, ty || TARGET.y);''')
rep("rot.addEventListener('click', () => { controls.autoRotate",
    "rot.addEventListener('click', () => { if (grid.locked || grid.camLock) return; controls.autoRotate")
rep("  if (carts.alta) { carts.alta.visible = m === 'alta'; carts.baixa.visible = m === 'baixa'; }\n", "  applyVis();\n")
rep('''  if (on) { if (!deck.children.length) randomBoxes(); setMola('baixa'); }
  deck.visible = on;''', '''  if (on) { if (!deck.children.length) randomBoxes(); if (state.modelo === 'b2b') setMola('baixa'); }
  applyVis();''')
rep("cRand.addEventListener('click', () => { randomBoxes(); setCaixas(true); });",
    "cRand.addEventListener('click', () => { randomBoxes(); refillProducts(); setCaixas(true); });")
rep("carrinho_b2b_${view}_mola-${state.mola}${state.caixas ? '_caixas' : ''}_",
    "carrinho_${state.modelo}_${view}_${LENSES[state.lente].f ? LENSES[state.lente].f + 'mm' : 'fisheye'}${state.modelo === 'b2b' ? '_mola-' + state.mola : ''}${state.caixas ? '_produtos' : ''}${state.pessoa ? '_personagem' : ''}${state.pers.some(p => p.tipo !== 'sacola') && !shotSolo ? '_personagens-' + state.pers.filter(p => p.tipo !== 'sacola').length : ''}${state.pers.some(p => p.tipo === 'sacola') && !shotSolo ? '_sacolas-' + state.pers.filter(p => p.tipo === 'sacola').length : ''}${state.comBarco && state.modelo !== 'barco' && !shotSolo ? '_barco' : ''}${barco.pers && (state.modelo === 'barco' || state.comBarco) && (!shotSolo || shotSolo === 'barco') ? '_com-personagem' : ''}${state.comLoja && !shotSolo ? '_loja-' + loja.tam : ''}${grid.inPNG && grid.on ? '_grid' : ''}${kvInPNG() ? '_kv' : ''}${shotSolo ? '_so-' + shotSolo : ''}_")
rep('''  const url = renderer.domElement.toDataURL('image/png');
''', '''  let url;
  if ((grid.inPNG && grid.on) || kvInPNG()) {
    const c = document.createElement('canvas');
    c.width = renderer.domElement.width; c.height = renderer.domElement.height;
    const g2 = c.getContext('2d');
    if (!transparent) { g2.fillStyle = stageColor(); g2.fillRect(0, 0, c.width, c.height); }
    kvDraw(g2, c.width, c.height, 'atras');                  // KV behind everything
    if (grid.inPNG && grid.on) drawGrid(g2, c.width, c.height, c.width / w);   // grid behind, carts drawn over it
    g2.drawImage(renderer.domElement, 0, 0);
    kvDraw(g2, c.width, c.height, 'sobre');
    url = c.toDataURL('image/png');
  } else url = renderer.domElement.toDataURL('image/png');
''')
rep('''  setMola(state.mola);
  deck.visible = false;''', '''  initExtras();
  setMola(state.mola);''')
rep('// ---------- screenshot ----------\n', g + '\n// ---------- screenshot ----------\n')
rep("  if (!transparent) renderer.setClearColor(new THREE.Color(stageColor()), 1);", "  if (!transparent && !(grid.inPNG && grid.on) && !kvInPNG()) renderer.setClearColor(new THREE.Color(stageColor()), 1);")
rep("  renderer.setSize(Math.round(w * k), Math.round(h * k), false);\n  if (!transparent",
    "  const [outW, outH] = kvOutSize(Math.round(w * k), Math.round(h * k));   // KV attached + following its crop: PNG at the KV's exact size\n  renderer.setSize(outW, outH, false);\n  if (!transparent")
rep("const loader = new GLTFLoader();\n", """const loader = new GLTFLoader();
// embedded textures (the handle art) decoded straight from memory: no blob: URLs, which
// sandboxed viewers (Claude preview, artifacts, some mail/chat previews) refuse to load
loader.register(parser => {
  const orig = parser.loadImageSource.bind(parser);
  parser.loadImageSource = function (i, ldr) {
    const def = this.json.images[i];
    if (def.bufferView === undefined) return orig(i, ldr);
    if (this.sourceCache[i] !== undefined) return this.sourceCache[i].then(t => t.clone());
    const mime = def.mimeType || 'image/png';
    const p = this.getDependency('bufferView', def.bufferView).then(async buf => {
      let img;
      try { img = await createImageBitmap(new Blob([buf], { type: mime }), { imageOrientation: 'none', premultiplyAlpha: 'none' }); }
      catch (e) {
        const u8 = new Uint8Array(buf); let bin = '';
        for (let k = 0; k < u8.length; k += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(k, k + 0x8000));
        img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:' + mime + ';base64,' + btoa(bin); });
      }
      const tex = new THREE.Texture(img);
      tex.needsUpdate = true; tex.userData.mimeType = mime;
      return tex;
    });
    this.sourceCache[i] = p;
    return p;
  };
  return { name: 'inline_images' };
});
""")
# Exportar PNG: sempre abre o painel com Salvar como… / Salvar / Copiar (salvar.js); "PNG de cada objeto" com pasta continua direto
rep("  } else if (window.showSaveFilePicker) {", "  }\n  shotShow(blob, name); sNote.textContent = 'Imagem pronta: escolha Salvar ou Salvar como.'; return;\n  if (window.showSaveFilePicker) {")
open(out, 'w', encoding='utf-8').write(s)
print('ok', len(s))
