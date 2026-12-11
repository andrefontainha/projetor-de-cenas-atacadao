// ---------- KV reference image: attach, show behind/over the scene, stage follows its crop ----------
// ratio presets for the image (PNG long side at least 3000 px, exact sizes)
const PROP_PX = { '16:9': [3840, 2160], '9:16': [2160, 3840], '3:4': [2250, 3000], '4:3': [3000, 2250], '5:4': [3000, 2400], '4:5': [2400, 3000], '1:1': [3000, 3000] };
let prop = ''; try { prop = localStorage.getItem('carrinho.proporcao') || ''; } catch (e) {}   // storage may be blocked (private mode, iframe)
if (!(prop in PROP_PX)) prop = '';
const propBtns = document.querySelectorAll('button[data-prop]');
const kv = { img: null, w: 0, h: 0, name: '', modo: 'atras', opac: { atras: 1, sobre: 0.5 }, segue: true, png: false, vis: true };
const kvEl = document.createElement('img');
kvEl.className = 'kv'; kvEl.alt = ''; kvEl.hidden = true;
stage.insertBefore(kvEl, stage.firstChild);
const kvFile = document.getElementById('kv-file'), kvNote = document.getElementById('kv-note');
const kvBtns = { atras: document.getElementById('kv-atras'), sobre: document.getElementById('kv-sobre') };
const kvEye = document.getElementById('kv-eye'), kvSegue = document.getElementById('kv-segue'), kvPng = document.getElementById('kv-png'), kvDel = document.getElementById('kv-del');
const kvOp = document.querySelector('#kv-op input'), kvOpOut = document.querySelector('#kv-op output');
const kvOnly = document.querySelectorAll('#c-kv .kv-on');
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function ratioTxt(w, h) {
  const g = gcd(w, h), a = w / g, b = h / g;
  const known = [[1, 1], [4, 5], [5, 4], [9, 16], [16, 9], [3, 4], [4, 3], [2, 3], [3, 2], [21, 9], [1.91, 1], [2, 1], [1, 2]];
  for (const [x, y] of known) if (Math.abs(w / h - x / y) < 0.012) return `${x}:${y}`.replace('.', ',');
  return a <= 50 ? `${a}:${b}` : (w / h).toFixed(2).replace('.', ',') + ':1';
}
// menus in the side column (wide windows): the scene's cell is the whole space left of the menus
const sideMenu = () => matchMedia('(min-width: 901px)').matches;
function kvFit() {
  const st = stage.style;
  st.flex = ''; st.width = ''; st.height = ''; st.alignSelf = ''; st.justifySelf = ''; st.minHeight = '';
  const followKV = kv.img && kv.segue;
  if (!followKV && !prop) return;
  const bw = stage.offsetWidth - stage.clientWidth, bh = stage.offsetHeight - stage.clientHeight;   // borders
  const aw = stage.clientWidth, ah = sideMenu() ? stage.clientHeight : Math.max(stage.clientHeight, window.innerHeight * 0.72), ar = followKV ? kv.w / kv.h : PROP_PX[prop][0] / PROP_PX[prop][1];
  let w = aw, h = aw / ar;
  if (h > ah) { h = ah; w = ah * ar; }
  st.flex = 'none'; st.minHeight = '0'; st.alignSelf = 'center'; st.justifySelf = 'center';
  st.width = Math.round(w + bw) + 'px'; st.height = Math.round(h + bh) + 'px';
}
let kvLast = '';
function kvReframe() {             // new crop: preset camera re-aims at the carts
  const k = stage.clientWidth + 'x' + stage.clientHeight;
  if (k === kvLast) return; kvLast = k;
  if (grid.locked) { applyLock(true); drawOverlay(); }
  else fachReframe();               // a store façade on its reference angle follows the new crop
}
function kvApply() {
  const on = !!kv.img;
  kvEl.hidden = !on || !kv.vis;
  press(kvEye, kv.vis); kvEye.querySelector('span').textContent = kv.vis ? 'KV visível' : 'KV oculto';
  kvEl.classList.toggle('sobre', kv.modo === 'sobre');
  kvEl.style.opacity = kv.opac[kv.modo];
  kvOnly.forEach(e => e.hidden = !on);
  press(kvBtns.atras, kv.modo === 'atras'); press(kvBtns.sobre, kv.modo === 'sobre');
  press(kvSegue, kv.segue); press(kvPng, kv.png);
  const useKV = on && kv.segue;
  propBtns.forEach(b => { press(b, !useKV && b.dataset.prop === prop); b.disabled = useKV; b.title = useKV ? 'O corte segue o KV. Desligue "Câmera segue o corte" para escolher.' : ''; });
  kvOp.value = Math.round(kv.opac[kv.modo] * 100); kvOpOut.textContent = kvOp.value + '%';
  kvNote.textContent = on ? `${kv.name} · ${kv.w}×${kv.h} px · ${ratioTxt(kv.w, kv.h)}${kv.segue ? ' · cena no corte do KV' : prop ? ' · cena em ' + prop : ''}` : 'Anexe o KV para ver se os carrinhos se encaixam (ou arraste a imagem para a cena).';
  kvFit();
  requestAnimationFrame(() => requestAnimationFrame(kvReframe));
}
function kvLoad(file) {
  if (!file || !file.type.startsWith('image/')) { kvNote.textContent = 'Esse arquivo não é uma imagem.'; return; }
  const rd = new FileReader();                              // data: URL, no blob: (works in sandboxed viewers)
  rd.onload = () => {
    const url = rd.result, im = new Image();
    im.onload = () => {
      kv.img = im; kv.w = im.naturalWidth; kv.h = im.naturalHeight; kv.name = file.name;
      kvEl.src = url; kv.segue = true; kvApply();
    };
    im.onerror = () => { kvNote.textContent = 'Não consegui abrir essa imagem.'; };
    im.src = url;
  };
  rd.onerror = () => { kvNote.textContent = 'Não consegui ler esse arquivo.'; };
  rd.readAsDataURL(file);
}
document.getElementById('kv-add').addEventListener('click', () => kvFile.click());
kvFile.addEventListener('change', () => { kvLoad(kvFile.files[0]); kvFile.value = ''; });
for (const m of ['atras', 'sobre']) kvBtns[m].addEventListener('click', () => { kv.modo = m; kvApply(); });
kvSegue.addEventListener('click', () => { kv.segue = !kv.segue; kvApply(); });
kvEye.addEventListener('click', () => { kv.vis = !kv.vis; kvApply(); });   // hide/show only: the crop and settings stay
kvPng.addEventListener('click', () => { kv.png = !kv.png; kvApply(); });
kvOp.addEventListener('input', () => { kv.opac[kv.modo] = kvOp.value / 100; kvEl.style.opacity = kv.opac[kv.modo]; kvOpOut.textContent = kvOp.value + '%'; });
kvDel.addEventListener('click', () => { kv.img = null; kvEl.removeAttribute('src'); kvApply(); });
stage.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); stage.classList.add('drop'); } });
stage.addEventListener('dragleave', () => stage.classList.remove('drop'));
stage.addEventListener('drop', e => { e.preventDefault(); stage.classList.remove('drop'); kvLoad(e.dataTransfer.files[0]); });
window.addEventListener('resize', () => { if ((kv.img && kv.segue) || prop) kvFit(); });
propBtns.forEach(b => b.addEventListener('click', () => { prop = b.dataset.prop; try { localStorage.setItem('carrinho.proporcao', prop); } catch (e) {} kvApply(); }));
// draw the KV into a capture canvas (cover fit, like on screen)
function kvDraw(g2, W, H, layer) {
  if (!kv.img || !kv.png || !kv.vis || kv.modo !== layer) return;
  const s = Math.max(W / kv.w, H / kv.h), dw = kv.w * s, dh = kv.h * s;
  g2.save(); g2.globalAlpha = kv.opac[kv.modo];
  g2.drawImage(kv.img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  g2.restore();
}
function kvOutSize(w, h) {
  if (!kv.img || !kv.segue) return prop ? PROP_PX[prop] : [w, h];
  const s = Math.max(kv.w, kv.h) >= 1000 ? 1 : 3000 / Math.max(kv.w, kv.h);
  return [Math.round(kv.w * s), Math.round(kv.h * s)];
}
const kvInPNG = () => !!(kv.img && kv.png && kv.vis);
kvApply();
