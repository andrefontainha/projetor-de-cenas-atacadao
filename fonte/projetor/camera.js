// ---------- camera: trackpad gestures + an on-screen camera controller ----------
// Trackpad (free camera): two fingers = orbit around the target · Shift + two fingers = pan · pinch = zoom.
// A mouse wheel still zooms as before (OrbitControls). With the grid preset locked, the camera stays put:
// two fingers turn the selected object, pinch scales it (grid.js).
// The controller (bottom-left of the scene): hold the arrows to orbit, ✥ switches them to pan, + / − zoom,
// ⤒ / ⤓ raise or lower the camera, ⟲ goes back to the "Como a foto" view.
function isTrackpad(e) {
  if (e.ctrlKey) return true;                                   // pinch arrives as a ctrl + wheel
  if (e.deltaMode !== 0) return false;                          // line / page steps: a real wheel
  if (e.deltaX !== 0) return true;                              // sideways scroll: fingers
  return Math.abs(e.deltaY) < 40 || !Number.isInteger(e.deltaY); // small or fractional steps: fingers
}
const camFree = () => !grid.locked && controls.enabled;
const _off = new THREE.Vector3(), _sph = new THREE.Spherical();
function camOrbit(dAz, dPol) {                                  // radians
  tween = null;
  _off.copy(camera.position).sub(controls.target);
  _sph.setFromVector3(_off);
  _sph.theta -= dAz;
  _sph.phi = THREE.MathUtils.clamp(_sph.phi + dPol, Math.max(0.02, controls.minPolarAngle), Math.min(Math.PI - 0.02, controls.maxPolarAngle));
  _off.setFromSpherical(_sph);
  camera.position.copy(controls.target).add(_off);
  camera.lookAt(controls.target); controls.update();
}
function camDolly(f) {                                          // f < 1 closer, f > 1 further
  tween = null;
  _off.copy(camera.position).sub(controls.target);
  const L = THREE.MathUtils.clamp(_off.length() * f, controls.minDistance, controls.maxDistance);
  _off.setLength(L);
  camera.position.copy(controls.target).add(_off);
  controls.update();
}
function camPan(dx, dy) {                                       // in screen fractions of the view
  tween = null;
  const dist = camera.position.distanceTo(controls.target);
  const h = 2 * dist * Math.tan(camera.fov * D2R / 2);
  const R = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const U = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const mv = R.multiplyScalar(-dx * h * camera.aspect).addScaledVector(U, dy * h);
  camera.position.add(mv); controls.target.add(mv);
  controls.update();
}
function camLift(dy) {                                          // raise / lower camera and target together (metres)
  tween = null;
  const mv = new THREE.Vector3(0, dy, 0);
  if (camera.position.y + dy < 0.05) mv.y = 0.05 - camera.position.y;
  camera.position.add(mv); controls.target.add(mv);
  controls.update();
}
// trackpad gestures on the scene (free camera only; the locked preset is handled in grid.js)
renderer.domElement.addEventListener('wheel', e => {
  if (!camFree() || !isTrackpad(e)) return;                     // mouse wheel: OrbitControls zoom as before
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.ctrlKey) camDolly(Math.exp(e.deltaY * 0.012));
  else if (e.shiftKey) camPan(e.deltaX / stage.clientHeight, -e.deltaY / stage.clientHeight);
  else camOrbit(-e.deltaX * 0.006, -e.deltaY * 0.006);
}, { passive: false, capture: true });
// Safari sends pinch as gesture events
let _gs = 1;
stage.addEventListener('gesturestart', e => { e.preventDefault(); _gs = 1; });
stage.addEventListener('gesturechange', e => { e.preventDefault(); if (!camFree()) return; camDolly(_gs / e.scale); _gs = e.scale; });

// ---- on-screen controller ----
const camStyle = document.createElement('style');
camStyle.textContent = `
.camctl { position: absolute; right: 22px; bottom: 128px; z-index: 5; display: flex; flex-direction: column; align-items: center; gap: 4px;
  opacity: .62; transition: opacity .18s; user-select: none; -webkit-user-select: none; touch-action: none; }
.camctl:hover, .camctl:focus-within { opacity: 1; }
.camctl .pad { display: grid; grid-template-columns: repeat(3, 24px); grid-template-rows: repeat(3, 24px); gap: 1px; padding: 3px; border-radius: 50%;
  background: color-mix(in srgb, var(--chip, #fff) 55%, transparent); border: 1px solid color-mix(in srgb, var(--line, #ccc) 70%, transparent);
 }
.camctl .row { display: flex; gap: 2px; padding: 2px; border-radius: 14px;
  background: color-mix(in srgb, var(--chip, #fff) 55%, transparent); border: 1px solid color-mix(in srgb, var(--line, #ccc) 70%, transparent);
 }
.camctl button { width: 24px; height: 24px; min-width: 0; padding: 0; margin: 0; border-radius: 50%; font-size: 11px; line-height: 1; display: grid; place-items: center;
  background: transparent; border: 0; box-shadow: none; }
.camctl button:hover { background: color-mix(in srgb, var(--accent, #FF6B00) 22%, transparent); }
.camctl button[aria-pressed="true"] { background: var(--accent, #FF6B00); color: #fff; }
.camctl.off { opacity: .3; }
.camctl.locked button:not([data-cam="lock"]):not([data-cam="min"]) { opacity: .3; pointer-events: none; }
.camctl button[data-cam="lock"] .shackle { transition: transform .15s; }
.camctl button[data-cam="lock"][aria-pressed="false"] .shackle { transform: translate(4px, -1px); }
.camctl.min > :not(.mini) { display: none; }
.camctl .mini { display: none; }
.camctl.min .mini { display: grid; background: color-mix(in srgb, var(--chip, #fff) 55%, transparent); border: 1px solid var(--line, #ccc); }
`;
document.head.append(camStyle);
const camEl = document.createElement('div');
camEl.className = 'camctl'; camEl.setAttribute('role', 'group'); camEl.setAttribute('aria-label', 'Controle da câmera');
const CB = [
  ['up', '▲', 'Girar a câmera para cima (segure)', 2, 1],
  ['left', '◀', 'Girar a câmera para a esquerda (segure)', 1, 2],
  ['reset', '⟲', 'Voltar à vista Como a foto', 2, 2],
  ['right', '▶', 'Girar a câmera para a direita (segure)', 3, 2],
  ['down', '▼', 'Girar a câmera para baixo (segure)', 2, 3],
];
const LOCK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path class="shackle" d="M8 11V7a4 4 0 0 1 8 0"/></svg>';
const cbtn = (a, t, ti, st = '') => `<button data-cam="${a}" title="${ti}" aria-label="${ti}"${st ? ` style="${st}"` : ''}>${t}</button>`;
camEl.innerHTML = '<div class="pad">' + CB.map(([a, t, ti, c, r]) => cbtn(a, t, ti, `grid-column:${c};grid-row:${r}`)).join('') + '</div>'
  + '<div class="row">' + cbtn('in', '+', 'Aproximar (segure)', 'font-size:15px') + cbtn('out', '−', 'Afastar (segure)', 'font-size:15px')
  + cbtn('pan', '✥', 'Setas movem (deslocam) a câmera em vez de girar') + '</div>'
  + '<div class="row">' + cbtn('lift', '⤒', 'Subir a câmera (segure)') + cbtn('eye', '1,6', 'Altura do olho (1,60 m), olhando reto', 'font-size:9px;font-weight:700')
  + cbtn('drop', '⤓', 'Descer a câmera (segure)') + '</div>'
  + '<div class="row">' + cbtn('lock', LOCK_SVG, 'Travar a câmera onde está (os objetos continuam se mexendo)') + cbtn('min', '◎', 'Esconder o controle da câmera') + '</div>'
  + cbtn('min', '◎', 'Mostrar o controle da câmera').replace('<button', '<button class="mini"');
stage.append(camEl);
let camPanMode = false, camHold = null;
try { if (localStorage.getItem('carrinho.camctl') === 'min') camEl.classList.add('min'); } catch (e) {}
const camEye = () => {                                           // eye height (1,60 m), looking almost level
  tween = null;
  camera.position.y = 1.6; controls.target.y = 1.35;
  camera.lookAt(controls.target); controls.update();
};
function camStep(a, dt) {                                       // dt in seconds: speeds per second
  const s = dt;
  if (a === 'left' || a === 'right' || a === 'up' || a === 'down') {
    const sx = a === 'left' ? -1 : a === 'right' ? 1 : 0, sy = a === 'up' ? 1 : a === 'down' ? -1 : 0;
    if (camPanMode) camPan(sx * 0.45 * s, sy * 0.45 * s);
    else camOrbit(-sx * 1.1 * s, sy * 0.8 * s);
  } else if (a === 'in') camDolly(Math.exp(-1.1 * s));
  else if (a === 'out') camDolly(Math.exp(1.1 * s));
  else if (a === 'lift') camLift(Math.max(0.6, camera.position.distanceTo(controls.target) * 0.35) * s);
  else if (a === 'drop') camLift(-Math.max(0.6, camera.position.distanceTo(controls.target) * 0.35) * s);
}
const HOLD = new Set(['left', 'right', 'up', 'down', 'in', 'out', 'lift', 'drop']);
camEl.addEventListener('pointerdown', e => {
  const b = e.target.closest('button[data-cam]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const a = b.dataset.cam;
  if (a === 'min') { camEl.classList.toggle('min'); try { localStorage.setItem('carrinho.camctl', camEl.classList.contains('min') ? 'min' : ''); } catch (x) {} return; }
  if (a === 'lock') { setCamLock(!grid.camLock); return; }
  if (camLockNote()) return;
  if (!camFree()) { const n = document.getElementById('g-note'); if (n) n.textContent = 'Câmera travada no grid: desligue "Encaixar câmera" para mexer nela.'; return; }
  if (a === 'pan') { camPanMode = !camPanMode; press(b, camPanMode); return; }
  if (a === 'reset') { document.getElementById('v-foto')?.click(); return; }
  if (a === 'eye') { camEye(); return; }
  if (!HOLD.has(a)) return;
  b.setPointerCapture(e.pointerId);
  let t0 = performance.now();
  camStep(a, 0.06);                                              // a tap still moves a little
  const loop = t => { if (camHold !== loop) return; camStep(a, Math.min(0.05, (t - t0) / 1000)); t0 = t; requestAnimationFrame(loop); };
  camHold = loop; requestAnimationFrame(loop);
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) camEl.addEventListener(ev, () => { camHold = null; });
camEl.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
setInterval(() => camEl.classList.toggle('off', grid.locked), 400);   // dim while the grid preset holds the camera
// padlock: the camera stays exactly where it is (mouse, trackpad, controller, views, scenarios); objects still move:
// drag an object on the floor, scroll / two fingers turn it, pinch scales it, like in the locked preset
function camLockNote() {
  if (!grid.camLock) return false;
  const n = document.getElementById('g-note'); if (n) n.textContent = 'Câmera travada pelo cadeado: clique no cadeado do controle da câmera para soltar.';
  return true;
}
function setCamLock(on) {
  grid.camLock = on;
  if (on) { tween = null; controls.autoRotate = false; press(rot, false); }
  controls.enabled = !on && !grid.locked;
  const b = camEl.querySelector('[data-cam="lock"]');
  press(b, on);
  b.title = on ? 'Câmera travada: clique para soltar' : 'Travar a câmera onde está (os objetos continuam se mexendo)';
  b.setAttribute('aria-label', b.title);
  camEl.classList.toggle('locked', on);
  document.querySelectorAll('.lj-drag').forEach(x => press(x, on));
  hintEl.textContent = on ? 'Câmera travada · arraste o objeto no chão · scroll gira · pinça muda o tamanho' : (grid.locked ? 'Preset travado · arraste o carrinho no chão · scroll gira o carrinho' : HINT);
  const n = document.getElementById('g-note'); if (n) n.textContent = on ? 'Câmera travada: só os objetos se mexem.' : 'Câmera solta.';
}
setCamLock(false);
{ const _vf = viewFrom; viewFrom = function (...a) { if (camLockNote()) return; return _vf.apply(this, a); }; }   // dim while the grid preset holds the camera
