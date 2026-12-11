// ---------- abas: the 17 control bars split into 4 simple steps (Montar · Mexer · Câmera · Foto) ----------
// Easy enough for an 8-year-old: one step at a time, big buttons with an emoji and a number, a short "what to do" line,
// advanced bars hidden until "Modo avançado" is on, a big "Salvar foto" button on the stage, and friendly toasts.
// Bars keep their own `hidden` logic (other modules toggle it); the tab only adds the class .aba-off on top of it.
{
  const box = document.querySelector('.controls');
  const css = document.createElement('style');
  css.textContent = `
.controls > .bar.aba-off { display: none !important; }
.abas, .aba-dica, .aba-vazio { flex-basis: 100%; width: 100%; box-sizing: border-box; }
.abas { position: sticky; top: 0; z-index: 5; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; padding: 4px 0 6px; background: var(--bg); flex-shrink: 0; }
.abas .aba { display: flex; flex-direction: column; align-items: center; gap: 1px; min-height: 64px; padding: 6px 4px; border-radius: 14px; border: 2px solid var(--line); background: var(--chip); font-weight: 700; position: relative; }
.abas .aba .aba-ico { font-size: 1.45rem; line-height: 1; }
.abas .aba .aba-n { position: absolute; top: 4px; left: 7px; font-size: 0.68rem; color: var(--muted); }
.abas .aba .aba-nome { font-size: 0.9rem; }
.abas .aba[aria-selected="true"] { background: var(--green); border-color: var(--green); color: var(--on-green, #fff); }
.abas .aba[aria-selected="true"] .aba-n { color: inherit; opacity: 0.8; }
.abas .aba.pulsa { animation: abaPulsa 0.9s ease 2; }
@keyframes abaPulsa { 50% { transform: scale(1.08); box-shadow: 0 0 0 4px color-mix(in srgb, var(--orange) 45%, transparent); } }
@media (prefers-reduced-motion: reduce) { .abas .aba.pulsa { animation: none; outline: 3px solid var(--orange); } }
.aba-dica { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.92rem; line-height: 1.3; padding: 2px 2px 4px; flex-shrink: 0; }
.aba-dica .aba-adv { font-size: 0.78rem; color: var(--muted); white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; cursor: pointer; }
.aba-dica .aba-adv input { width: 18px; height: 18px; accent-color: var(--green); }
.aba-vazio { padding: 18px 14px; border: 2px dashed var(--line); border-radius: 14px; text-align: center; font-size: 0.95rem; display: flex; flex-direction: column; gap: 10px; align-items: center; flex-shrink: 0; }
.aba-vazio[hidden] { display: none; }
.controls .bar button, .controls .bar select { min-height: 44px; font-size: 0.95rem; }
.controls .bar button[aria-pressed="true"]:not(.ico):not(.cp-card)::before { content: "✓ "; font-weight: 700; }
.controls .rng { font-size: 0.9rem; }
.controls .rng input[type=range] { height: 28px; }
.controls .bar > .label { font-size: 0.8rem !important; }
.controls .bar select { border-radius: 10px; padding: 6px 10px; border: 1px solid var(--line); background: var(--chip); color: var(--fg); font: 500 0.9rem var(--body); }
.controls .bar[aria-label="Modelo"] > .telas.addp { display: flex; flex-wrap: wrap; gap: 6px; flex-basis: 100%; align-items: center; }
.controls .bar[aria-label="Modelo"] > .telas.addp > .sub { flex-basis: 100%; font-size: 0.85rem; font-weight: 700; color: var(--fg); margin: 4px 0 0; }
.toast { position: absolute; left: 50%; bottom: 18px; transform: translate(-50%, 20px); opacity: 0; pointer-events: none; background: var(--fg); color: var(--bg); padding: 10px 16px; border-radius: 999px; font-size: 0.95rem; transition: opacity 0.2s, transform 0.2s; z-index: 6; max-width: 90%; text-align: center; }
.toast.on { opacity: 1; transform: translate(-50%, 0); }
.foto-grande { position: absolute; top: 10px; right: 10px; z-index: 6; min-height: 48px; padding: 10px 18px !important; font-size: 1rem !important; font-weight: 700 !important; background: var(--orange) !important; border-color: var(--orange) !important; color: #fff !important; box-shadow: 0 4px 14px rgba(0,0,0,0.18); }
.foto-grande span { font-size: 1.2rem; }
`;
  document.head.appendChild(css);
  const ABAS = [
    { id: 'montar', n: 1, ico: '🧩', nome: 'Montar', dica: 'Escolha uma cena pronta ou adicione pessoas e objetos.' },
    { id: 'mexer',  n: 2, ico: '✋', nome: 'Mexer',  dica: 'Clique numa pessoa ou objeto na tela e mexa nos controles dele.' },
    { id: 'camera', n: 3, ico: '🎥', nome: 'Câmera', dica: 'Escolha de onde a câmera olha e o zoom da lente.' },
    { id: 'foto',   n: 4, ico: '📸', nome: 'Foto',   dica: 'Escolha o formato e salve a sua foto.' },
  ];
  // which step each bar lives in (by aria-label / class); adv = only in "Modo avançado"
  const MAPA = {
    'Cenas prontas': ['montar'], 'Modelo': ['montar'],
    'Carrinho prancha': ['mexer'], 'Carrinho cesta': ['mexer'], 'Base 3D': ['mexer'], 'Barco de papel': ['mexer'], 'Loja Atacadão': ['mexer'],
    'Mola da prancha': ['mexer', 1], 'Carga': ['mexer'], 'Personagem': ['mexer', 1], 'Composição': ['mexer', 1],
    'Ângulo': ['camera'], 'Lente': ['camera'], 'Grid': ['camera'], 'Ajuste do grid': ['camera', 1],
    'Imagem': ['foto'], 'KV de referência': ['foto', 1],
  };
  const where = b => b.classList.contains('cartctl') && !MAPA[b.getAttribute('aria-label')] ? ['mexer'] : (MAPA[b.getAttribute('aria-label')] || ['mexer']);
  const ST_KEY = 'carrinho.abas';
  const st = { aba: 'montar', avancado: false };
  try { Object.assign(st, JSON.parse(localStorage.getItem(ST_KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(ST_KEY, JSON.stringify(st)); } catch (e) {} };

  // ---- tab strip + help line + advanced switch ----
  const nav = document.createElement('div');
  nav.className = 'abas'; nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Passos');
  nav.innerHTML = ABAS.map(a => `<button role="tab" class="aba" data-aba="${a.id}" aria-selected="false" title="Passo ${a.n}: ${a.nome}"><span class="aba-ico" aria-hidden="true">${a.ico}</span><span class="aba-n">${a.n}</span><span class="aba-nome">${a.nome}</span></button>`).join('');
  const dica = document.createElement('div');
  dica.className = 'aba-dica';
  dica.innerHTML = `<span class="aba-txt"></span><label class="aba-adv" title="Mostra os controles técnicos: grid avançado, KV, mola, manequim antigo, escala dos dois"><input type="checkbox"> Modo avançado</label>`;
  box.prepend(nav, dica);
  const advInp = dica.querySelector('input');
  advInp.checked = st.avancado;

  function apply() {
    const A = ABAS.find(a => a.id === st.aba) || ABAS[0];
    nav.querySelectorAll('.aba').forEach(b => { const on = b.dataset.aba === A.id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    dica.querySelector('.aba-txt').textContent = A.dica;
    box.classList.toggle('modo-avancado', st.avancado);
    let visiveis = 0;
    box.querySelectorAll(':scope > .bar').forEach(b => {
      const [aba, adv] = where(b);
      const semCarrinho = b.getAttribute('aria-label') === 'Carga' && !['b2b', 'cesta', 'dois'].includes(state.modelo);
      const off = aba !== A.id || (adv && !st.avancado) || semCarrinho;
      b.classList.toggle('aba-off', off);
      if (!off && !b.hidden) visiveis++;
    });
    vazio.hidden = !(A.id === 'mexer' && !box.querySelector(':scope > .bar.cartctl:not([hidden]):not(.aba-off)'));
    if (A.id === 'mexer') focoSel();
  }
  // empty state for "Mexer" when nothing can be moved
  const vazio = document.createElement('div');
  vazio.className = 'aba-vazio'; vazio.hidden = true;
  vazio.innerHTML = 'Ainda não há nada para mexer. <button type="button">🧩 Ir para Montar</button>';
  dica.after(vazio);
  vazio.querySelector('button').addEventListener('click', () => irPara('montar'));

  function irPara(id) { st.aba = id; save(); apply(); abreAba(); box.scrollTop = 0; }
  // a step opens its own bars (only Mexer keeps the accordion of objects)
  function abreAba() { box.querySelectorAll(':scope > .bar:not(.aba-off):not(.cartctl)').forEach(b => { setFold(b, false); folds[barKey(b)] = false; }); saveFolds(); }
  nav.addEventListener('click', e => { const b = e.target.closest('.aba'); if (b) irPara(b.dataset.aba); });
  nav.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = ABAS.findIndex(a => a.id === st.aba), j = (i + (e.key === 'ArrowRight' ? 1 : ABAS.length - 1)) % ABAS.length;
    irPara(ABAS[j].id); nav.querySelector(`[data-aba="${ABAS[j].id}"]`).focus();
  });
  advInp.addEventListener('change', () => { st.avancado = advInp.checked; save(); apply(); });

  // ---- "Mexer": only the selected object's bar opens, the others fold (accordion) ----
  function focoSel() {
    const bars = [...box.querySelectorAll(':scope > .bar.cartctl:not([hidden]):not(.aba-off)')];
    if (bars.length < 2) { bars.forEach(b => setFold(b, false)); return; }
    const sel = bars.find(b => b.dataset.k === ctlKey) || bars[0];
    bars.forEach(b => setFold(b, b !== sel));
  }
  { const _sc = selectCart; selectCart = function (k) { const r = _sc.apply(this, arguments); if (st.aba === 'mexer') focoSel(); return r; }; }

  // ---- toast: friendly feedback after adding things ----
  const toast = document.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
  stage.appendChild(toast);
  let toastT = 0;
  function aviso(html, ms = 3200) {
    toast.innerHTML = html; toast.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), ms);
  }
  const pulsa = id => { const b = nav.querySelector(`[data-aba="${id}"]`); b.classList.remove('pulsa'); void b.offsetWidth; b.classList.add('pulsa'); };
  box.addEventListener('click', e => {
    const b = e.target.closest('button[data-addp], button[data-adds], #cp-sel');
    if (!b || b.id === 'cp-sel') return;
    setTimeout(() => { aviso('Pronto! Para mexer, clique em <b>✋ 2 · Mexer</b>'); pulsa('mexer'); }, 50);
  });
  document.getElementById('cp-sel')?.addEventListener('change', () => setTimeout(() => { aviso('Cena pronta! Agora é só tirar a <b>📸 foto</b>'); pulsa('foto'); }, 60));

  // ---- big "Salvar foto" on the stage: always one click away ----
  const fotoB = document.createElement('button');
  fotoB.type = 'button'; fotoB.className = 'foto-grande';
  fotoB.innerHTML = '<span aria-hidden="true">📸</span> Salvar foto';
  fotoB.title = 'Salvar a cena como imagem PNG';
  stage.appendChild(fotoB);
  fotoB.addEventListener('click', () => document.getElementById('s-shot').click());

  // ---- "Montar": the Modelo bar becomes labelled rows (what is on screen · add people · bags · objects · store) ----
  {
    const mb = box.querySelector('.bar[aria-label="Modelo"]');
    const grupo = (ico, titulo, nodes) => {
      const g = document.createElement('span'); g.className = 'telas addp grupo-modelo'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', titulo);
      g.innerHTML = `<span class="sub">${ico} ${titulo}</span>`; nodes.forEach(n => g.appendChild(n)); return g;
    };
    const q = sel => [...mb.querySelectorAll(sel)];
    const lbl = mb.querySelector(':scope > .label');
    const g1 = grupo('🛒', 'O que aparece', q(':scope > button[data-modelo]'));
    const g2 = grupo('➕', 'Juntar na cena', q(':scope > #m-base, :scope > #m-barco'));
    lbl.after(g1, g2);
    const ICO = { 'Loja Atacadão': '🏬', 'Adicionar personagem': '🧍', 'Adicionar sacola': '👜', 'Adicionar objeto': '🪑' };
    const NOME = { 'Loja Atacadão': 'Loja ao fundo', 'Adicionar personagem': 'Adicionar pessoa', 'Adicionar sacola': 'Adicionar sacola', 'Adicionar objeto': 'Adicionar objeto' };
    mb.querySelectorAll(':scope > .telas.addp:not(.grupo-modelo)').forEach(g => {
      const n = g.getAttribute('aria-label'), sub = g.querySelector('.sub');
      if (sub && ICO[n]) sub.textContent = ICO[n] + ' ' + NOME[n];
    });
    // the people row goes right after "O que aparece": it is what kids add most
    const pess = mb.querySelector('.telas[aria-label="Adicionar personagem"]'); if (pess) g2.after(pess);
  }

  // ---- words a child understands (the technical term stays in the tooltip) ----
  const ROT = { 'Cenas prontas': '⭐ Cenas prontas', 'Modelo': '🧩 O que tem na cena', 'Ângulo': '🎥 De onde a câmera olha', 'Lente': '🔍 Zoom da lente',
    'Grid': '📐 Linhas de ajuda e fundos', 'Ajuste do grid': 'Ajuste das linhas', 'Imagem': '📸 Foto', 'KV de referência': '🖼️ Imagem de guia',
    'Carga': '🥫 Produtos no carrinho', 'Mola da prancha': 'Plataforma do carrinho', 'Personagem': 'Manequim antigo', 'Composição': 'Tamanho dos dois carrinhos',
    'Carrinho prancha': '🛒 Carrinho grande', 'Carrinho cesta': '🧺 Carrinho cesta', 'Base 3D': '🟥 Plataforma colorida', 'Barco de papel': '⛵ Barco de papel', 'Loja Atacadão': '🏬 Loja' };
  const BOT = { 'v-foto': 'Como a foto', 'v-frente': 'De frente', 'v-alto': 'Visto de cima', 'v-plongee': 'De cima (fica pequeno)', 'v-contra': 'De baixo (fica gigante)',
    'm-alta': 'Alta', 'm-baixa': 'Baixa', 'c-rand': '🎲 Trocar os produtos', 's-thumbs': 'Miniaturas', 'm-base': '+ Plataforma colorida', 'm-barco': '+ Barco de papel', 's-shot': 'Salvar foto', 's-cada': 'Uma foto de cada objeto' };
  const MOD = { b2b: 'Carrinho grande', cesta: 'Carrinho cesta', dois: 'Os dois carrinhos', base: 'Só a plataforma', pers: 'Só pessoas', barco: 'Só o barco' };
  const PROP = { '16:9': '📺 TV', '9:16': '📱 Celular', '1:1': '⬛ Quadrado', '4:5': 'Post 4:5', '': 'Livre' };
  const RNG = { prof: '↕ Perto ou longe', lat: '↔ Esquerda ou direita', giro: '🔄 Virar', escala: '📏 Tamanho' };
  const renomeia = (b, txt, tec) => { if (!b || b.dataset.kid) return; if (!b.title) b.title = tec || b.textContent.trim(); b.dataset.kid = '1'; const ico = b.querySelector('svg'); b.textContent = txt; if (ico) b.prepend(ico, ' '); };
  function simplificar() {
    box.querySelectorAll(':scope > .bar').forEach(bar => {
      const lb = bar.querySelector(':scope > .label'), n = bar.getAttribute('aria-label');
      if (lb && ROT[n] && !lb.dataset.kid) { lb.dataset.kid = '1'; lb.title = lb.title || n; lb.textContent = ROT[n]; }
      if (lb && bar.classList.contains('perctl') && !lb.dataset.kid) { lb.dataset.kid = '1'; lb.textContent = (bar.classList.contains('sacctl') ? '👜 ' : '🧍 ') + lb.textContent.replace('Personagem', 'Pessoa'); }
      bar.querySelectorAll(':scope label.rng[data-n]').forEach(l => {
        const t = RNG[l.dataset.n], tn = [...l.childNodes].find(c => c.nodeType === 3 && c.textContent.trim());
        if (t && tn && !l.dataset.kid) { l.dataset.kid = '1'; l.title = l.title || tn.textContent.trim(); tn.textContent = t + ' '; }
      });
    });
    for (const [id, t] of Object.entries(BOT)) renomeia(document.getElementById(id), t);
    for (const [k, t] of Object.entries(MOD)) renomeia(box.querySelector(`button[data-modelo="${k}"]`), t);
    for (const [k, t] of Object.entries(PROP)) renomeia(box.querySelector(`button[data-prop="${k}"]`), t, k ? 'Proporção ' + k : 'Proporção livre');
  }
  simplificar();
  box.querySelectorAll('button[data-modelo]').forEach(b => b.addEventListener('click', () => setTimeout(apply, 0)));

  // bars that appear later (each new character / object) get their step too
  new MutationObserver(() => { simplificar(); apply(); }).observe(box, { childList: true });
  // bars shown / hidden by other modules (model change) → recheck the empty state
  new MutationObserver(() => { clearTimeout(apply.t); apply.t = setTimeout(apply, 30); }).observe(box, { attributes: true, subtree: false, childList: false, attributeFilter: ['hidden'] });
  box.querySelectorAll(':scope > .bar').forEach(b => new MutationObserver(() => { clearTimeout(apply.t); apply.t = setTimeout(apply, 30); }).observe(b, { attributes: true, attributeFilter: ['hidden'] }));
  apply(); abreAba();
  setTimeout(apply, 400); window.addEventListener('load', () => setTimeout(apply, 50));
}
