// ---------- paper boat (squared notebook paper), an object like the carts, with an optional character inside ----------
// Classic folded boat: two V-shaped hull walls whose top edges run from the high tips down to the middle,
// a straight keel, and the double "sail" (a 4-faced pyramid with a vertical crease) standing in the middle.
// Local frame: X = length (bow at +X), Y = up, Z = width. 100% = 3,60 m long.
const BD = { L: 1.8, tipY: 1.45, midY: 0.72, midZ: 0.85, keel: 0.78, sailX: 0.5, sailY: 1.3, sailZ: 0.26, sq: 0.15 };   // wide hull (0,85 m each side at the middle)
const barco = { pers: false, tipo: 'homem', pose: 'remando', tam: 92 };

// squared paper: light blue grid, one red margin line, slightly warm white
function paperTexture() {
  const N = 32, px = 1024, c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d'), st = px / N;
  g.fillStyle = '#F8F9F7'; g.fillRect(0, 0, px, px);
  g.strokeStyle = 'rgba(96,170,214,0.85)'; g.lineWidth = 2;
  for (let i = 0; i <= N; i++) {
    g.beginPath(); g.moveTo(i * st, 0); g.lineTo(i * st, px); g.stroke();
    g.beginPath(); g.moveTo(0, i * st); g.lineTo(px, i * st); g.stroke();
  }
  g.strokeStyle = 'rgba(226,80,90,0.85)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(5.5 * st, 0); g.lineTo(5.5 * st, px); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { tex: t, tile: N * BD.sq };
}
const paper = paperTexture();
const paperMat = new THREE.MeshStandardMaterial({ map: paper.tex, roughness: 0.88, metalness: 0, side: THREE.DoubleSide });

function buildBarco() {
  const { L, tipY, midY, midZ, keel, sailX, sailY, sailZ } = BD;
  const pos = [], uv = [];
  const ca = Math.cos(0.72), sa = Math.sin(0.72);                // the grid runs on the diagonal, as in a folded sheet
  const tri = (a, b, c, du = 0) => {
    for (const p of [a, b, c]) {
      pos.push(p.x, p.y, p.z);
      uv.push((p.x * ca - p.y * sa) / paper.tile + du, (p.x * sa + p.y * ca) / paper.tile);
    }
  };
  for (const s of [1, -1]) for (const e of [1, -1]) {
    const T = V3(e * L, tipY, 0), M = V3(0, midY, s * midZ), K0 = V3(0, 0, 0), KE = V3(e * keel, 0, 0);
    tri(M, T, KE, s > 0 ? 0 : 0.37); tri(M, KE, K0, s > 0 ? 0 : 0.37);
    // inner pocket layer near each tip (the folded corner seen inside the hull)
    const P1 = T.clone().lerp(M, 0.42).add(V3(0, -0.04, -s * 0.05)), P2 = KE.clone().lerp(T, 0.3).add(V3(0, 0.02, -s * 0.01));
    tri(T.clone().add(V3(-e * 0.04, -0.05, -s * 0.004)), P1, P2, 0.21);
  }
  // sail: double layer opened a little, a vertical crease in the middle
  const A = V3(0, sailY, 0), B1 = V3(-sailX, 0.03, 0), B2 = V3(sailX, 0.03, 0), Cp = V3(0, 0.03, sailZ), Cm = V3(0, 0.03, -sailZ);
  tri(B1, Cp, A, 0.11); tri(Cp, B2, A, 0.11); tri(B2, Cm, A, 0.29); tri(Cm, B1, A, 0.29);
  const geo3 = new THREE.BufferGeometry();
  geo3.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo3.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo3.computeVertexNormals();
  const m = new THREE.Mesh(geo3, paperMat);
  m.castShadow = true; m.receiveShadow = true;
  // crisp folded edges: a hair-thin darker line along the top edges and the keel
  const edge = new THREE.MeshBasicMaterial({ color: 0xC9D3D8 });
  const lines = [];
  for (const s of [1, -1]) for (const e of [1, -1]) lines.push([V3(e * L, tipY, 0), V3(0, midY, s * midZ)], [V3(e * keel, 0, 0), V3(e * L, tipY, 0)]);
  lines.push([V3(-keel, 0, 0), V3(keel, 0, 0)], [B1, A], [B2, A], [Cp, A], [Cm, A]);
  const g = new THREE.Group(); g.name = 'Barco de papel';
  g.add(m, rodMesh(lines.map(([a, b]) => [a, b, 0.004]), edge, 6));
  g.position.set(TARGET.x, 0, 0);
  g.visible = false;
  return g;
}
extras.barco = buildBarco();
rigs.barco.pivot.add(extras.barco);

// ---- character inside the boat: stands towards the bow, head almost at the sail's top ----
// x just ahead of the sail; the hull is a V, so the feet go up to where it is as wide as the legs
const B_FEET_X = 0.72;
function bFeet(hc) {
  const { L, tipY, midY, midZ, keel } = BD, u = B_FEET_X / L;
  const yb = Math.max(0, B_FEET_X - keel) / (L - keel) * tipY, yg = midY + (tipY - midY) * u, zg = midZ * (1 - u);
  return yb + 0.13 * hc * (yg - yb) / zg;
}
// rowing with a giant pencil (eraser on top): both hands on the pencil, which goes over the gunwale
// and down to the floor outside the boat, its point drawing the path behind the boat
POSE_FN.remando = (M, opt) => ({
  pitch: 6, roll: 12, twist: -12,
  feet: s => ({ p: pv(s > 0 ? -0.03 * M.H : 0.05 * M.H, M.ankle, s * M.hipW * 0.9), toe: s * 0.1 }),
  hands: s => ({ t: () => opt.grip[s].clone(), bend: s > 0 ? pv(-0.6, -1, 0.4) : pv(-0.3, -0.6, -1), shape: 'grip', palm: s > 0 ? pv(0, 0.4, -1) : pv(0, -1, 0.3) }),
  head: { yaw: 18, pitch: -14 },
});
const pencilMats = {
  body: new THREE.MeshStandardMaterial({ color: 0xF2B705, roughness: 0.45 }),
  wood: new THREE.MeshStandardMaterial({ color: 0xE7C79A, roughness: 0.8 }),
  lead: new THREE.MeshStandardMaterial({ color: 0x2E3134, roughness: 0.35, metalness: 0.3 }),
  ferr: new THREE.MeshStandardMaterial({ color: 0xC9CDD1, roughness: 0.25, metalness: 1 }),
  eras: new THREE.MeshStandardMaterial({ color: 0xF08A9B, roughness: 0.7 }),
  line: new THREE.MeshBasicMaterial({ color: 0x3A3D40, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }),
};
// pencil from its point (tip) along dir; sizes follow the character's height
function buildPencil(tip, dir, len, r) {
  const g = new THREE.Group(); g.name = 'Lápis gigante';
  const parts = [['lead', 0.035, 0, 0.3], ['wood', 0.07, 0.3, 1], ['body', 0.77, 1, 1], ['ferr', 0.055, 1.06, 1.06], ['eras', 0.07, 1.04, 1.04]];
  let at = 0;
  for (const [m, f, r0, r1] of parts) {
    const l = f * len;
    const geo = m === 'body' ? new THREE.CylinderGeometry(r, r, l, 6) : new THREE.CylinderGeometry(r * r1, Math.max(0.0005, r * r0), l, m === 'ferr' || m === 'eras' ? 24 : 6);
    const o = new THREE.Mesh(geo, pencilMats[m]);
    o.position.copy(tip).addScaledVector(dir, at + l / 2);
    o.quaternion.setFromUnitVectors(Y_UP, dir);
    o.castShadow = true; o.receiveShadow = true;
    g.add(o); at += l;
  }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 1.04, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), pencilMats.eras);   // rounded eraser end
  cap.position.copy(tip).addScaledVector(dir, at); cap.quaternion.setFromUnitVectors(Y_UP, dir); cap.castShadow = true;
  g.add(cap);
  return g;
}
// the path drawn on the floor: a pencil stroke from the point, trailing behind the boat with a gentle wave
function buildTrail(tip, w) {
  const pts = [], N = 60, len = 5.5;
  for (let i = 0; i <= N; i++) { const t = i / N; pts.push(V3(tip.x - t * len, 0.004, tip.z + 0.22 * Math.sin(t * 5.2) * t + 0.08 * t)); }
  const pos = [], idx = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)], d = q.clone().sub(o).normalize(), n = V3(-d.z, 0, d.x);
    const ww = w * (0.75 + 0.25 * Math.sin(i * 1.7)) * (i < 2 ? 0.6 : 1);
    pos.push(p.x + n.x * ww, p.y, p.z + n.z * ww, p.x - n.x * ww, p.y, p.z - n.z * ww);
    if (i < N) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  });
  const geo3 = new THREE.BufferGeometry();
  geo3.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo3.setIndex(idx);
  pencilMats.line.color.set(isDark() ? 0xC4CACE : 0x3A3D40);              // graphite: dark on a light stage, light grey on a dark one
  const m = new THREE.Mesh(geo3, pencilMats.line); m.name = 'Traço do lápis'; m.renderOrder = 1;
  return m;
}
function barcoPers() {
  for (const k of ['barcoPers', 'barcoLapis', 'barcoTraco']) if (extras[k]) { extras[k].parent?.remove(extras[k]); extras[k] = null; }
  document.querySelector('.bpers').classList.toggle('off', !barco.pers);
  press(document.getElementById('b-pers'), barco.pers);
  document.getElementById('b-tam').querySelector('output').textContent = barco.tam + '%';
  if (!barco.pers) return;
  // size: a share of the middle part (the sail), default 92% → about 1,2 m at 100% boat scale
  const hc = (barco.tam / 100) * BD.sailY, k = hc / PTIPOS[barco.tipo].H;
  const C = V3(TARGET.x + B_FEET_X, bFeet(hc), 0);
  const opt = {};
  let pen = null;
  if (barco.pose === 'remando') {
    // grips in boat space: lower (right) hand just over the gunwale, upper (left) hand above the shoulder line
    const R = C.clone().add(V3(-0.02 * hc, 0.68 * hc, 0.43 * hc)), Lh = C.clone().add(V3(0.12 * hc, 1.02 * hc, 0.2 * hc));   // pencil out to the side, the body stays in view
    const dn = Lh.clone().sub(R).normalize();
    const tip = R.clone().addScaledVector(dn, -(R.y - 0.002) / dn.y);
    const top = Lh.clone().addScaledVector(dn, 0.4 * hc);
    pen = { tip, dn, len: top.distanceTo(tip), r: 0.032 * hc };
    opt.grip = { 1: R.clone().sub(C).divideScalar(k), [-1]: Lh.clone().sub(C).divideScalar(k) };
  }
  const ch = buildChar(barco.tipo, barco.pose, opt);
  ch.scale.setScalar(k);
  ch.position.copy(C);
  ch.name = 'Personagem no barco';
  rigs.barco.pivot.add(ch); extras.barcoPers = ch;
  if (pen) {
    extras.barcoLapis = buildPencil(pen.tip, pen.dn, pen.len, pen.r);
    extras.barcoTraco = buildTrail(pen.tip, 0.06 * hc / 1.2);
    rigs.barco.pivot.add(extras.barcoLapis, extras.barcoTraco);
  }
}
const barcoSnap = () => [barco.pers ? 1 : 0, barco.tipo, barco.pose, barco.tam];
function barcoRestore(a) {
  const [on, tipo, pose, tam] = a;
  if (!!on === barco.pers && tipo === barco.tipo && pose === barco.pose && tam === barco.tam) return;
  Object.assign(barco, { pers: !!on, tipo, pose, tam });
  document.getElementById('b-tipo').value = tipo; document.getElementById('b-pose').value = pose;
  document.getElementById('b-tam').querySelector('input').value = tam;
  barcoPers();
}
{
  const bt = document.getElementById('b-tipo'), bp = document.getElementById('b-pose'), tam = document.getElementById('b-tam').querySelector('input');
  bt.innerHTML = Object.entries(PTIPOS).map(([v, t]) => `<option value="${v}">${t.nome}</option>`).join('');
  bp.innerHTML = '<option value="remando">Remando com lápis gigante</option>' + Object.entries(PPOSES).filter(([v]) => v !== 'empurrando' && v !== 'sentado').map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  bp.value = barco.pose;
  document.getElementById('b-pers').addEventListener('click', () => { barco.pers = !barco.pers; barcoPers(); selectCart('barco'); });
  bt.addEventListener('change', () => { barco.tipo = bt.value; barco.pers = true; barcoPers(); });
  bp.addEventListener('change', () => { barco.pose = bp.value; barco.pers = true; barcoPers(); });
  tam.addEventListener('input', () => { barco.tam = +tam.value; barcoPers(); });
  tam.addEventListener('dblclick', () => { tam.value = 92; barco.tam = 92; barcoPers(); });
  barcoPers();
}
// "+ Barco de papel": the boat joins what is on screen, behind it, without moving the other objects
function setComBarco(on) {
  state.comBarco = on;
  applyVis(); updModeloUI();
  if (on && state.modelo !== 'barco') { selectCart('barco'); resetCart(); if (presetOn()) faceCart(cartView); }
  else if (!shownKeys().includes(ctlKey)) selectCart(shownKeys()[0] || 'b2b');
  selectCart(ctlKey); sunFollow();
}
document.getElementById('m-barco').addEventListener('click', () => setComBarco(!state.comBarco));
// "Só o barco" with a locked preset: step back so the whole boat fits
document.querySelector('button[data-modelo="barco"]').addEventListener('click', () => { if (presetOn()) { applyLock(true); resetCart(); faceCart(cartView); } });

document.getElementById('t-dark').addEventListener('click', () => pencilMats.line.color.set(isDark() ? 0xC4CACE : 0x3A3D40));
// ---- the × on each telinha: closes it and takes that object out of the scene; the others keep their place ----
function removeObj(k) {
  if (isPers(k)) { persDel(k); return; }
  const keep = cartsSnap(), m = state.modelo;
  if (k === 'loja') setComLoja(false);
  else if (k === 'barco' && state.comBarco && m !== 'barco') setComBarco(false);
  else if (k === 'base' && state.comBase && m !== 'base') setComBase(false);
  else {
    if (k === 'barco' || k === 'base' || m !== 'dois') setModelo('pers');
    else setModelo(k === 'b2b' ? 'cesta' : 'b2b');
    applyCarts(keep);
  }
  showTelaBar(); updModeloUI(); syncCart();
}
// a "Remover" button in each object's menu (carts, base, boat, store), same as the characters' and bags'
for (const [k, nome] of [['b2b', 'o carrinho prancha'], ['cesta', 'o carrinho cesta'], ['base', 'a base 3D'], ['barco', 'o barco de papel'], ['loja', 'a loja Atacadão']]) {
  const bar = document.getElementById('g-cart-' + k); if (!bar) continue;
  const b = document.createElement('button'); b.className = 'c-del'; b.textContent = 'Remover'; b.title = 'Tirar ' + nome + ' da cena';
  b.addEventListener('click', e => { e.stopPropagation(); removeObj(k); });
  bar.appendChild(b);
}
