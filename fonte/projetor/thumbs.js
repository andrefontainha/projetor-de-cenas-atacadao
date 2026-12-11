// ---------- telinhas: one small view per object (same camera, the object alone) + PNG of each object ----------
const TH_NAME = { b2b: 'Carrinho Prancha - B2B', cesta: 'Carrinho Atacadista - B2C', base: 'Base 3D', barco: 'Barco de papel', loja: 'Loja Atacadão' };
const TH_FILE = { b2b: 'prancha', cesta: 'cesta', base: 'base', barco: 'barco', loja: 'loja-atacadao' };
const CAM_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>';
let shotSolo = '';                                  // read by fileName(): "_so-prancha" etc.
const thumbsBox = document.createElement('div');
thumbsBox.className = 'thumbs'; thumbsBox.hidden = true;
stage.after(thumbsBox);                              // a strip under the scene, never over it
const thumbs = {};
const thClosed = new Set();                          // telinhas closed with their ×: hidden until "Telinhas" is clicked again
const thName = k => TH_NAME[k] || persLabel(k), thFile = k => TH_FILE[k] || persFile(k);
function makeThumb(k) {
  const wrap = document.createElement('div');
  wrap.className = 'thumb'; wrap.dataset.k = k; wrap.hidden = true; wrap.title = 'Selecionar ' + thName(k);
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 240;
  const nm = document.createElement('span'); nm.className = 'name'; nm.textContent = thName(k);
  const bt = document.createElement('button'); bt.className = 'shot'; bt.title = 'Salvar PNG só ' + (k === 'base' ? 'da base' : k === 'barco' ? 'do barco' : k === 'loja' ? 'da loja' : isPers(k) ? 'do personagem' : 'do carrinho ' + TH_NAME[k].toLowerCase()); bt.innerHTML = CAM_SVG;
  const xb = document.createElement('button'); xb.className = 'x'; xb.title = 'Fechar e tirar ' + thName(k) + ' da cena (⌘Z desfaz)'; xb.setAttribute('aria-label', 'Fechar e tirar da cena'); xb.textContent = '×';
  xb.addEventListener('pointerdown', e => e.stopPropagation());
  xb.addEventListener('click', e => { e.stopPropagation(); removeObj(k); thKey = ''; });
  wrap.append(cv, nm, bt, xb); thumbsBox.appendChild(wrap);
  wrap.addEventListener('pointerdown', e => e.stopPropagation());
  wrap.addEventListener('click', () => selectCart(k));
  bt.addEventListener('click', e => { e.stopPropagation(); shotOf(k); });
  thumbs[k] = { wrap, cv, nm, ctx: cv.getContext('2d') };
}
for (const k of ['b2b', 'cesta', 'base', 'barco', 'loja']) makeThumb(k);
// characters come and go: one telinha per character that exists, in the order of state.pers
function syncThumbs() {
  for (const k of Object.keys(thumbs)) if (isPers(k) && !rigs[k]) { thumbs[k].wrap.remove(); delete thumbs[k]; }
  for (const k of [...thClosed]) if (!rigs[k]) thClosed.delete(k);
  for (const p of state.pers) {
    if (!thumbs[p.k]) makeThumb(p.k);
    const nm = thName(p.k); if (thumbs[p.k].nm.textContent !== nm) thumbs[p.k].nm.textContent = nm;
  }
  // keep the characters' telinhas in order at the end, touching the DOM only when the order is wrong
  // (moving a node every frame swallowed real clicks on its buttons)
  const want = state.pers.map(p => thumbs[p.k].wrap), have = [...thumbsBox.children].slice(-want.length);
  if (want.some((w, i) => have[i] !== w)) for (const w of want) thumbsBox.appendChild(w);
}
let thOn = true;
try { thOn = localStorage.getItem('carrinho.telinhas') !== '0'; } catch (e) {}
const sThumbs = document.getElementById('s-thumbs');
press(sThumbs, thOn);
sThumbs.addEventListener('click', () => { if (thOn && thClosed.size) { thClosed.clear(); thKey = ''; return; }   // closed telinhas: the button reopens them
  thOn = !thOn; press(sThumbs, thOn); try { localStorage.setItem('carrinho.telinhas', thOn ? '1' : '0'); } catch (e) {} thKey = ''; });

// PNG with only object k: the others are hidden for the capture, then shown again
function shotOf(k) {
  const ks = shownKeys(), prev = {};
  for (const o of ks) { prev[o] = rigs[o].rig.visible; rigs[o].rig.visible = o === k; }
  shotSolo = thFile(k);
  try { document.getElementById('s-shot').click(); }      // grabPNG() and fileName() run right away, before any await
  finally { for (const o of ks) rigs[o].rig.visible = prev[o]; shotSolo = ''; }
}
var shotDir = null;                                    // folder picked for "PNG de cada objeto" (where the browser allows it)
document.getElementById('s-cada').addEventListener('click', async () => {
  if (window.showDirectoryPicker) {
    try { shotDir = await window.showDirectoryPicker({ id: 'png-objetos', mode: 'readwrite' }); }
    catch (e) { if (e?.name === 'AbortError') { document.getElementById('s-note').textContent = 'Exportação cancelada.'; return; } shotDir = null; }
  }
  try { for (const k of shownKeys()) { shotOf(k); await new Promise(r => setTimeout(r, 900)); } }
  finally { shotDir = null; }
});

// screen box (drawing-buffer px) of an object, padded, in the 4:3 shape of the telinha.
// Measured on the visible geometry's own points (sampled), not on a bounding box: the corners of a box
// around a round or turned object sit closer to the camera than the object and blow up the crop
const _v = new THREE.Vector3(), _m4 = new THREE.Matrix4();
function thCrop(k, W, H) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = () => {
    _v.project(camera);
    if (_v.z > 1 || _v.z < -1) return;
    const x = (_v.x + 1) / 2 * W, y = (1 - _v.y) / 2 * H;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  };
  rigs[k].rig.updateMatrixWorld(true);
  rigs[k].rig.traverseVisible(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    if (o.isInstancedMesh) {                           // wires and tubes: both ends of each instance
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, _m4); _m4.premultiply(o.matrixWorld);
        for (const yy of [-0.5, 0.5]) { _v.set(0, yy, 0).applyMatrix4(_m4); add(); }
      }
      return;
    }
    const step = Math.max(1, Math.floor(pos.count / 400));
    for (let i = 0; i < pos.count; i += step) { _v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); add(); }
  });
  if (!isFinite(x0)) return { x: 0, y: 0, w: W, h: H };
  let w = (x1 - x0) * 1.18, h = (y1 - y0) * 1.18;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  if (w / h > 4 / 3) h = w * 3 / 4; else w = h * 4 / 3;
  w = Math.max(w, 40); h = w * 3 / 4;
  if (w > W) { w = W; h = w * 3 / 4; } if (h > H) { h = H; w = h * 4 / 3; }
  return { x: clamp(cx - w / 2, 0, W - w), y: clamp(cy - h / 2, 0, H - h), w, h };
}
let thKey = '', thT = 0;
function thumbsTick() {
  syncThumbs();
  const ks = shownKeys(), open = ks.filter(k => !thClosed.has(k)), show = thOn && ks.length > 1 && open.length > 0;
  thumbsBox.hidden = !show;
  for (const k in thumbs) { thumbs[k].wrap.hidden = !open.includes(k); thumbs[k].wrap.classList.toggle('sel', k === ctlKey); }
  if (!show) return;
  const key = ks.join() + ks.map(q => { const r = rigs[q].rig; return r.position.x.toFixed(3) + r.position.z.toFixed(3) + r.rotation.y.toFixed(3) + r.scale.x.toFixed(3); }).join()
    + camera.matrixWorld.elements.join() + camera.projectionMatrix.elements.join() + stage.clientWidth + 'x' + stage.clientHeight
    + state.caixas + state.pessoa + state.mola + isDark() + baseMat.color.getHexString() + (extras.b2bProd && extras.b2bProd.uuid) + (extras.cestaProd && extras.cestaProd.uuid) + grid.on + state.pers.map(p => p.tipo + p.pose + p.uid).join() + barcoSnap().join();
  const now = performance.now();
  if (key === thKey || now - thT < 180) return;
  thKey = key; thT = now;
  const cv = renderer.domElement, W = cv.width, H = cv.height, gk = gridCv.width / W, bg = stageColor();
  const prev = {};
  for (const o of ks) prev[o] = rigs[o].rig.visible;
  for (const k of open) {
    for (const o of ks) rigs[o].rig.visible = o === k;
    renderer.render(scene, camera);
    const c = thCrop(k, W, H), t = thumbs[k].ctx;
    t.fillStyle = bg; t.fillRect(0, 0, 320, 240);
    if (grid.on && gridCv.width) t.drawImage(gridCv, c.x * gk, c.y * gk, c.w * gk, c.h * gk, 0, 0, 320, 240);
    t.drawImage(cv, c.x, c.y, c.w, c.h, 0, 0, 320, 240);
  }
  for (const o of ks) rigs[o].rig.visible = prev[o];
}
