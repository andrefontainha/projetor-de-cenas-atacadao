// ---------- perspective grid ----------
// 2D overlay templates drawn from a virtual camera (lens, turn, tilt, principal point).
// "Encaixar câmera" gives the 3D camera exactly the same parameters, so the cart's edges run to the grid's vanishing points.
const D2R = Math.PI / 180;
const clamp = THREE.MathUtils.clamp;
const gridCv = document.createElement('canvas');
gridCv.className = 'grid';
stage.insertBefore(gridCv, renderer.domElement);          // grid under the 3D canvas: carts and mannequin cover the lines
const gctx = gridCv.getContext('2d');
const hintEl = stage.querySelector('.hint');
const HINT = hintEl.textContent;

// perspective presets: k = kind of grid; each one sets the camera (lens, turn, tilt, horizon, height) by itself
const TPL = {
  none: null,
  tunel2d: { k: 'tunel2d', px: 0.465, py: 0.455, faixa: 0.055, lente: 35, dens: 34 },
  tunel:   { k: 'tunel', px: 0.5, py: 0.42, teto: 260, lente: 35, dens: 28 },
  corredor: { k: 'comodo', px: 0.5, py: 0.45, largura: 280, teto: 320, lente: 24, dens: 14 },
  chao:    { k: 'chao', px: 0.5, py: 0.42, lente: 35, dens: 28 },
  olho:    { k: 'chao', px: 0.5, py: 0.3, lente: 50, incl: 14, dens: 28 },
  comodo:  { k: 'comodo', px: 0.5, py: 0.42, largura: 500, teto: 270, lente: 24, dens: 14 },
  dois:    { k: 'dois', px: 0.5, py: 0.46, lente: 35, giro: 38, dens: 22 },
  dois50:  { k: 'dois', px: 0.5, py: 0.46, lente: 50, giro: 18, dens: 22 },
  dois18:  { k: 'dois', px: 0.5, py: 0.62, lente: 18, giro: 45, dens: 22, distK: 1.3 },
  tres:    { k: 'tres', px: 0.5, py: 0.5, lente: 28, giro: 40, incl: 38, dens: 22 },
  zenital: { k: 'tres', px: 0.5, py: 0.5, lente: 35, giro: 30, incl: 72, dens: 22 },
  contra:  { k: 'tres', px: 0.5, py: 0.62, lente: 20, giro: 35, incl: -14, alvo: 0.75, dens: 22 },
  // Pinterest "Camara de fotos 3D": angle presets from the reference sheets
  verme:   { k: 'tres', px: 0.5, py: 0.62, lente: 18, giro: 28, incl: -30, alvo: 0.45, dens: 22 },          // worm's eye
  rente:   { k: 'dois', px: 0.5, py: 0.78, lente: 24, giro: 32, alvo: 0.18, dens: 22, distK: 1.15 },      // ground level
  drone:   { k: 'tres', px: 0.5, py: 0.5, lente: 24, giro: 35, incl: 58, dens: 22, distK: 1.4 },          // drone / aerial
  topo:    { k: 'tres', px: 0.5, py: 0.5, lente: 35, giro: 0, incl: 86, dens: 22, distK: 1.2 },           // top-down
  heroi:   { k: 'tres', px: 0.5, py: 0.7, lente: 28, giro: 22, incl: -10, alvo: 1.0, dens: 22 },          // hero low angle
  retrato: { k: 'dois', px: 0.5, py: 0.45, lente: 85, giro: 22, alvo: 0.95, dens: 22 },                     // eye-level portrait
  tele:    { k: 'dois', px: 0.5, py: 0.45, lente: 135, giro: 28, dens: 22 },
  loja:    { k: 'tres', px: 0.5, py: 0.5, lente: 35, giro: 205, incl: 2, dens: 22, loja: true, distM: 85 },   // the whole store, 3/4 from the front-left (Loja Atacadão)                                // compressed long lens
  comp:  { py: 0.5 },
  aurea: {},
  quad:  { dens: 16 },
  cortes: {},
};
const PERSP = ['tunel2d', 'tunel', 'chao', 'comodo', 'dois', 'tres'];
const kind = () => (TPL[grid.tpl] && TPL[grid.tpl].k) || grid.tpl;

// ---------- preset mode: camera, vanishing point, lens and grid stay fixed; only the cart moves ----------
// each cart (B2B: both springs, deck, products · Cesta: basket, products) lives in its own pivot,
// turned and moved on the floor by its rig. cartRig / cartPivot / cartView point at the cart being controlled.
const rigs = {};
for (const k of ['b2b', 'cesta', 'base', 'barco', 'loja']) {
  const rig = new THREE.Group(), pivot = new THREE.Group();
  rig.name = 'Carrinho ' + k + ' (posição)';
  rig.position.set(TARGET.x, 0, 0); pivot.position.set(-TARGET.x, 0, 0);
  rig.add(pivot); scene.add(rig);
  rigs[k] = { rig, pivot, view: '34' };
}
let ctlKey = 'b2b', cartRig = rigs.b2b.rig, cartPivot = rigs.b2b.pivot, cartView = '34';
const bothCarts = () => state.modelo === 'dois';
// objects on screen: the cart(s) of the chosen model, plus the 3D base when "+ Base 3D" is on
// characters (personagens.js) are extra objects with keys p1, p2…, listed in state.pers; "Só personagens" = modelo 'pers'
const isPers = k => /^p\d+$/.test(k);
const shownKeys = () => {
  const ks = state.modelo === 'pers' ? [] : bothCarts() ? ['b2b', 'cesta'] : [state.modelo];
  if (state.comBase && state.modelo !== 'base') ks.push('base');
  if (state.comBarco && state.modelo !== 'barco') ks.push('barco');
  if (state.comLoja) ks.push('loja');
  for (const p of state.pers) ks.push(p.k);
  return ks;
};
const multi = () => shownKeys().length > 1;
function selectCart(k) {
  if (!rigs[k]) return;
  ctlKey = k; cartRig = rigs[k].rig; cartPivot = rigs[k].pivot; cartView = rigs[k].view;
  document.querySelectorAll('.cartctl').forEach(b => b.classList.toggle('sel', b.dataset.k === k && multi()));
  if (presetOn()) document.querySelectorAll('button[data-view]').forEach(b => press(b, b.dataset.cart === cartView));
}
const sunOff = sun.position.clone().sub(sun.target.position), sunT0 = sun.target.position.clone();
function sunFollow() {                                       // shadow box centred on the visible carts, big enough for both
  const ks = shownKeys().filter(k => rigs[k] && k !== 'loja');      // the store is a backdrop: it does not size the shadow box
  const c = new THREE.Vector3();
  for (const k of ks) c.add(rigs[k].rig.position);
  c.multiplyScalar(1 / Math.max(1, ks.length));
  const sc = Math.max(1, ...ks.map(k => rigs[k].rig.scale.x));
  let ext = 1.4 * sc;
  if (ks.includes('barco')) ext = Math.max(ext, 2.3 * rigs.barco.rig.scale.x);   // the paper boat is long
  for (const k of ks) ext = Math.max(ext, 1.4 * sc + Math.hypot(rigs[k].rig.position.x - c.x, rigs[k].rig.position.z - c.z));
  sun.target.position.set(sunT0.x + c.x - TARGET.x, sunT0.y, sunT0.z + c.z);
  sun.position.copy(sun.target.position).add(sunOff);
  sun.target.updateMatrixWorld();
  const cam = sun.shadow.camera;
  if (cam.right !== ext) { cam.left = -ext; cam.right = ext; cam.top = ext; cam.bottom = -ext; cam.updateProjectionMatrix(); }
}
const presetOn = () => grid.on && grid.locked && PERSP.includes(kind());
function placeCart(x, z, yaw) {
  if (x !== undefined) {
    // keep the cart in front of the fixed camera: at least 1.3 m deep, at most 25 m away
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0;
    const v = new THREE.Vector3(x - camera.position.x, 0, z - camera.position.z);
    if (fwd.lengthSq() > 1e-6 && grid.locked) {
      fwd.normalize();
      const dep = v.dot(fwd);
      const near = 1.3 * cartRig.scale.x;
      if (dep < near) v.addScaledVector(fwd, near - dep);
      const lim = ctlKey === 'loja' ? 400 : 25;               // the store stands far away
      if (v.length() > lim) v.setLength(lim);
    }
    cartRig.position.x = camera.position.x + v.x; cartRig.position.z = camera.position.z + v.z;
  }
  if (yaw !== undefined) cartRig.rotation.y = yaw;
  sunFollow();
}
// turn the cart relative to the fixed camera: front to camera, side (front to the right), 3/4, rear (handle to camera)
function faceCart(v) {
  cartView = v; rigs[ctlKey].view = v;
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y = 0;
  if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, -1);           // straight down: use screen up
  fwd.normalize();
  const R = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const D = { frente: [-1, 0], lado: [0, 1], ladoe: [0, -1], '34': [-0.7, 0.7], '34e': [-0.7, -0.7], t34: [0.7, 0.7], t34e: [0.7, -0.7], foto: [-0.5, 0.86], tras: [1, 0] }[v] || [-0.7, 0.7];
  const d = fwd.clone().multiplyScalar(D[0]).addScaledVector(R, D[1]).normalize();
  placeCart(undefined, undefined, Math.atan2(-d.z, d.x));
  document.querySelectorAll('button[data-view]').forEach(b => press(b, b.dataset.cart === v));
}
// home spot: centre, or side by side (B2B left, Cesta right, as seen by the camera) when both carts are shown
// cart scale: the whole rig grows/shrinks from its floor point, so it stays on the floor
// and keeps the same perspective when it moves in depth (world size, not screen size)
const cartScaleMax = () => Math.max(...shownKeys().filter(k => rigs[k]).map(k => rigs[k].rig.scale.x), 1);
function scaleCart(k, s) {
  const rig = rigs[k].rig; rig.scale.setScalar(s);
  // the mannequin lives inside the cart's pivot, so it scales with the cart it is pushing
  sunFollow();
}
function resetCart() {
  // home spots, side by side as seen by the camera: B2B left, Cesta right, base in the middle (or right of a single cart)
  const ks = shownKeys().filter(k => !isPers(k)), hasB = ks.includes('base') && ks.length > 1;
  // [side, depth] in metres; with three objects the base sits behind, between the carts
  const HOME = ks.length === 3 ? { b2b: [-1.1, 0], cesta: [1.1, 0], base: [0, 2.2] } : hasB ? { b2b: [-0.8, 0], cesta: [-0.8, 0], base: [1.3, 0.9] } : { b2b: [-0.55, 0], cesta: [0.55, 0], base: [0, 0] };
  let [off, dep] = ks.length > 1 ? (HOME[ctlKey] || [0, 0]).map(v => v * cartScaleMax()) : [0, 0];
  if (isPers(ctlKey)) [off, dep] = persHome(ctlKey);
  if (ctlKey === 'loja') [off, dep] = [0, 6 + lojaDepth() / 2 * rigs.loja.rig.scale.x];   // the store's front ~6 m behind the objects
  if (ctlKey === 'barco') [off, dep] = ks.length > 1 ? [0, 3.2 * rigs.barco.rig.scale.x] : [0, 0];   // with other objects the boat sits behind them
  const { r, f } = camFrame();
  placeCart(TARGET.x + r.x * off + f.x * dep, r.z * off + f.z * dep, 0);
}
function resetAll() {
  const keep = ctlKey;
  for (const k of shownKeys().filter(k => !isPers(k))) { selectCart(k); resetCart(); if (presetOn()) faceCart(cartView); }
  selectCart(keep in rigs && shownKeys().includes(keep) ? keep : shownKeys()[0]);
}
// drag the cart on the floor, scroll turns it
const cartRay = new THREE.Raycaster(), floorPl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let cartDrag = null;
function isIn(o, root) { while (o) { if (o === root) return true; o = o.parent; } return false; }
renderer.domElement.addEventListener('pointerdown', e => {
  if (!presetOn() && !grid.camLock) return;
  // pick the cart under the pointer when both are shown; then the cart's foot on the floor follows the mouse on screen
  const r = renderer.domElement.getBoundingClientRect();
  if (multi()) {
    cartRay.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const ks = shownKeys();
    const hit = cartRay.intersectObjects(ks.map(k => rigs[k].rig), true).find(h => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
    if (hit) selectCart(ks.find(k => isIn(hit.object, rigs[k].rig)));
  }
  const base = cartRig.position.clone().project(camera);
  cartDrag = { mx: e.clientX, my: e.clientY, bx: (base.x + 1) / 2 * r.width, by: (1 - base.y) / 2 * r.height };
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove', e => {
  if (!cartDrag) return;
  const r = renderer.domElement.getBoundingClientRect();
  const x = cartDrag.bx + e.clientX - cartDrag.mx, y = cartDrag.by + e.clientY - cartDrag.my;
  cartRay.setFromCamera(new THREE.Vector2(x / r.width * 2 - 1, -(y / r.height) * 2 + 1), camera);
  const p = cartRay.ray.intersectPlane(floorPl, new THREE.Vector3());
  if (p) placeCart(p.x, p.z);
});
// free camera: press on the store and drag it on the floor (mouse or trackpad click); elsewhere the drag still orbits
let lojaGrab = null;
renderer.domElement.addEventListener('pointerdown', e => {
  if (presetOn() || grid.camLock || !state.comLoja || e.button !== 0 || !extras.loja?.visible) return;
  const r = renderer.domElement.getBoundingClientRect();
  cartRay.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const ks = shownKeys();
  const hit = cartRay.intersectObjects(ks.map(k => rigs[k].rig), true).find(h => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
  if (!hit || !isIn(hit.object, rigs.loja.rig)) return;
  e.stopImmediatePropagation(); e.preventDefault();
  selectCart('loja'); tween = null; controls.enabled = false;
  // sideways drag slides it across the view, up / down pushes it away / brings it closer; metres per pixel from
  // the distance of the point you grabbed, so it feels the same near and far and never jumps at low camera angles
  const R = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
  const F = new THREE.Vector3(); camera.getWorldDirection(F); F.y = 0;
  if (F.lengthSq() < 1e-6) F.set(0, 0, -1).applyQuaternion(camera.quaternion).setY(0);
  F.normalize();
  const mpp = 2 * hit.distance * Math.tan(camera.fov * D2R / 2) / r.height;
  lojaGrab = { mx: e.clientX, my: e.clientY, x0: cartRig.position.x, z0: cartRig.position.z, R, F, mpp };
  renderer.domElement.setPointerCapture(e.pointerId);
  renderer.domElement.style.cursor = 'grabbing';
}, { capture: true });
renderer.domElement.addEventListener('pointermove', e => {
  if (!lojaGrab) return;
  const g = lojaGrab, sx = (e.clientX - g.mx) * g.mpp, sy = (g.my - e.clientY) * g.mpp * 2.5;
  placeCart(g.x0 + g.R.x * sx + g.F.x * sy, g.z0 + g.R.z * sx + g.F.z * sy);
});
for (const ev of ['pointerup', 'pointercancel']) renderer.domElement.addEventListener(ev, () => {
  cartDrag = null;
  if (lojaGrab) { lojaGrab = null; controls.enabled = !grid.locked && !grid.camLock; renderer.domElement.style.cursor = ''; syncCart(); }
});
renderer.domElement.addEventListener('wheel', e => {
  if (!presetOn() && !grid.camLock) return;
  e.preventDefault(); e.stopImmediatePropagation();
  // trackpad: turn in proportion to the two-finger slide (smooth); mouse wheel: 5° per notch; pinch: scale the object
  if (e.ctrlKey) { const k = ctlKey; scaleCart(k, THREE.MathUtils.clamp(rigs[k].rig.scale.x * Math.exp(-e.deltaY * 0.01), 0.05, 3)); placeCart(cartRig.position.x, cartRig.position.z); syncCart(); return; }
  const tp = isTrackpad(e), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  placeCart(undefined, undefined, cartRig.rotation.y + (tp ? d * 0.35 : Math.sign(d) * 5) * D2R);
  syncCart();
}, { passive: false, capture: true });

const CORES = {
  cinza:   ['#1b1d1c', '#b9b9b9'],
  verde:   ['#00843b', '#86cba2'],
  laranja: ['#e2560f', '#ffb48c'],
  branco:  ['#ffffff', '#d9d9d9'],
};
// dark mode: the grey grid turns light grey so it reads softly on the dark stage
const gridAlpha = () => grid.opac * (isDark() ? 0.55 : 1);  // dark mode: softer lines
function gridColors() { return isDark() && grid.cor === 'cinza' ? ['#8F9592', '#4B514E'] : (CORES[grid.cor] || CORES.cinza); }
const grid = { on: false, tpl: 'tunel', params: {}, axis: 2, cor: 'cinza', opac: 0.7, inPNG: false, locked: false, edit: false };
try {
  const s = JSON.parse(localStorage.getItem('carrinhoB2B.grid') || 'null');
  if (s) Object.assign(grid, { params: s.params || {}, cor: s.cor || 'cinza', opac: s.opac ?? 0.7, inPNG: !!s.inPNG, tpl: s.tpl && s.tpl !== 'none' ? s.tpl : 'tunel', on: !!s.on, axis: s.axis ?? 2 });
} catch (e) {}
function saveGrid() {
  try { localStorage.setItem('carrinhoB2B.grid', JSON.stringify({ on: grid.on, params: grid.params, cor: grid.cor, opac: grid.opac, inPNG: grid.inPNG, tpl: grid.tpl, axis: grid.axis })); } catch (e) {}
}
const P_ = () => (!grid.on || !(grid.tpl in TPL) ? null : (grid.params[grid.tpl] ||= { ...TPL[grid.tpl] }));

// camera basis for a template: forward F, right R, up U (roll is always 0)
function basis(P) {
  const b = (grid.axis * 90 + (P.giro || 0)) * D2R, ph = (P.incl || 0) * D2R;
  const F = new THREE.Vector3(Math.cos(ph) * Math.cos(b), -Math.sin(ph), -Math.cos(ph) * Math.sin(b));
  const R = new THREE.Vector3().crossVectors(F, new THREE.Vector3(0, 1, 0)).normalize();
  const U = new THREE.Vector3().crossVectors(R, F);
  return { F, R, U };
}
// vanishing points (pixels) of the cart's length (A), width (B) and the vertical (V)
function vps(P, W, H) {
  const { F, R, U } = basis(P);
  const f = (P.lente || 35) / 36 * Math.max(W, H),   // 36 mm on the long side, like a real sensor
        px = (P.px ?? 0.5) * W, py = (P.py ?? 0.5) * H;
  const a = grid.axis * 90 * D2R;
  const A = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
  const B = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
  const V = new THREE.Vector3(0, -1, 0);
  const proj = w => {
    let x = w.dot(R), y = w.dot(U), z = w.dot(F);
    if (z < 0) { x = -x; y = -y; z = -z; }
    z = Math.max(z, 1e-5);
    return { x: px + f * x / z, y: py - f * y / z };
  };
  return { f, px, py, A: proj(A), B: proj(B), V: proj(V) };
}

// ---------- 3D grid geometry ----------
const NICE = [0.05, 0.1, 0.125, 0.2, 0.25, 0.5, 1];
const cellOf = dens => NICE.reduce((b, c) => (Math.abs(Math.log(c / (7 / dens))) < Math.abs(Math.log(b / (7 / dens))) ? c : b), 0.25);
const _va = new THREE.Vector3(), _vb = new THREE.Vector3();
function projector(W, H) {
  camera.updateMatrixWorld();
  const view = camera.matrixWorldInverse.copy(camera.matrixWorld).invert(), proj = camera.projectionMatrix, near = 0.03;
  return (a, b) => {
    const pa = _va.copy(a).applyMatrix4(view), pb = _vb.copy(b).applyMatrix4(view);
    if (pa.z > -near && pb.z > -near) return null;
    if (pa.z > -near) pa.lerp(pb, (pa.z + near) / (pa.z - pb.z));
    else if (pb.z > -near) pb.lerp(pa, (pb.z + near) / (pb.z - pa.z));
    pa.applyMatrix4(proj); pb.applyMatrix4(proj);
    return [(pa.x + 1) / 2 * W, (1 - pa.y) / 2 * H, (pb.x + 1) / 2 * W, (1 - pb.y) / 2 * H];
  };
}
function horizon(W, H) {
  camera.updateMatrixWorld();
  const view = new THREE.Matrix4().copy(camera.matrixWorld).invert();
  const pts = [];
  for (const d of [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0.7071, 0, 0.7071], [-0.7071, 0, 0.7071], [0.7071, 0, -0.7071], [-0.7071, 0, -0.7071]]) {
    const v = new THREE.Vector3(...d).transformDirection(view);
    if (v.z > -1e-3) continue;                       // direction behind the camera
    const p = new THREE.Vector3(...d).multiplyScalar(1e6).add(camera.position).project(camera);
    pts.push([(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]);
    if (pts.length === 2) return [pts[0][0], pts[0][1], pts[1][0], pts[1][1]];
  }
  return null;
}
// lines in world space: minor (fine), major (every metre) and strong (room edges, posts)
function worldLines(t, P) {
  const minor = [], major = [], strong = [], far = [];
  // the floor grid follows the selected object (snapped to whole metres, so the lines stay put on the floor
  // while it moves); the room ('comodo') stays where it was built
  const follow = t !== 'comodo' && cartRig && cartRig.visible !== false;
  const cx = follow ? Math.round(cartRig.position.x) : TARGET.x, cz = follow ? Math.round(cartRig.position.z) : 0, cell = cellOf(P.dens || 28);
  const a = grid.axis * 90 * D2R;
  const A = V3g(Math.cos(a), 0, -Math.sin(a)), B = V3g(Math.sin(a), 0, Math.cos(a)), Y = V3g(0, 1, 0);
  const O = V3g(cx, 0, cz);
  const at = (u, v, h = 0) => O.clone().addScaledVector(A, u).addScaledVector(B, v).addScaledVector(Y, h);
  const isMaj = x => Math.abs(x - Math.round(x)) < 1e-6;
  const FAR = 7;
  const push = (list, a, b) => {                       // cut into ~1.5 m pieces; pieces far from the cart fade out
    const n = Math.max(1, Math.ceil(a.distanceTo(b) / 1.5));
    for (let i = 0; i < n; i++) {
      const p = a.clone().lerp(b, i / n), q = a.clone().lerp(b, (i + 1) / n);
      const m = p.clone().add(q).multiplyScalar(0.5);
      (Math.hypot(m.x - O.x, m.z - O.z) > FAR ? far : list).push([p, q]);
    }
  };
  // plane grid: point(u, v) on a plane, u/v ranges
  const plane = (pt, u0, u1, v0, v1, step, rMinor = Infinity) => {
    const n0 = Math.ceil(u0 / step - 1e-9), n1 = Math.floor(u1 / step + 1e-9);
    for (let i = n0; i <= n1; i++) {
      const u = i * step, maj = isMaj(u);
      if (!maj && Math.abs(u) > rMinor) continue;
      const lo = maj ? v0 : Math.max(v0, -rMinor), hi = maj ? v1 : Math.min(v1, rMinor);
      push(maj ? major : minor, pt(u, lo), pt(u, hi));
    }
    const m0 = Math.ceil(v0 / step - 1e-9), m1 = Math.floor(v1 / step + 1e-9);
    for (let j = m0; j <= m1; j++) {
      const v = j * step, maj = isMaj(v);
      if (!maj && Math.abs(v) > rMinor) continue;
      const lo = maj ? u0 : Math.max(u0, -rMinor), hi = maj ? u1 : Math.min(u1, rMinor);
      push(maj ? major : minor, pt(lo, v), pt(hi, v));
    }
  };
  const R = Math.min(40, Math.max(18, Math.ceil(Math.hypot(camera.position.x - cx, camera.position.z - cz)) + 8)), RM = 6;   // always reaches past the camera
  if (t === 'comodo') {
    const hw = (P.largura ?? 500) / 200, hc = (P.teto ?? 270) / 100, back = 4;
    plane((u, v) => at(u, v), -R, back, -hw, hw, cell, RM);                    // floor
    plane((u, v) => at(u, v, hc), -R, back, -hw, hw, Math.max(cell, 0.5));    // ceiling
    for (const s of [-1, 1]) plane((u, h) => at(u, s * hw, h), -R, back, 0, hc, Math.max(cell, 0.5));   // side walls
    plane((h, v) => at(back, v, h), 0, hc, -hw, hw, Math.max(cell, 0.5));     // back wall
    for (const s of [-1, 1]) { strong.push([at(-R, s * hw), at(back, s * hw)], [at(-R, s * hw, hc), at(back, s * hw, hc)], [at(back, s * hw), at(back, s * hw, hc)]); }
    strong.push([at(back, -hw), at(back, hw)], [at(back, -hw, hc), at(back, hw, hc)]);
  } else {
    plane((u, v) => at(u, v), -R, R, -R, R, cell, RM);                          // floor
    if (t === 'tunel') {
      const hc = (P.teto ?? 260) / 100;
      plane((u, v) => at(u, v, hc), -R, R, -R, R, Math.max(cell, 0.5), RM);   // ceiling
    }
    if (t === 'dois' || t === 'tres') {                                         // cage of posts 6 x 6 m around the cart
      const r = 3, h = 2.4;
      for (let i = -r; i <= r; i++) for (const [u, v] of [[i, -r], [i, r], [-r, i], [r, i]]) strong.push([at(u, v), at(u, v, h)]);
      for (const s of [-1, 1]) strong.push([at(-r, s * r, h), at(r, s * r, h)], [at(s * r, -r, h), at(s * r, r, h)]);
    }
  }
  return { minor, major, strong, far };
}
const V3g = (x, y, z) => new THREE.Vector3(x, y, z);
function fishNow() { try { return isFish(); } catch (e) { return false; } }   // lens.js loads after this file
let _gKey = '';
function gridTick() {
  if (!grid.on || !PERSP.includes(kind())) return;
  camera.updateMatrixWorld();
  const k = camera.matrixWorld.elements.join() + camera.projectionMatrix.elements.join() + stage.clientWidth + 'x' + stage.clientHeight + fishNow();
  if (k !== _gKey) { _gKey = k; drawOverlay(); }
}

function drawGrid(ctx, W, H, k = 1) {
  const t = kind(), P = P_();
  if (!P) return;
  const [c1, c2] = gridColors();
  ctx.save();
  ctx.globalAlpha = gridAlpha();
  const line = (x1, y1, x2, y2) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); };
  const reach = (vx, vy) => Math.hypot(vx - W / 2, vy - H / 2) + W + H;
  const ray = (vx, vy, tx, ty) => {            // from the vanishing point through (tx,ty) to beyond the frame
    const dx = tx - vx, dy = ty - vy, L = Math.hypot(dx, dy) || 1, len = reach(vx, vy);
    line(vx, vy, vx + dx / L * len, vy + dy / L * len);
  };
  const full = (vx, vy, tx, ty) => {           // whole line through the vanishing point
    const dx = tx - vx, dy = ty - vy, L = Math.hypot(dx, dy) || 1, len = reach(vx, vy);
    line(vx - dx / L * len, vy - dy / L * len, vx + dx / L * len, vy + dy / L * len);
  };
  const stroke = (c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w * k; ctx.stroke(); };
  const s = W / (P.dens || 28);

  if (t === 'tunel2d') {
    // the original 1-point tunnel (reference image). The floor fan is the real 3D floor the cart stands on
    // (rays to the vanishing point + cross lines getting closer toward the back); the ceiling fan sits a band higher,
    // and the empty band between them is the back of the set.
    const pr = projector(W, H), cell = cellOf(P.dens || 34);
    const ax = grid.axis * 90 * D2R, A = V3g(Math.cos(ax), 0, -Math.sin(ax)), B = V3g(Math.sin(ax), 0, Math.cos(ax)), O = V3g(TARGET.x, 0, 0);
    const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd);
    const Af = fwd.dot(A) >= 0 ? A : A.clone().negate();
    const vp = Af.clone().multiplyScalar(1e6).add(camera.position).project(camera);
    const vx = (vp.x + 1) / 2 * W, vy = (1 - vp.y) / 2 * H;
    if (!fishNow()) {
      // cross lines: every cell in depth, dropped where they would land closer than 4 px
      const cams = camera.position.clone().sub(O).dot(Af), cross = [];
      for (let j = -600; j <= 6000; j++) {
        const u = j * cell, depth = u - cams;
        if (depth < 0.05) continue;
        const c = O.clone().addScaledVector(Af, u).project(camera);
        cross.push([depth, (1 - c.y) / 2 * H, u]);
      }
      cross.sort((p_, q_) => p_[0] - q_[0]);
      ctx.beginPath();
      let last = Infinity;
      for (const [, y, u] of cross) {
        if (Math.abs(last - y) < 4 * k) continue;
        last = y;
        const q = pr(O.clone().addScaledVector(Af, u).addScaledVector(B, -200), O.clone().addScaledVector(Af, u).addScaledVector(B, 200));
        if (q) line(q[0], q[1], q[2], q[3]);
      }
      stroke(c2, 1.3);
      // rays along the cart's length, out to the vanishing point
      ctx.beginPath();
      // how many rays: like the original, stop where neighbours would land closer than ~3 px at the side edges
      let nr = Math.round(12 / cell);
      const near = cross.find(c => c[1] <= H);
      if (near) {
        const p0 = O.clone().addScaledVector(Af, near[2]).project(camera), p1 = O.clone().addScaledVector(Af, near[2]).addScaledVector(B, cell).project(camera);
        const sb = Math.abs(p1.x - p0.x) / 2 * W, D2 = Math.max(4, H - vy);
        if (sb > 0.5) nr = Math.min(nr, Math.ceil(Math.sqrt(D2 * Math.max(vx, W - vx) / (3 * k * sb))));
      }
      for (let i = -nr; i <= nr; i++) {
        const q = pr(O.clone().addScaledVector(B, i * cell).addScaledVector(Af, cams - 50), O.clone().addScaledVector(B, i * cell).addScaledVector(Af, 1e5));
        if (q) line(q[0], q[1], q[2], q[3]);
      }
      stroke(c1, 0.7);
    }
    // ceiling fan, a band above the floor's vanishing point (as in the reference)
    const n = Math.ceil(W * 14 / s), vyc = vy - (P.faixa ?? 0.055) * H, D = vyc;
    if (D > 4 * k) {
      ctx.beginPath();
      let prev = Infinity;
      for (let j = 0; j < 600; j++) { const d = D / (1 + j * 0.11); if (prev - d < 4 * k) break; prev = d; line(0, vyc - d, W, vyc - d); }
      stroke(c2, 1.3);
      ctx.beginPath();
      const nn = Math.min(n, Math.ceil(Math.sqrt(D * Math.max(vx, W - vx) / (3 * k * s))));
      for (let i = -nn; i <= nn; i++) ray(vx, vyc, vx + i * s, 0);
      stroke(c1, 0.7);
    }
  } else if (PERSP.includes(t)) {
    // real 3D lines (floor, walls, ceiling, posts) projected through the actual camera, like "Chão 3D":
    // the cart always stands on the floor grid, whatever the grid or the camera does.
    if (fishNow()) { ctx.restore(); return; }
    const pr = projector(W, H), L = worldLines(t, P);
    for (const [list, c, w, al] of [[L.far, c1, 0.6, 0.3], [L.minor, c2, 1, 1], [L.major, c1, 0.9, 1], [L.strong, c1, 1.5, 1]]) {
      ctx.globalAlpha = gridAlpha() * al;
      ctx.beginPath();
      for (const [a, b] of list) { const q = pr(a, b); if (q) line(q[0], q[1], q[2], q[3]); }
      stroke(c, w);
    }
    // horizon through the vanishing points of two horizontal directions
    ctx.globalAlpha = gridAlpha();
    const hz = horizon(W, H);
    if (hz) { ctx.beginPath(); full(hz[0], hz[1], hz[2], hz[3]); stroke(c1, 1.4); }
  } else if (t === 'quad') {
    const q = W / (P.dens || 16);
    ctx.beginPath();
    for (let x = W / 2 % q; x <= W; x += q) line(x, 0, x, H);
    for (let y = H / 2 % q; y <= H; y += q) line(0, y, W, y);
    stroke(c2, 1);
    ctx.beginPath(); line(W / 2, 0, W / 2, H); line(0, H / 2, W, H / 2); stroke(c1, 1.4);
  } else if (t === 'aurea') {
    const a = 0.382, b = 0.618;
    ctx.beginPath(); line(W * a, 0, W * a, H); line(W * b, 0, W * b, H); line(0, H * a, W, H * a); line(0, H * b, W, H * b); stroke(c1, 1.1);
    // harmonic armature: two diagonals plus the perpendiculars from the other corners
    ctx.beginPath(); line(0, 0, W, H); line(W, 0, 0, H);
    const foot = (px_, py_, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t_ = ((px_ - ax) * dx + (py_ - ay) * dy) / (dx * dx + dy * dy); return [ax + dx * t_, ay + dy * t_]; };
    let f = foot(W, 0, 0, 0, W, H); line(W, 0, f[0], f[1]);
    f = foot(0, H, 0, 0, W, H); line(0, H, f[0], f[1]);
    f = foot(0, 0, W, 0, 0, H); line(0, 0, f[0], f[1]);
    f = foot(W, H, W, 0, 0, H); line(W, H, f[0], f[1]);
    stroke(c2, 1);
  } else if (t === 'cortes') {
    ctx.font = `600 ${12 * k}px Inter, system-ui, sans-serif`;
    const frame = (rw, rh, col, label, dash) => {
      const sc = Math.min(W / rw, H / rh), fw = rw * sc, fh = rh * sc, x = (W - fw) / 2, y = (H - fh) / 2;
      ctx.beginPath(); ctx.setLineDash(dash ? [6 * k, 5 * k] : []); ctx.rect(x, y, fw, fh); ctx.strokeStyle = col; ctx.lineWidth = 1.6 * k; ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.fillText(label, x + 6 * k, y + 16 * k);
    };
    const sx = W * 0.05, sy = H * 0.05;
    ctx.beginPath(); ctx.setLineDash([4 * k, 4 * k]); ctx.rect(sx, sy, W - 2 * sx, H - 2 * sy); stroke(c1, 1); ctx.setLineDash([]);
    ctx.fillStyle = c1; ctx.fillText('Área segura 90%', sx + 6 * k, H - sy - 8 * k);
    frame(1, 1, '#2A9D8F', '1:1', false);
    frame(4, 5, '#009A44', '4:5', false);
    frame(9, 16, '#FF671F', '9:16', false);
  } else if (t === 'comp') {
    ctx.beginPath();
    line(W / 3, 0, W / 3, H); line(2 * W / 3, 0, 2 * W / 3, H); line(0, H / 3, W, H / 3); line(0, 2 * H / 3, W, 2 * H / 3);
    stroke(c1, 1);
    ctx.beginPath(); line(0, 0, W, H); line(W, 0, 0, H); stroke(c2, 1);
    ctx.beginPath(); line(W / 2 - 14 * k, H / 2, W / 2 + 14 * k, H / 2); line(W / 2, H / 2 - 14 * k, W / 2, H / 2 + 14 * k); stroke(c1, 1);
    ctx.beginPath(); ctx.setLineDash([8 * k, 6 * k]); line(0, P.py * H, W, P.py * H); stroke(c1, 1.4); ctx.setLineDash([]);
  }
  ctx.restore();
}

// draggable handles
function solve(P, keys, target, which, W, H) {
  const lim = { giro: [-89, 89], incl: [-40, 87] };
  const err = () => { const q = vps(P, W, H)[which]; return Math.hypot(q.x - target.x, q.y - target.y); };
  let best = err(), step = 4;
  for (let it = 0; it < 200 && step > 0.004; it++) {
    let improved = false;
    for (const key of keys) for (const d of [step, -step]) {
      const old = P[key];
      P[key] = clamp(old + d, lim[key][0], lim[key][1]);
      const e = err();
      if (e < best - 1e-6) { best = e; improved = true; } else P[key] = old;
    }
    if (!improved) step /= 2;
  }
  P.giro = Math.round(P.giro * 10) / 10;
  if (P.incl !== undefined) P.incl = Math.round(P.incl * 10) / 10;
}
function handles(W, H) {
  const t = kind(), P = P_();
  if (!P) return [];
  if (PERSP.includes(t) && !grid.locked) return [];
  if (t === 'tunel2d' || t === 'tunel' || t === 'chao' || t === 'comodo') {
    const a = vps(P, W, H).A;
    return [{ lb: 'PF', x: a.x, y: a.y, drag: (x, y) => { P.px = clamp(P.px + (x - a.x) / W, 0, 1); P.py = clamp(P.py + (y - a.y) / H, 0.03, 0.97); } }];
  }
  if (!PERSP.includes(t) && t !== 'comp') return [];
  if (t === 'comp')
    return [{ lb: 'Horizonte', x: W / 2, y: P.py * H, drag: (x, y) => { P.py = clamp(y / H, 0, 1); } }];
  const v = vps(P, W, H);
  if (t === 'dois') return [
    { lb: 'Horizonte', x: W / 2, y: P.py * H, drag: (x, y) => { P.py = clamp(y / H, 0.03, 0.97); } },
    { lb: 'PF1', x: v.A.x, y: v.A.y, drag: (x) => solve(P, ['giro'], { x, y: P.py * H }, 'A', W, H) },
    { lb: 'PF2', x: v.B.x, y: v.B.y, drag: (x) => solve(P, ['giro'], { x, y: P.py * H }, 'B', W, H) },
  ];
  return [
    { lb: 'PF1', x: v.A.x, y: v.A.y, drag: (x, y) => solve(P, ['giro', 'incl'], { x, y }, 'A', W, H) },
    { lb: 'PF2', x: v.B.x, y: v.B.y, drag: (x, y) => solve(P, ['giro', 'incl'], { x, y }, 'B', W, H) },
    { lb: 'PF3', x: v.V.x, y: v.V.y, drag: (x, y) => solve(P, ['incl'], { x: v.V.x, y }, 'V', W, H) },
  ];
}
const onScreen = (h, W, H) => h.x >= 0 && h.x <= W && h.y >= 0 && h.y <= H;
function drawHandles(ctx, W, H) {
  const [c1] = gridColors();
  const accent = grid.cor === 'laranja' ? '#009A44' : '#FF671F';
  ctx.save();
  ctx.font = '600 11px Inter, system-ui, sans-serif';
  for (const h of handles(W, H)) {
    if (onScreen(h, W, H)) {
      const r = grid.edit ? 9 : 5;
      ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
      ctx.fillStyle = grid.edit ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.6)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = accent; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(h.x - r - 5, h.y); ctx.lineTo(h.x + r + 5, h.y); ctx.moveTo(h.x, h.y - r - 5); ctx.lineTo(h.x, h.y + r + 5);
      ctx.lineWidth = 1; ctx.stroke();
      if (grid.edit) { ctx.fillStyle = accent; ctx.fillText(h.lb, h.x + 13, h.y - 10); }
    } else if (grid.edit) {
      // off-screen vanishing point: arrow on the edge pointing at it
      const cx = W / 2, cy = H / 2, dx = h.x - cx, dy = h.y - cy;
      const sc = Math.min((W / 2 - 18) / Math.abs(dx || 1e-9), (H / 2 - 18) / Math.abs(dy || 1e-9));
      const ex = cx + dx * sc, ey = cy + dy * sc, a = Math.atan2(dy, dx);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -6); ctx.lineTo(-6, 6); ctx.closePath();
      ctx.fillStyle = accent; ctx.globalAlpha = 0.85; ctx.fill(); ctx.restore();
      ctx.fillStyle = accent;
      const tx = clamp(ex - 70 * Math.cos(a) - 24, 4, W - 120), ty = clamp(ey - 18 * Math.sin(a) + 4, 14, H - 6);
      ctx.fillText(h.lb + ' fora da tela', tx, ty);
    }
  }
  ctx.restore();
}
function drawOverlay() {
  const W = stage.clientWidth, H = stage.clientHeight, dpr = Math.min(devicePixelRatio, 2);
  const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
  if (gridCv.width !== pw || gridCv.height !== ph) { gridCv.width = pw; gridCv.height = ph; }
  gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  gctx.clearRect(0, 0, W, H);
  drawGrid(gctx, W, H, 1);
  drawHandles(gctx, W, H);
}

// lock the 3D camera to the grid
function applyLock(recenter) {
  const P = P_();
  if (!P || !PERSP.includes(kind())) return;
  const W = stage.clientWidth, H = stage.clientHeight;
  const { F, R, U } = basis(P);
  const f = (P.lente || 35) / 36 * Math.max(W, H),   // 36 mm on the long side, like a real sensor
        px = (P.px ?? 0.5) * W, py = (P.py ?? 0.5) * H;
  camera.aspect = W / H;
  camera.fov = 2 * Math.atan(H / (2 * f)) / D2R;
  camera.setViewOffset(W, H, W / 2 - px, H / 2 - py, W, H);
  camera.updateProjectionMatrix();
  let dist;
  // camera not looking where the preset looks (e.g. page opened with a locked preset saved): place it again,
  // instead of keeping its position and turning it towards nothing
  if (P.loja && state.comLoja) recenter = true;   // the store preset always places the camera (it is far and fixed)
  if (!recenter) { const fw = new THREE.Vector3(); camera.getWorldDirection(fw); if (fw.dot(F) < 0.94) recenter = true; }
  if (recenter) {
    dist = clamp(3.4 * (P.lente || 35) / 35, 1.6, 14) * (P.distK || 1);   // longer lens, camera further away: cart keeps about the same size
    if (H > W) dist *= H / W;                                              // vertical crop: step back so the cart fits the narrow width
    const dc = new THREE.Vector3().addScaledVector(R, (W / 2 - px) / f).addScaledVector(U, -(H / 2 - py) / f).add(F).normalize();
    const aim = TARGET.clone(); if (P.alvo !== undefined) aim.y = P.alvo;
    if (state.pessoa > 0) { dist *= 1.35; aim.x -= 0.3; aim.y += 0.12; }            // frame the mannequin too
    else if (state.modelo === 'barco') { dist = Math.max(dist * 1.6, 4.4 * f / W, 2.6 * f / H); aim.y += 0.25; }   // paper boat: 3,6 m long
    else if (state.modelo === 'pers') { dist = Math.max(dist * 1.3, 2.4 * f / H); aim.y += 0.42; }                // only characters: frame a standing adult
    if (P.loja && state.comLoja) {   // store preset: aim at where resetCart puts the store (straight ahead, its front ~6 m behind the objects)
      const sc = rigs.loja.rig.scale.x, fh = new THREE.Vector3(F.x, 0, F.z).normalize();
      aim.copy(TARGET).addScaledVector(fh, 6 + lojaDepth() / 2 * sc); aim.y = (loja.dim[loja.tam] || [58, 16, 24])[1] * sc * 0.35;
      dist = P.distM * (loja.dim[loja.tam] || [58.76])[0] * sc / 58.76 * fitK16x9(W / H);   // bigger store or narrower crop: step back
      controls.maxDistance = Math.max(controls.maxDistance, dist + 40);       // other code may have set the 30 m cart limit
      if (camera.far < 800) { camera.far = 800; camera.updateProjectionMatrix(); }
    }
    camera.position.copy(aim).addScaledVector(dc, -dist);
    if (camera.position.y < 0.1) camera.position.y = 0.1;
  } else dist = Math.max(0.3, camera.position.distanceTo(controls.target));
  controls.target.copy(camera.position).addScaledVector(F, dist);
  camera.lookAt(controls.target);
  controls.update();
}
const gLock = document.getElementById('g-lock'), gEdit = document.getElementById('g-edit'), gVirar = document.getElementById('g-virar');
const gNote = document.getElementById('g-note'), gTools = document.getElementById('g-tools');
function note() {
  const P = P_();
  let s = '';
  if (presetOn()) s = 'Preset travado: câmera, ponto de fuga, lente e grid fixos. Mude só o carrinho: Frontal, Lateral, 3/4, Traseira, arrastar no chão ou scroll para girar.';
  else if (grid.locked) s = 'Câmera no grid.';
  else if (P && PERSP.includes(kind())) s = 'Grid 3D seguindo a câmera livre. Encaixar câmera volta aos pontos de fuga.';
  else if (grid.edit) s = 'Arraste os pontos de fuga e o horizonte.';
  if (P && PERSP.includes(kind())) s += (s ? ' · ' : '') + `Lente ${P.lente} mm`;
  gNote.textContent = s;
}
function setLock(on) {
  grid.locked = on; press(gLock, on); gVirar.disabled = !on;
  if (on) {
    controls.autoRotate = false; press(rot, false);
    tween = null;
    controls.enabled = false;                                   // preset: the camera does not move
    controls.minPolarAngle = 0; controls.maxPolarAngle = Math.PI;
    applyLock(true);
    resetAll();
    hintEl.textContent = 'Preset travado · arraste o carrinho no chão · scroll gira o carrinho';
  } else {
    camera.clearViewOffset();
    controls.enabled = !grid.camLock;                           // the padlock keeps the camera still
    resetAll();
    controls.enableRotate = true;
    controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE; controls.touches.ONE = THREE.TOUCH.ROTATE;
    controls.minDistance = 0.4; controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI * 0.6;
    hintEl.textContent = HINT;
    resize();
    const foto = document.getElementById('v-foto');
    views.forEach(x => press(x, x === foto));
    viewFrom(305, 15);
  }
  note();
}
function setEdit(on) {
  grid.edit = on; press(gEdit, on);
  stage.classList.toggle('edit', on);
  note(); drawOverlay();
}
gLock.addEventListener('click', () => setLock(!grid.locked));
gEdit.addEventListener('click', () => setEdit(!grid.edit));
gVirar.addEventListener('click', () => { if (presetOn()) { placeCart(undefined, undefined, cartRig.rotation.y + Math.PI / 2); return; } grid.axis = (grid.axis + 1) % 4; saveGrid(); if (grid.locked) applyLock(true); drawOverlay(); });

const CART_VIEWS = { 'v-frente': 'frente', 'v-lat': 'lado', 'v-late': 'ladoe', 'v-34': '34', 'v-34e': '34e', 'v-t34': 't34', 'v-t34e': 't34e', 'v-foto': 'foto', 'v-tras': 'tras' };
for (const [id, v] of Object.entries(CART_VIEWS)) document.getElementById(id).dataset.cart = v;
document.querySelector('.controls').addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('button[data-view]');
  if (!b || !presetOn() || !b.dataset.cart) return;
  e.stopImmediatePropagation(); e.preventDefault();
  faceCart(b.dataset.cart);
}, true);

// sliders
const SL = {
  lente: { id: 'r-lente', show: PERSP, get: P => P.lente, set: (P, v) => { P.lente = v; }, fmt: v => v + ' mm' },
  giro:  { id: 'r-giro', show: ['dois', 'tres'], get: P => P.giro, set: (P, v) => { P.giro = v; }, fmt: v => v + '°' },
  incl:  { id: 'r-incl', show: ['tres', 'chao'], get: P => P.incl, set: (P, v) => { P.incl = v; }, fmt: v => v + '°' },
  faixa: { id: 'r-faixa', show: ['tunel', 'comodo', 'tunel2d'],
    range: () => (kind() === 'tunel2d' ? [0, 15, 0.5] : [180, 400, 5]),
    get: P => (kind() === 'tunel2d' ? Math.round((P.faixa ?? 0.055) * 1000) / 10 : P.teto ?? (kind() === 'comodo' ? 270 : 260)),
    set: (P, v) => { if (kind() === 'tunel2d') P.faixa = v / 100; else P.teto = v; },
    fmt: v => (kind() === 'tunel2d' ? 'faixa ' + String(v).replace('.', ',') + '%' : (v / 100).toFixed(2).replace('.', ',') + ' m') },
  fundo: { id: 'r-fundo', show: ['comodo'], get: P => P.largura ?? 500, set: (P, v) => { P.largura = v; }, fmt: v => (v / 100).toFixed(1).replace('.', ',') + ' m' },
  dens:  { id: 'r-dens', show: [...PERSP, 'quad'], get: P => P.dens, set: (P, v) => { P.dens = v; }, fmt: v => (PERSP.includes(kind()) ? Math.round(cellOf(v) * 1000) / 10 + ' cm' : String(v)) },
};
function syncSliders() {
  const P = P_();
  for (const sl of Object.values(SL)) {
    const lab = document.getElementById(sl.id), inp = lab.querySelector('input'), out = lab.querySelector('output');
    const vis = !!P && sl.show.includes(kind()) && !presetOn();
    lab.hidden = !vis;
    if (vis && sl.range) { const [a, b, st] = sl.range(); inp.min = a; inp.max = b; inp.step = st; }
    if (vis) { inp.value = sl.get(P); out.textContent = sl.fmt(+inp.value); }
  }
  const op = document.getElementById('r-opac');
  op.querySelector('input').value = Math.round(grid.opac * 100);
  op.querySelector('output').textContent = Math.round(grid.opac * 100) + '%';
  document.getElementById('g-cor').value = grid.cor;
  press(document.getElementById('g-png'), grid.inPNG);
  gEdit.hidden = presetOn(); if (presetOn() && grid.edit) setEdit(false);
  gVirar.textContent = presetOn() ? 'Girar carrinho 90°' : 'Virar carrinho 90°';
  document.getElementById('g-reset').textContent = presetOn() ? 'Centralizar carrinho' : 'Restaurar modelo';
  note();
}
for (const sl of Object.values(SL)) {
  const lab = document.getElementById(sl.id), inp = lab.querySelector('input'), out = lab.querySelector('output');
  inp.addEventListener('input', () => {
    const P = P_(); if (!P) return;
    sl.set(P, +inp.value); out.textContent = sl.fmt(+inp.value);
    if (grid.locked) applyLock(false);
    drawOverlay(); note(); saveGrid();
  });
}
document.querySelector('#r-opac input').addEventListener('input', e => {
  grid.opac = +e.target.value / 100;
  document.querySelector('#r-opac output').textContent = e.target.value + '%';
  drawOverlay(); saveGrid();
});
document.getElementById('g-cor').addEventListener('change', e => { grid.cor = e.target.value; drawOverlay(); saveGrid(); });
document.getElementById('g-png').addEventListener('click', e => { grid.inPNG = !grid.inPNG; press(e.currentTarget, grid.inPNG); saveGrid(); });

// templates: one on/off button plus a menu of models
const gOn = document.getElementById('g-on'), gTpl = document.getElementById('g-tpl');
function setTpl(t) {
  if (t in TPL) grid.tpl = t;
  gTpl.value = grid.tpl;
  press(gOn, grid.on);
  gTools.hidden = !grid.on;
  const persp = grid.on && PERSP.includes(kind());
  gLock.disabled = !persp;
  if (persp) { if (grid.locked) { applyLock(true); resetAll(); } else setLock(true); }       // the cart sits on the grid's floor
  else if (grid.locked) setLock(false);
  if (!grid.on && grid.edit) setEdit(false);
  syncSliders(); drawOverlay(); saveGrid();
}
gOn.addEventListener('click', () => { grid.on = !grid.on; setTpl(grid.tpl); });
gTpl.addEventListener('change', () => { grid.on = true; if (gTpl.value in TPL) grid.params[gTpl.value] = { ...TPL[gTpl.value] }; setTpl(gTpl.value); });   // picking a model always brings its own camera and lens
document.getElementById('g-reset').addEventListener('click', () => {
  if (!grid.on) return;
  grid.params[grid.tpl] = { ...TPL[grid.tpl] };
  if (presetOn()) { resetCart(); faceCart(cartView); }
  syncSliders(); if (grid.locked) applyLock(true); drawOverlay(); saveGrid();
});

// dragging handles
let dragH = null;
const local = e => { const r = gridCv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
gridCv.addEventListener('pointerdown', e => {
  if (!grid.edit) return;
  if (!grid.locked && PERSP.includes(kind())) { setLock(true); drawOverlay(); }
  const [x, y] = local(e), W = stage.clientWidth, H = stage.clientHeight;
  let best = null, bd = 22;
  for (const h of handles(W, H)) { if (!onScreen(h, W, H)) continue; const d = Math.hypot(h.x - x, h.y - y); if (d < bd) { bd = d; best = h; } }
  if (!best) return;
  dragH = best.lb;
  gridCv.setPointerCapture(e.pointerId); gridCv.classList.add('dragging');
  e.preventDefault();
});
gridCv.addEventListener('pointermove', e => {
  if (!dragH) return;
  const [x, y] = local(e), W = stage.clientWidth, H = stage.clientHeight;
  const h = handles(W, H).find(q => q.lb === dragH);
  if (!h) return;
  h.drag(x, y);
  if (grid.locked) applyLock(false);
  syncSliders(); drawOverlay();
});
const endDrag = () => { if (dragH) { dragH = null; gridCv.classList.remove('dragging'); saveGrid(); } };
gridCv.addEventListener('pointerup', endDrag);
gridCv.addEventListener('pointercancel', endDrag);

// real floor grid in the 3D scene (25 cm, strong line every 1 m)
const floorGrid = new THREE.Group();
function buildFloorGrid(dark) {
  for (const c of [...floorGrid.children]) { floorGrid.remove(c); c.geometry.dispose(); c.material.dispose(); }
  const fg1 = dark ? new THREE.GridHelper(10, 40, 0x4a504d, 0x424845) : new THREE.GridHelper(10, 40, 0xa9afab, 0xc4c8c5);
  const fg2 = dark ? new THREE.GridHelper(10, 10, 0x2a8f55, 0x7a807d) : new THREE.GridHelper(10, 10, 0x009A44, 0x7b827e);
  for (const g of [fg1, fg2]) { g.material.transparent = true; g.material.depthWrite = false; }
  fg1.material.opacity = dark ? 0.4 : 0.6; fg2.material.opacity = dark ? 0.5 : 0.8;
  fg1.position.y = 0.0006; fg2.position.y = 0.0012;
  floorGrid.add(fg1, fg2);
}
buildFloorGrid(false);
floorGrid.position.set(TARGET.x, 0, 0);
floorGrid.visible = false;
scene.add(floorGrid);
document.getElementById('g-chao3d').addEventListener('click', e => { floorGrid.visible = !floorGrid.visible; press(e.currentTarget, floorGrid.visible); });

function gridOnResize() { if (grid.locked) applyLock(false); drawOverlay(); }
setTpl(grid.tpl in TPL ? grid.tpl : 'tunel');
