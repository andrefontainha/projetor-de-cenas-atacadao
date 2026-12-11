// ---------- Barra de ferramentas lateral, no jeito do Photoshop ----------
// Icons down the left edge of the stage. Hover: name, shortcut and what it does. Click: does it, or opens a
// small menu (like Photoshop's tool groups) listing the same buttons the panel already has: nothing new to learn,
// the panel keeps working as before. Single-letter shortcuts, only when not typing.
const TB_IC = {
  mover: '<path d="M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3"/>',
  orbita: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v5h-5"/><circle cx="12" cy="12" r="2.5"/>',
  pessoa: '<circle cx="12" cy="6" r="3"/><path d="M12 9v7M7 12h10M12 16l-3 6M12 16l3 6"/>',
  objeto: '<path d="M6 8h12l-1 13H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  cenas: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M19 15l.8 1.7 1.7.8-1.7.8L19 20l-.8-1.7-1.7-.8 1.7-.8z"/>',
  angulo: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="3.5"/>',
  lente: '<circle cx="12" cy="12" r="9"/><path d="M12 3l3.5 7.5M21 12l-8 1.5M16.5 19.5L11 13M7.5 19.5l2-8.5M3 12l8-1"/>',
  grid: '<path d="M2 20L12 6l10 14M2 20h20M7 20l5-14M17 20l-5-14M4.5 16.5h15M7.2 12.6h9.6"/>',
  chao: '<path d="M2 16l10-5 10 5-10 5z"/><path d="M2 12l10-5 10 5" opacity=".45"/>',
  hdri: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  kv: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  png: '<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>',
  ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>',
};
const tbIco = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TB_IC[k]}</svg>`;
const tbQ = s => document.querySelector(s);
const tbBtns = (sel) => [...document.querySelectorAll(sel)].map(b => ({ t: b.textContent.trim(), on: b.getAttribute('aria-pressed') === 'true', go: () => b.click() }));
const tbOpts = (sel, skipEmpty = true) => { const s = tbQ(sel); if (!s) return []; return [...s.options].filter(o => !skipEmpty || o.value).map(o => ({ t: o.textContent.trim(), on: s.value === o.value, grupo: o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : '', go: () => { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); } })); };
const TOOLS = [
  { id: 'mover', k: 'V', nome: 'Ferramenta Mover', desc: 'Arraste os objetos no chão. A câmera fica parada; o scroll gira o objeto e a pinça muda o tamanho.', modo: () => grid.camLock, go: () => { if (!grid.camLock) setCamLock(true); } },
  { id: 'orbita', k: 'R', nome: 'Girar a câmera', desc: 'Arraste para girar a câmera em volta da cena. Scroll ou pinça aproxima e afasta.', modo: () => !grid.camLock, go: () => { if (grid.camLock) setCamLock(false); } },
  '|',
  { id: 'pessoa', k: 'P', nome: 'Adicionar pessoa', desc: 'Coloca um homem, uma mulher ou uma criança na cena.', menu: () => tbBtns('button[data-addp]').concat([{ t: 'Só personagens (sem carrinho)', go: () => tbQ('button[data-modelo="pers"]').click() }]) },
  { id: 'objeto', k: 'O', nome: 'Adicionar objeto', desc: 'Carrinhos, sacolas, carteira, base e barco.', menu: () => [
      ...[...document.querySelectorAll('.grupo3d[aria-label="Carrinhos"] button')].map(b => ({ t: b.textContent.trim(), on: b.getAttribute('aria-pressed') === 'true', grupo: 'Carrinhos', go: () => b.click() })),
      ...[...document.querySelectorAll('.grupo3d[aria-label="Objetos"] button, .grupo3d[aria-label="Veículos e brinquedos"] button')].map(b => ({ t: b.textContent.trim(), on: b.getAttribute('aria-pressed') === 'true', grupo: 'Objetos', go: () => b.click() })),
      ...[...document.querySelectorAll('.grupo3d[aria-label="Locais"] button')].slice(0, 4).map(b => ({ t: b.textContent.trim(), on: b.getAttribute('aria-pressed') === 'true', grupo: 'Loja', go: () => b.click() })),
    ] },
  { id: 'cenas', k: 'C', nome: 'Cenas prontas', desc: 'Troca as pessoas da cena e já ajusta a câmera e o fundo. O jeito mais rápido de começar.', menu: () => tbOpts('#cp-sel') },
  '|',
  { id: 'angulo', k: 'A', nome: 'Ângulo da câmera', desc: 'Frontal, 3/4, lateral, de cima, de baixo…', menu: () => tbBtns('button[data-view]') },
  { id: 'lente', k: 'L', nome: 'Lente', desc: 'Lente curta (18 mm) mostra mais cena; lente longa (85 mm) aproxima, como num retrato.', menu: () => tbBtns('button[data-lens]') },
  { id: 'grid', k: 'G', nome: 'Grid de perspectiva', desc: 'Linhas de fuga e enquadramentos prontos (vista de verme, drone, retrato…). Trava a câmera no ângulo escolhido.', menu: () => [{ t: 'Sem grid (câmera livre)', on: !grid.on, go: () => { const s = tbQ('#g-tpl'); s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); } }, ...tbOpts('#g-tpl')] },
  { id: 'chao', k: 'H', nome: 'Mostrar chão', desc: 'Liga ou desliga o chão preenchido. Ele não sai no PNG, a menos que você ligue "Chão no PNG".', modo: () => tbQ('#s-chaotela')?.getAttribute('aria-pressed') === 'true', go: () => tbQ('#s-chaotela')?.click() },
  '|',
  { id: 'hdri', k: 'I', nome: 'HDRI · luz e fundo', desc: 'Uma imagem 360° que ilumina os objetos e pode virar o fundo.', menu: () => [{ t: 'Anexar HDRI…', go: () => tbQ('#hd-add').click() }, ...tbOpts('#hd-pronto').map(o => ({ ...o, grupo: 'Gerados aqui' })), ...(hdri.src ? [{ t: 'Remover HDRI', go: () => tbQ('#hd-del').click() }] : [])] },
  { id: 'kv', k: 'K', nome: 'KV de referência', desc: 'Anexe o KV para ver se os objetos se encaixam na arte (ou arraste a imagem para a cena).', go: () => tbQ('#kv-add')?.click() },
  { id: 'png', k: 'E', nome: 'Exportar PNG', desc: 'Salva a imagem da cena em 3000 px, com fundo transparente.', go: () => tbQ('#s-shot')?.click() },
  '|',
  { id: 'ajuda', k: '?', nome: 'Ajuda', desc: 'Abre o assistente: pergunte como fazer qualquer coisa.', go: () => window.lumiAbrir?.() },
];
{
  const st = document.createElement('style');
  st.textContent = `
.tbar { position: absolute; left: 10px; top: 10px; z-index: 7; display: flex; flex-direction: column; flex-wrap: wrap; align-content: flex-start; gap: 2px; padding: 5px; max-height: calc(100% - 20px);
  border-radius: 14px; background: color-mix(in srgb, var(--bg, #fff) 88%, transparent); border: 1px solid var(--edge, var(--line)); box-shadow: 0 10px 30px -14px rgba(0,0,0,.5); }
.tbar .tb { position: relative; width: 34px; height: 34px; min-width: 0; padding: 0; display: grid; place-items: center; border-radius: 9px !important;
  background: transparent !important; border: 1px solid transparent !important; box-shadow: none !important; color: var(--fg) !important; }
.tbar .tb svg { width: 20px; height: 20px; }
.tbar .tb:hover { background: color-mix(in srgb, var(--fg) 10%, transparent) !important; }
.tbar .tb.ativo { background: color-mix(in srgb, var(--fg) 16%, transparent) !important; border-color: color-mix(in srgb, var(--fg) 22%, transparent) !important; }
.tbar .tb.menu::after { content: ""; position: absolute; right: 3px; bottom: 3px; border-left: 4px solid transparent; border-bottom: 4px solid currentColor; opacity: .6; }
.tbar .tsep { height: 1px; width: 24px; margin: 3px 5px; background: color-mix(in srgb, var(--fg) 15%, transparent); }
.tb-dica { position: fixed; z-index: 60; max-width: 250px; padding: 8px 10px; border-radius: 10px; pointer-events: none;
  background: #12141c; color: #eef0f7; font: 400 0.76rem/1.35 var(--body, system-ui); box-shadow: 0 10px 30px -10px rgba(0,0,0,.6);
  border: 1px solid rgba(255,255,255,.12); }
.tb-dica b { font-weight: 700; } .tb-dica kbd { float: right; margin-left: 12px; font: 700 0.68rem var(--mono, monospace); opacity: .75; }
.tb-dica span { display: block; margin-top: 3px; color: #b9bfd2; }
.tb-menu { position: fixed; z-index: 61; min-width: 230px; max-height: 70vh; overflow: auto; padding: 6px; border-radius: 12px;
  background: #1b1e28; color: #eef0f7; border: 1px solid rgba(255,255,255,.14); box-shadow: 0 16px 40px -12px rgba(0,0,0,.7); font: 500 0.84rem/1.2 var(--body, system-ui); }
.tb-menu .tm-g { font: 700 0.62rem var(--mono, monospace); text-transform: uppercase; letter-spacing: .06em; color: #9aa0b4; padding: 8px 10px 4px; }
.tb-menu button { display: flex; width: 100%; align-items: center; gap: 10px; padding: 7px 10px; border-radius: 8px !important; text-align: left;
  background: transparent !important; border: 0 !important; box-shadow: none !important; color: inherit !important; font: inherit; }
.tb-menu button:hover, .tb-menu button:focus-visible { background: rgba(124,108,255,.28) !important; outline: none; }
.tb-menu button .ck { width: 14px; color: #6ea8ff; font-weight: 700; }
.stage .hint { left: var(--tbw, 62px) !important; } .stage .meta { left: var(--tbw, 62px) !important; }
`;
  document.head.appendChild(st);
  const stg = document.querySelector('.stage');
  const bar = document.createElement('div'); bar.className = 'tbar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Ferramentas'); bar.setAttribute('aria-orientation', 'vertical');
  const dica = document.createElement('div'); dica.className = 'tb-dica'; dica.hidden = true; document.body.appendChild(dica);
  let menuEl = null, dicaT = 0;
  const fechaMenu = () => { if (menuEl) { menuEl.remove(); menuEl = null; } };
  const abreMenu = (tool, btn) => {
    fechaMenu(); dica.hidden = true;
    const itens = tool.menu(); if (!itens.length) return;
    menuEl = document.createElement('div'); menuEl.className = 'tb-menu'; menuEl.setAttribute('role', 'menu'); menuEl.setAttribute('aria-label', tool.nome);
    let g = null;
    for (const it of itens) {
      if (it.grupo && it.grupo !== g) { g = it.grupo; const h = document.createElement('div'); h.className = 'tm-g'; h.textContent = g; menuEl.appendChild(h); }
      const b = document.createElement('button'); b.setAttribute('role', 'menuitem');
      const ck = document.createElement('span'); ck.className = 'ck'; ck.textContent = it.on ? '✓' : '';
      const tx = document.createElement('span'); tx.textContent = it.t;
      b.append(ck, tx);
      b.addEventListener('click', () => { fechaMenu(); it.go(); });
      menuEl.appendChild(b);
    }
    document.body.appendChild(menuEl);
    const r = btn.getBoundingClientRect(), mh = menuEl.offsetHeight;
    const mw = menuEl.offsetWidth, cabe = r.right + 8 + mw <= innerWidth - 8;   // narrow screens: open below/above the button
    menuEl.style.left = (cabe ? r.right + 8 : Math.max(8, Math.min(r.left, innerWidth - mw - 8))) + 'px';
    menuEl.style.top = (cabe ? Math.max(8, Math.min(r.top, innerHeight - mh - 8)) : (r.bottom + 6 + mh <= innerHeight - 8 ? r.bottom + 6 : Math.max(8, r.top - mh - 6))) + 'px';
    menuEl.querySelector('button')?.focus();
  };
  for (const tool of TOOLS) {
    if (tool === '|') { const s = document.createElement('div'); s.className = 'tsep'; bar.appendChild(s); continue; }
    const b = document.createElement('button'); b.className = 'tb' + (tool.menu ? ' menu' : ''); b.dataset.tool = tool.id;
    b.innerHTML = tbIco(tool.id); b.setAttribute('aria-label', `${tool.nome} (${tool.k})`);
    if (tool.menu) b.setAttribute('aria-haspopup', 'menu');
    b.addEventListener('click', e => { e.stopPropagation(); if (tool.menu) { menuEl && menuEl.getAttribute('aria-label') === tool.nome ? fechaMenu() : abreMenu(tool, b); } else { fechaMenu(); tool.go(); } sync(); });
    b.addEventListener('pointerenter', () => {
      clearTimeout(dicaT);
      dicaT = setTimeout(() => {
        if (menuEl) return;
        dica.innerHTML = ''; const n = document.createElement('b'); n.textContent = tool.nome; const k = document.createElement('kbd'); k.textContent = tool.k; const d = document.createElement('span'); d.textContent = tool.desc;
        dica.append(k, n, d); dica.hidden = false;
        const r = b.getBoundingClientRect(); dica.style.left = (r.right + 10) + 'px'; dica.style.top = Math.max(8, r.top + r.height / 2 - dica.offsetHeight / 2) + 'px';
      }, 350);
    });
    b.addEventListener('pointerleave', () => { clearTimeout(dicaT); dica.hidden = true; });
    tool.el = b; bar.appendChild(b);
  }
  stg.appendChild(bar);
  new ResizeObserver(() => stg.style.setProperty('--tbw', (bar.offsetWidth + 20) + 'px')).observe(bar);
  ['pointerdown', 'wheel'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation(), { passive: ev === 'wheel' }));   // the toolbar never moves the camera
  document.addEventListener('pointerdown', e => { if (menuEl && !menuEl.contains(e.target)) fechaMenu(); });
  const sync = () => { for (const t of TOOLS) if (t.el && t.modo) t.el.classList.toggle('ativo', !!t.modo()); };
  setInterval(sync, 500); sync();
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { fechaMenu(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
    const t = TOOLS.find(x => x !== '|' && x.k.toLowerCase() === e.key.toLowerCase());
    if (!t) return;
    e.preventDefault(); t.el.click();
  });
}
