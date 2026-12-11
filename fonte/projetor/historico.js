// ---------- undo / redo (Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z, Ctrl+Y) and Tela 1 / Tela 2 ----------
const KEYS2 = ['b2b', 'cesta', 'base', 'barco', 'loja'];
function cartsSnap() {
  const o = {};
  for (const k of KEYS2) { const r = rigs[k].rig; o[k] = [+r.position.x.toFixed(4), +r.position.z.toFixed(4), +r.rotation.y.toFixed(4), +r.scale.x.toFixed(4), rigs[k].view]; }
  return o;
}
function applyCarts(c) {
  const keep = ctlKey;
  for (const k of KEYS2) {
    const [x, z, ry, s, v] = c[k], r = rigs[k].rig;
    scaleCart(k, s);
    r.position.x = x; r.position.z = z; r.rotation.y = ry; rigs[k].view = v;
  }
  selectCart(keep); sunFollow();
}
// ---- telas: two saved layouts of the two carts ----
let tela = 0;                                       // 0 = none chosen yet
const telas = { 1: null, 2: null };
const TELA_COMP = { 1: 'pfrente', 2: 'cfrente' };   // first use: prancha in front (1), cesta in front (2)
const telaBtns = document.querySelectorAll('button[data-tela]');
function showTela() { telaBtns.forEach(b => press(b, +b.dataset.tela === tela)); }
// Tela 1 <-> Tela 2: the very same scene (spots, angles, scale), only the two carts trade places
function swapCarts() {
  const c = cartsSnap(), a = c.b2b, b = c.cesta;
  c.b2b = [b[0], b[1], b[2], b[3], b[4]]; c.cesta = [a[0], a[1], a[2], a[3], a[4]];
  applyCarts(c);
}
function goTela(n) {
  if (state.modelo !== 'dois') document.querySelector('button[data-modelo="dois"]').click();
  const swap = tela && tela !== n;                 // from the other tela: swap; first use or the same tela again: default layout
  tela = n;
  if (swap) swapCarts();
  else { const c = document.getElementById('c-comp'); c.value = TELA_COMP[n]; c.dispatchEvent(new Event('change', { bubbles: true })); c.value = ''; }
  views.forEach(b => press(b, false)); syncCart(); showTela();
}
telaBtns.forEach(b => b.addEventListener('click', () => goTela(+b.dataset.tela)));
function showTelaBar() { document.getElementById('telas').hidden = state.modelo !== 'dois'; }
document.querySelectorAll('button[data-modelo]').forEach(b => b.addEventListener('click', showTelaBar));
showTelaBar();

// ---- history ----
const hist = { past: [], future: [], cur: null, busy: false, max: 80 };
const snap = () => JSON.stringify({ m: state.modelo, b: !!state.comBase, bc: !!state.comBarco, bp: barcoSnap(), p: state.pessoa, c: cartsSnap(), ps: persSnap(), lj: lojaSnap(), al: altSnap(), la: lanchaSnap(), t: tela, ts: telas });
function commit() {
  if (hist.busy) return;
  const s = snap();
  if (hist.cur === null) { hist.cur = s; return; }
  if (s === hist.cur) return;
  hist.past.push(hist.cur); if (hist.past.length > hist.max) hist.past.shift();
  hist.cur = s; hist.future.length = 0; histBtns();
}
let commitT = null;
const later = () => { clearTimeout(commitT); commitT = setTimeout(commit, 350); };
for (const ev of ['pointerup', 'change', 'click', 'keyup', 'wheel']) document.addEventListener(ev, later, { capture: true, passive: true });
setInterval(commit, 1200);                         // also catches changes made by code (compositions, presets)
function restore(s) {
  hist.busy = true;
  const o = JSON.parse(s);
  if (o.m !== state.modelo) document.querySelector(`button[data-modelo="${o.m}"]`).click();
  if (o.b !== !!state.comBase) setComBase(o.b);
  if (!!o.bc !== !!state.comBarco) setComBarco(!!o.bc);
  if (o.bp) barcoRestore(o.bp);
  if (o.p !== state.pessoa) document.querySelector(`button[data-pessoa="${o.p}"]`)?.click();
  lojaRestore(o.lj);
  applyCarts(o.c);
  persRestore(o.ps || []);
  altRestore(o.al);
  lanchaRestore(o.la);
  tela = o.t; telas[1] = o.ts[1]; telas[2] = o.ts[2]; showTela(); showTelaBar();
  views.forEach(b => press(b, false)); syncCart();
  hist.cur = snap();
  clearTimeout(commitT); setTimeout(() => { hist.busy = false; }, 400);
  histBtns();
}
function undo() { commit(); if (!hist.past.length) return; hist.future.push(hist.cur); restore(hist.past.pop()); }
function redo() { if (!hist.future.length) return; hist.past.push(hist.cur); restore(hist.future.pop()); }
const hU = document.getElementById('h-undo'), hR = document.getElementById('h-redo');
function histBtns() { hU.disabled = !hist.past.length; hR.disabled = !hist.future.length; }
hU.addEventListener('click', e => { e.stopPropagation(); undo(); });
hR.addEventListener('click', e => { e.stopPropagation(); redo(); });
document.addEventListener('keydown', e => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
  const t = e.target, typing = t && (t.isContentEditable || t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !['range', 'button', 'checkbox', 'radio', 'file'].includes(t.type)));
  if (typing) return;
  const k = e.key.toLowerCase();
  if (k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if (k === 'y') { e.preventDefault(); redo(); }
});
histBtns();
