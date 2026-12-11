// ---------- drop-down menus: every control bar folds to its title with one click ----------
// The title (.label) opens / closes the bar; the choice is remembered per bar. "Recolher menus" in the header
// folds or opens them all. Works for the bars created later too (each character's bar), by event delegation.
const ctlBox = document.querySelector('.controls');
const FOLD_KEY = 'carrinho.menus';
let folds = {};
try { folds = JSON.parse(localStorage.getItem(FOLD_KEY) || '{}'); } catch (e) {}
const barKey = b => b.id || b.getAttribute('aria-label') || '';
function saveFolds() { try { localStorage.setItem(FOLD_KEY, JSON.stringify(folds)); } catch (e) {} }
function setFold(bar, on) {
  bar.classList.toggle('fold', on);
  const lb = bar.querySelector(':scope > .label');
  if (lb) { lb.setAttribute('aria-expanded', String(!on)); lb.title = on ? 'Abrir este menu' : 'Recolher este menu'; }
}
function prepBar(bar) {
  if (bar.dataset.foldReady) return;
  bar.dataset.foldReady = '1';
  const lb = bar.querySelector(':scope > .label');
  if (lb) { lb.setAttribute('role', 'button'); lb.tabIndex = 0; }
  setFold(bar, !!folds[barKey(bar)]);
}
function prepBars() { ctlBox.querySelectorAll(':scope > .bar').forEach(prepBar); foldAllBtn(); }
ctlBox.addEventListener('click', e => {
  const lb = e.target.closest('.bar > .label'); if (!lb) return;
  const bar = lb.parentElement, on = !bar.classList.contains('fold');
  setFold(bar, on); folds[barKey(bar)] = on; saveFolds(); foldAllBtn();
});
ctlBox.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.bar > .label')) { e.preventDefault(); e.target.click(); }
});
new MutationObserver(prepBars).observe(ctlBox, { childList: true });   // characters' bars come and go
// header button: fold / open every menu
const foldAll = document.createElement('button');
foldAll.className = 'ico'; foldAll.id = 'm-fold';
foldAll.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>Recolher menus</span>';
document.getElementById('t-dark').before(foldAll);
function foldAllBtn() {
  const bars = [...ctlBox.querySelectorAll(':scope > .bar')].filter(b => !b.hidden);
  const allFolded = bars.length && bars.every(b => b.classList.contains('fold'));
  foldAll.lastChild.textContent = allFolded ? 'Abrir menus' : 'Recolher menus';
  press(foldAll, allFolded);
}
foldAll.addEventListener('click', () => {
  const bars = [...ctlBox.querySelectorAll(':scope > .bar')];
  const fold = !bars.filter(b => !b.hidden).every(b => b.classList.contains('fold'));
  for (const b of bars) { setFold(b, fold); folds[barKey(b)] = fold; }
  saveFolds(); foldAllBtn();
});
prepBars();
