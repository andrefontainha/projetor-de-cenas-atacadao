// ---------- usabilidade: the same bars as before, in an order that follows the work, so nothing gets lost ----------
// Nothing is hidden, renamed or folded by force: only the order changes, with small section titles, and
// the bar of the object you click (or add) opens and scrolls into view. "Exportar PNG" also sits on the stage.
{
  const box = document.querySelector('.controls');
  const css = document.createElement('style');
  css.textContent = `
.controls > .secao { flex-basis: 100%; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); margin: 10px 2px -2px; display: flex; align-items: center; gap: 8px; }
.controls > .secao::after { content: ""; flex: 1; height: 1px; background: var(--line); }
.controls > .secao:first-child { margin-top: 0; }
.controls > .bar.achou { animation: achou 1.4s ease; }
@keyframes achou { 0%, 60% { box-shadow: 0 0 0 3px var(--accent); } 100% { box-shadow: 0 0 0 0 transparent; } }
@media (prefers-reduced-motion: reduce) { .controls > .bar.achou { animation: none; outline: 2px solid var(--accent); } }
.controls .bar .telas { flex-wrap: wrap; max-width: 100%; box-sizing: border-box; }
.controls .bar .telas.addp { flex-basis: 100%; margin-left: 0; padding-left: 0; border-left: 0; padding-top: 6px; border-top: 1px solid var(--line); }
.controls .bar .telas.addp > .sub { flex-basis: 100%; font-weight: 700; color: var(--fg); }
.controls { overflow-x: hidden; }
.controls > .bar { max-width: 100%; box-sizing: border-box; min-width: 0; }
.controls .bar select { max-width: 100%; min-width: 0; text-overflow: ellipsis; }
.controls .bar .rng { max-width: 100%; min-width: 0; flex-wrap: wrap; }
.controls .bar .rng input[type=range] { min-width: 0; max-width: 100%; }
.stage .png-rapido { position: absolute; top: 10px; right: 10px; z-index: 6; display: inline-flex; align-items: center; gap: 6px; background: var(--chip); border-color: var(--orange); box-shadow: 0 2px 10px rgba(0,0,0,0.15); }
.stage .png-rapido svg { width: 16px; height: 16px; }
`;
  document.head.appendChild(css);

  // ---- Modelo: the 3D models split into groups (Carrinhos · Humanos · Objetos · Veículos e brinquedos · Locais) ----
  {
    const mb = box.querySelector(':scope > .bar[aria-label="Modelo"]');
    if (mb) {
      const q = sel => [...mb.querySelectorAll(sel)];
      const grupo = (titulo, nodes) => {
        const g = document.createElement('span'); g.className = 'telas addp grupo3d'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', titulo);
        g.innerHTML = `<span class="sub">${titulo}</span>`; nodes.filter(Boolean).forEach(n => g.appendChild(n)); return g;
      };
      const B = sel => mb.querySelector(sel);
      const lojaG = B('.telas[aria-label="Loja Atacadão"]'), pessG = B('.telas[aria-label="Adicionar personagem"]'), sacG = B('.telas[aria-label="Adicionar sacola"]'), objG = B('.telas[aria-label="Adicionar objeto"]');
      const grupos = [
        grupo('Carrinhos', [B('button[data-modelo="b2b"]'), B('button[data-modelo="cesta"]'), B('button[data-modelo="dois"]')]),
        grupo('Humanos', [B('button[data-modelo="pers"]'), ...q('button[data-addp]')]),
        grupo('Objetos', [B('button[data-modelo="base"]'), B('#m-base'), B('button[data-adds="juntas"]'), B('button[data-adds="abaixadas"]'), B('button[data-adds="carteira"]')]),
        grupo('Veículos e brinquedos', [B('button[data-modelo="barco"]'), B('#m-barco'), B('button[data-adds^="banheira"]'), B('button[data-adds^="caiaque"]')]),
        grupo('Locais', [...(lojaG ? [...lojaG.children].filter(c => !c.classList.contains('sub')) : []), document.getElementById('g-cen'), document.getElementById('g-cencor'), document.getElementById('g-cencam')]),
      ];
      mb.querySelector(':scope > .label').after(...grupos);
      [lojaG, pessG, sacG, objG].forEach(g => { if (g && !g.querySelector('button, select')) g.remove(); });
      // short names inside a group (the group title already says what it is; the full name stays in the tooltip)
      const curto = { 'm-base': '+ Base 3D junto ao carrinho', 'm-barco': '+ Barco de papel junto', 'm-loja': 'Loja Atacadão' };
      for (const [id, t] of Object.entries(curto)) { const b = document.getElementById(id); if (b) { b.title ||= b.textContent.trim(); b.lastChild.nodeType === 3 ? (b.lastChild.textContent = t) : (b.textContent = t); } }
      const cen = document.getElementById('g-cen'); if (cen && cen.options[0]) cen.options[0].textContent = 'Cenário 3D: nenhum';
    }
  }

  // ---- order: Cena → Objetos → Câmera → Imagem (object bars keep their own order, new ones land among them) ----
  const sec = t => { const d = document.createElement('div'); d.className = 'secao'; d.textContent = t; return d; };
  const L = n => box.querySelector(`:scope > .bar[aria-label="${n}"]`);
  const objetos = [...box.querySelectorAll(':scope > .bar.cartctl')];
  const ordem = [
    sec('Cena'), L('Cenas prontas'), L('Modelo'),
    sec('Objetos na cena'), ...objetos, L('Mola da prancha'), L('Carga'), L('Personagem'), L('Composição'),
    sec('Câmera'), L('Ângulo'), L('Lente'), L('Grid'), L('Ajuste do grid'),
    sec('Luz'), L('Luz'), L('HDRI · luz e fundo'), sec('Imagem'), L('Imagem'), L('Descritivo para IA'), L('KV de referência'), sec('Projetos especiais'), L('Festival de Verão · Lancha'),
  ].filter(Boolean);
  const resto = [...box.children].filter(c => !ordem.includes(c));   // anything not listed keeps its place at the end
  box.append(...ordem, ...resto);
  box.addEventListener('scroll', () => { if (box.scrollLeft) box.scrollLeft = 0; });   // the panel never slides sideways
  // characters' bars are inserted after the last character bar or after the base bar: both stay in "Objetos na cena"

  // ---- find the bar of an object: open it, scroll to it and flash its border ----
  function revela(bar) {
    if (!bar || bar.hidden) return;
    if (bar.classList.contains('fold')) { setFold(bar, false); folds[barKey(bar)] = false; saveFolds(); }
    // scroll only the side panel (scrollIntoView would also slide the page sideways)
    const br = bar.getBoundingClientRect(), cr = box.getBoundingClientRect();
    let dy = 0;
    if (br.top < cr.top) dy = br.top - cr.top - 8;
    else if (br.bottom > cr.bottom) dy = Math.min(br.top - cr.top - 8, br.bottom - cr.bottom + 8);
    if (dy) box.scrollBy({ top: dy, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (box.scrollHeight <= box.clientHeight + 2) bar.scrollIntoView({ block: 'nearest', inline: 'nearest' });   // narrow layout: the page itself scrolls
    box.scrollLeft = 0;
    bar.classList.remove('achou'); void bar.offsetWidth; bar.classList.add('achou');
  }
  // clicking an object in the 3D scene selects it: then its bar comes into view
  let doPalco = false;
  renderer.domElement.addEventListener('pointerdown', () => { doPalco = true; setTimeout(() => { doPalco = false; }, 500); }, true);
  { const _sc = selectCart; selectCart = function (k) { const r = _sc.apply(this, arguments); if (doPalco) { doPalco = false; revela(box.querySelector(`:scope > .bar.cartctl[data-k="${k}"]`)); } return r; }; }
  // a newly added person / bag / object: show its bar right away
  new MutationObserver(ms => {
    const novos = ms.flatMap(m => [...m.addedNodes]).filter(n => n.nodeType === 1 && n.matches('.bar.cartctl'));
    if (novos.length) setTimeout(() => revela(novos[0]), 30);
  }).observe(box, { childList: true });

  // ---- Exportar PNG always at hand, on the stage ----
  const shot = document.getElementById('s-shot');
  if (shot) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'png-rapido'; b.title = shot.title;
    b.innerHTML = (shot.querySelector('svg')?.outerHTML || '') + '<span>Exportar PNG</span>';
    b.addEventListener('click', () => shot.click());
    stage.appendChild(b);
  }
}
