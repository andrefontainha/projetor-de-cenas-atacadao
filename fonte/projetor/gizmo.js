// ---------- manual cart control: Blender-style axis gizmo + position sliders ----------
// X (red) = front of the cart, Y (green) = its right side, Z (blue) = up. Drag the gizmo to turn the cart,
// click a ball to turn that side to the camera (Z = top view when the camera is free).
const gz = document.createElement('canvas');
gz.className = 'gizmo';
gz.title = 'Gizmo do carrinho · arraste para girar · clique em X, Y ou Z';
stage.appendChild(gz);
const gzc = gz.getContext('2d');
const GZ = 112, GZR = 38;
const GCOL = { X: '#F0354C', Y: '#7FC31C', Z: '#2C8CF0' };
const _q = new THREE.Quaternion();
let gzBalls = [];
function cartAxes() {
  const y = cartRig.rotation.y;
  return { X: new THREE.Vector3(Math.cos(y), 0, -Math.sin(y)), Y: new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), Z: new THREE.Vector3(0, 1, 0) };
}
function drawGizmo() {
  const dpr = Math.min(devicePixelRatio, 2), px = Math.round(GZ * dpr);
  if (gz.width !== px) { gz.width = px; gz.height = px; }
  gzc.setTransform(dpr, 0, 0, dpr, 0, 0);
  gzc.clearRect(0, 0, GZ, GZ);
  camera.updateMatrixWorld();
  camera.getWorldQuaternion(_q).invert();
  const c = GZ / 2, ax = cartAxes(), items = [];
  for (const k of ['X', 'Y', 'Z']) for (const sg of [1, -1]) {
    const v = ax[k].clone().multiplyScalar(sg).applyQuaternion(_q);
    items.push({ k, sg, x: c + v.x * GZR, y: c - v.y * GZR, z: v.z });
  }
  items.sort((a, b) => a.z - b.z);                      // far balls first
  if (multi()) { gzc.fillStyle = isDark() ? '#D2D6D4' : '#444'; gzc.font = '600 10px Inter, system-ui, sans-serif'; gzc.textAlign = 'center'; gzc.textBaseline = 'alphabetic'; gzc.fillText(({ b2b: 'B2B', cesta: 'B2C', base: 'Base', barco: 'Barco', loja: 'Loja' }[ctlKey] || (isPers(ctlKey) ? persShort(ctlKey) : '')), c, GZ - 3); }
  gzBalls = items;
  for (const it of items) {
    if (it.sg > 0) {
      gzc.beginPath(); gzc.moveTo(c, c); gzc.lineTo(it.x, it.y);
      gzc.strokeStyle = GCOL[it.k]; gzc.lineWidth = 2.5; gzc.stroke();
    }
    gzc.beginPath(); gzc.arc(it.x, it.y, it.sg > 0 ? 9.5 : 7.5, 0, Math.PI * 2);
    gzc.globalAlpha = it.sg > 0 ? 1 : 0.45; gzc.fillStyle = GCOL[it.k]; gzc.fill(); gzc.globalAlpha = 1;
    if (it.sg > 0) {
      gzc.fillStyle = '#fff'; gzc.font = '700 11px Inter, system-ui, sans-serif';
      gzc.textAlign = 'center'; gzc.textBaseline = 'middle'; gzc.fillText(it.k, it.x, it.y + 0.5);
    }
  }
}
// camera-relative frame on the floor: fwd (into the picture) and right
function camFrame() {
  const f = new THREE.Vector3(); camera.getWorldDirection(f); f.y = 0;
  if (f.lengthSq() < 1e-6) f.set(0, 0, -1);
  f.normalize();
  return { f, r: new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize() };
}
const wrap180 = a => ((a + 540) % 360) - 180;
const yawOf = d => Math.atan2(-d.z, d.x) / D2R;
// giro shown relative to the camera: 0° = front to the camera, +90° = front to the right
function camGiro(rig = cartRig) {
  const { f, r } = camFrame(), y0 = yawOf(f.clone().negate());
  const sg = Math.sign(wrap180(yawOf(r) - y0)) || 1;
  return { y0, sg, g: wrap180((rig.rotation.y / D2R - y0) * sg) };
}
const fmtM = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2).replace('.', ',') + ' m';
// one controller per cart (prancha = B2B, cesta)
const CTL = k => document.getElementById('g-cart-' + k);
const cIn = (k, n) => CTL(k).querySelector(`label[data-n="${n}"] input`), cOut = (k, n) => CTL(k).querySelector(`label[data-n="${n}"] output`);
let cartEditing = null;
function syncCart() {
  const { f, r } = camFrame();
  for (const k of Object.keys(rigs)) {
    if (!CTL(k)) continue;
    const rig = rigs[k].rig, d = new THREE.Vector3(rig.position.x - TARGET.x, 0, rig.position.z);
    const prof = d.dot(f), lat = d.dot(r), g = Math.round(camGiro(rig).g);
    if (cartEditing !== k) { cIn(k, 'prof').value = prof; cIn(k, 'lat').value = lat; cIn(k, 'giro').value = g; }
    cOut(k, 'prof').textContent = fmtM(prof); cOut(k, 'lat').textContent = fmtM(lat); cOut(k, 'giro').textContent = g + '°';
    const sc = Math.round(rig.scale.x * 100);
    if (cartEditing !== k) cIn(k, 'escala').value = sc;
    cOut(k, 'escala').textContent = sc + '%';
  }
}
// place one cart by camera-relative depth / side (m) and giro (°)
function poseCart(k, prof, lat, giro) {
  selectCart(k);
  const { f, r } = camFrame();
  placeCart(TARGET.x + f.x * prof + r.x * lat, f.z * prof + r.z * lat);
  if (giro !== undefined) { const { y0, sg } = camGiro(); placeCart(undefined, undefined, (y0 + sg * giro) * D2R); }
}
function wireCtl(k) {
  const bar = CTL(k);
  bar.addEventListener('pointerdown', () => { if (ctlKey !== k) selectCart(k); });
  for (const n of ['prof', 'lat', 'giro']) {
    cIn(k, n).addEventListener('input', () => {
      cartEditing = k;
      poseCart(k, +cIn(k, 'prof').value, +cIn(k, 'lat').value, n === 'giro' ? +cIn(k, 'giro').value : undefined);
      views.forEach(b => press(b, false)); syncCart();
    });
    cIn(k, n).addEventListener('change', () => { cartEditing = null; syncCart(); });
  }
  const esc = cIn(k, 'escala');
  esc.addEventListener('input', () => { selectCart(k); cartEditing = k; scaleCart(k, esc.value / 100); placeCart(cartRig.position.x, cartRig.position.z); syncCart(); });
  esc.addEventListener('change', () => { cartEditing = null; syncCart(); });
  esc.addEventListener('dblclick', () => { scaleCart(k, 1); syncCart(); });
  bar.querySelector('.c-ang').addEventListener('change', e => {
    if (!e.target.value) return;
    selectCart(k); faceCart(e.target.value); e.target.value = ''; syncCart();
  });
  bar.querySelector('.c-centro').addEventListener('click', () => { selectCart(k); resetCart(); if (presetOn()) faceCart(cartView); syncCart(); });
}
for (const k of ['b2b', 'cesta', 'base', 'barco', 'loja']) wireCtl(k);
// preset compositions of the two carts: [depth, side, giro] each, relative to the camera
// both carts together: scale around the pair's centre so the composition keeps its spacing
const cEsc = document.querySelector('#c-esc input'), cEscOut = document.querySelector('#c-esc output');
let cEscBase = null, cEscRef = 1;          // slider value when the gesture started
function escBoth() {
  const s = cEsc.value / 100;
  if (!cEscBase) {
    const a = rigs.b2b.rig, b = rigs.cesta.rig, cx = (a.position.x + b.position.x) / 2, cz = (a.position.z + b.position.z) / 2;
    cEscBase = { cx, cz, s0: { b2b: a.scale.x, cesta: b.scale.x }, p: { b2b: [a.position.x, a.position.z], cesta: [b.position.x, b.position.z] }, ref: cEscRef };
  }
  const B = cEscBase, f = s / B.ref, keep = ctlKey;
  for (const k of ['b2b', 'cesta']) {
    selectCart(k);
    scaleCart(k, B.s0[k] * f);
    placeCart(B.cx + (B.p[k][0] - B.cx) * f, B.cz + (B.p[k][1] - B.cz) * f);
  }
  selectCart(keep); cEscOut.textContent = cEsc.value + '%'; syncCart();
}
cEsc.addEventListener('pointerdown', () => { cEscBase = null; cEscRef = cEsc.value / 100; });
cEsc.addEventListener('input', escBoth);
cEsc.addEventListener('change', () => { cEscBase = null; cEscRef = cEsc.value / 100; });
cEsc.addEventListener('dblclick', () => { cEscBase = null; cEscRef = cEsc.dataset.prev ? +cEsc.dataset.prev : cEscRef; cEsc.value = 100; escBoth(); cEscBase = null; cEscRef = 1; });
cEsc.addEventListener('mousedown', () => { cEsc.dataset.prev = cEsc.value / 100; });
cEscOut.textContent = '100%';
const COMPS = {
  lado34:  { b2b: [0, -0.62, 45], cesta: [0, 0.62, 45] },
  ladofr:  { b2b: [0, -0.55, 0], cesta: [0, 0.55, 0] },
  fila:    { b2b: [0.1, -0.72, 90], cesta: [0.1, 0.72, 90] },
  diag:    { b2b: [-0.4, -0.5, 35], cesta: [1.3, 0.55, 35] },
  frente:  { b2b: [0, -0.75, 90], cesta: [0, 0.75, -90] },
  costas:  { b2b: [0, -0.75, -90], cesta: [0, 0.75, 90] },
  pfrente: { b2b: [-0.85, -0.9, 26], cesta: [5.0, 1.9, 26] },     // as Tela 1: prancha big on the left, cesta far back on the right
  cfrente: { b2b: [5.0, 1.9, 26], cesta: [-0.85, -0.9, 26] },     // as Tela 2
  v:       { b2b: [0, -0.6, -35], cesta: [0, 0.6, 35] },
};
document.getElementById('c-comp').addEventListener('change', e => {
  const c = COMPS[e.target.value]; if (!c) return;
  if (state.modelo !== 'dois') document.querySelector('button[data-modelo="dois"]').click();
  const m = cartScaleMax();
  for (const k of ['b2b', 'cesta']) poseCart(k, c[k][0] * m, c[k][1] * m, c[k][2]);
  selectCart('b2b'); views.forEach(b => press(b, false)); syncCart();
});

// gizmo: drag turns, click snaps
let gzDrag = null;
gz.addEventListener('pointerdown', e => {
  gzDrag = { x: e.clientX, yaw: cartRig.rotation.y, moved: false };
  gz.setPointerCapture(e.pointerId); gz.classList.add('dragging'); e.preventDefault(); e.stopPropagation();
});
gz.addEventListener('pointermove', e => {
  if (!gzDrag) return;
  const dx = e.clientX - gzDrag.x;
  if (Math.abs(dx) > 3) gzDrag.moved = true;
  if (gzDrag.moved) { placeCart(undefined, undefined, gzDrag.yaw + dx * 1.2 * D2R); views.forEach(b => press(b, false)); }
});
gz.addEventListener('pointerup', e => {
  gz.classList.remove('dragging');
  const d = gzDrag; gzDrag = null;
  if (!d || d.moved) return;
  const r = gz.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  let best = null, bd = 13;
  for (const b of gzBalls) { const q = Math.hypot(b.x - x, b.y - y); if (q < bd) { bd = q; best = b; } }
  if (!best) return;
  if (best.k === 'Z') { if (best.sg > 0 && !presetOn()) document.getElementById('v-alto').click(); return; }
  faceCart(best.k === 'X' ? (best.sg > 0 ? 'frente' : 'tras') : (best.sg > 0 ? 'lado' : 'ladoe'));
});
gz.addEventListener('pointercancel', () => { gzDrag = null; gz.classList.remove('dragging'); });
gz.addEventListener('wheel', e => e.stopPropagation(), { passive: true });

let _gzKey = '';
function gizmoTick() {
  const k = ctlKey + Object.keys(rigs).map(q => rigs[q].rig.rotation.y.toFixed(4) + rigs[q].rig.position.x.toFixed(3) + rigs[q].rig.position.z.toFixed(3)).join() + camera.quaternion.toArray().map(v => v.toFixed(4)).join();
  if (k === _gzKey) return;
  _gzKey = k; drawGizmo(); syncCart();
}

// ---------- dark mode ----------
const tDark = document.getElementById('t-dark');
function isDark() {
  const t = document.documentElement.dataset.theme;
  return t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches);
}
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  press(tDark, dark);
  tDark.lastChild.textContent = dark ? 'Modo claro' : 'Modo escuro';
  try { localStorage.setItem('carrinho.tema', dark ? 'dark' : 'light'); } catch (e) {}
  buildFloorGrid(dark);
  _gKey = ''; _gzKey = ''; drawOverlay(); drawGizmo();
}
tDark.addEventListener('click', () => applyTheme(!isDark()));
{
  let t = null;
  try { t = localStorage.getItem('carrinho.tema'); } catch (e) {}
  applyTheme(t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
}

// base colour
document.getElementById('base-cor').addEventListener('input', e => { baseMat.color.set(e.target.value); });
document.querySelectorAll('#g-cart-base button[data-cor]').forEach(b => b.addEventListener('click', () => { baseMat.color.set(b.dataset.cor); document.getElementById('base-cor').value = b.dataset.cor; }));
