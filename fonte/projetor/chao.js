// ---------- atravessar o chão: each object can sink below the floor (or rise), with a padlock that holds the height ----------
// The height is the rig's y; moving, dragging, turning, scaling and "Centralizar" never touch it, so the object keeps
// following the floor grid at that height. The part under the floor stays fully visible through the floor.
// The padlock freezes the height until it is opened again.
function altSnap() { const o = {}; for (const [k, r] of Object.entries(rigs)) if (r.rig.position.y || r.altLock) o[k] = [+r.rig.position.y.toFixed(4), r.altLock ? 1 : 0]; return o; }
function altRestore(o = {}) {
  for (const [k, r] of Object.entries(rigs)) { const a = o[k] || [0, 0]; r.rig.position.y = a[0]; r.altLock = !!a[1]; }
  altSync();
}
// sunk parts stay fully visible: no cut at the floor (the floor is see-through: shadow only, grid lines on top)
const altMax = k => k === 'loja' ? 20 : 3;
function altRow(k) {
  const bar = CTL(k); if (!bar || bar.querySelector('.alt-row')) return;
  const m = altMax(k), row = document.createElement('span');
  row.className = 'alt-row';
  row.innerHTML = `<label class="rng" data-a="alt" title="Abaixo de zero o objeto atravessa o chão · duplo clique volta ao chão">Altura <input type="range" min="${-m}" max="${m}" step="0.01" value="0"><output></output></label>`
    + `<button class="alt-lock" aria-pressed="false" title="Travar a altura: o objeto fica assim e segue o grid do chão">${LOCK_SVG}</button>`
    + `<button class="alt-zero" title="Voltar o objeto para cima do chão">No chão</button>`;
  bar.querySelector('.c-centro').before(row);
  const inp = row.querySelector('input');
  const set = v => { if (rigs[k].altLock) return; rigs[k].rig.position.y = v; altSync(); sunFollow(); };
  inp.addEventListener('pointerdown', () => { if (ctlKey !== k) selectCart(k); });
  inp.addEventListener('input', () => set(+inp.value));
  inp.addEventListener('dblclick', () => set(0));
  row.querySelector('.alt-zero').addEventListener('click', () => set(0));
  row.querySelector('.alt-lock').addEventListener('click', () => { rigs[k].altLock = !rigs[k].altLock; altSync(); });
}
function altSync() {
  for (const [k, r] of Object.entries(rigs)) {
    const row = CTL(k)?.querySelector('.alt-row'); if (!row) continue;
    const y = r.rig.position.y, inp = row.querySelector('input'), lk = !!r.altLock;
    if (document.activeElement !== inp) inp.value = y;
    row.querySelector('output').textContent = fmtM(y) + (y < -1e-4 ? ' · abaixo do chão' : '');
    inp.disabled = lk; row.querySelector('.alt-zero').disabled = lk;
    const b = row.querySelector('.alt-lock'); press(b, lk);
    b.title = lk ? 'Altura travada: clique para soltar' : 'Travar a altura: o objeto fica assim e segue o grid do chão';
    row.classList.toggle('locked', lk);
  }
}
const altStyle = document.createElement('style');
altStyle.textContent = `.alt-row { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.alt-row .alt-lock { width: 30px; padding: 0; display: inline-grid; place-items: center; }
.alt-row .alt-lock[aria-pressed="true"] { background: var(--accent, #FF6B00); color: #fff; }
.alt-row .alt-lock .shackle { transition: transform .15s; }
.alt-row .alt-lock[aria-pressed="false"] .shackle { transform: translate(4px, -1px); }
.alt-row.locked label { opacity: .5; }`;
document.head.append(altStyle);
for (const k of ['b2b', 'cesta', 'base', 'barco', 'loja']) altRow(k);
for (const p of state.pers) altRow(p.k);
{ const _pb = persBar; persBar = function (p) { _pb(p); altRow(p.k); altSync(); }; }
{ const _sc = syncCart; syncCart = function () { _sc(); altSync(); }; }
altSync();
