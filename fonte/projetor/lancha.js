// ---------- carrinho-lancha: the B2B cart driven like a speedboat ----------
// A rider sits astride a saddle on the basket facing the cart's handle and holds its grips like a jet ski's handlebar
// (or faces the platform with a boat helm on a post), sized like the jet-ski reference photo; supermarket products ride on the platform and follow its tilt (spring up / down).
// Everything lives in the B2B pivot, so it moves, turns, scales and sinks with the cart.
var lancha = null;                                  // var: historico.js may snapshot before this file runs
lancha = { on: false, tipo: 'homem', cmd: 'bracos', tam: 100, casco: true, prod: true, piloto: true };   // prod: products on the platform (off = rider only)   // cmd: hands on the cart's handle or a boat helm · tam: % of the jet-ski proportion · casco: hull instead of wheels
const LA = { feet: V3(0.17, 0.418, 0), seat: 0.885, k0: 0.6 };   // basket floor centre and seat top (cart space); k0: rider scale at 100%
// proportion from the jet-ski photo: the seated rider's head is ~0.45 of the craft's length above the seat;
// the cart is ~1,35 m from handle to bow, so a 1,78 m man rides at ~60% scale
const laMats = {
  madeira: new THREE.MeshStandardMaterial({ color: 0x7A4A24, roughness: 0.45, metalness: 0 }),
  cromo:   new THREE.MeshStandardMaterial({ color: 0xD6D9DC, roughness: 0.18, metalness: 1 }),
  poste:   new THREE.MeshStandardMaterial({ color: 0x2E2E2E, roughness: 0.4, metalness: 0.7 }),
};
for (const m of Object.values(laMats)) m.userData.shared = true;
const laG = new THREE.Group(); laG.name = 'Carrinho-lancha'; laG.visible = false;
const laDeck = new THREE.Group(); laDeck.name = 'Produtos na prancha (lancha)'; laDeck.visible = false;
const laHull = new THREE.Group(); laHull.name = 'Casco de jet ski'; laHull.visible = false;
rigs.b2b.pivot.add(laG, laDeck, laHull);
// ---- stylised jet-ski hull under the cart (no wheels): lofted cross-sections following the cart's base, bow at the handle ----
// colours from the reference photo: lime upper band, purple stripe, deep green lower hull; no brand marks
const hullMats = {
  lima:  new THREE.MeshPhysicalMaterial({ color: 0x8CD136, roughness: 0.28, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide }),
  roxo:  new THREE.MeshPhysicalMaterial({ color: 0x9B3FD1, roughness: 0.3, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide }),
  verde: new THREE.MeshPhysicalMaterial({ color: 0x2F9E3A, roughness: 0.3, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide }),
  preto: new THREE.MeshStandardMaterial({ color: 0x1E1E1E, roughness: 0.6, side: THREE.DoubleSide }),
};
for (const m of Object.values(hullMats)) m.userData.shared = true;
function buildHull() {
  for (const o of [...laHull.children]) laHull.remove(o);
  // footprint of the cart's base: from just past the chassis' back (handle side, the bow: x ≈ 0) to the platform's
  // front edge (the stern, x ≈ 1.24), as wide as the platform; the V-bottom lifts toward the handle end
  const xbow = -0.04, xst = 1.255, N = 40, st = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = xbow + t * (xst - xbow);                                  // t: 0 bow → 1 stern
    const w = 0.302 * (t < 0.12 ? 0.74 + 0.26 * Math.sqrt(Math.max(0, 1 - ((0.12 - t) / 0.12) ** 2)) : 1);
    const yt = 0.232 + (t < 0.15 ? 0.035 * ((0.15 - t) / 0.15) ** 2 : 0);
    const yk = 0.035 + (t < 0.4 ? 0.15 * ((0.4 - t) / 0.4) ** 1.7 : 0);
    const yc = Math.min(yk + 0.07, yt - 0.09);
    st.push([[x, yt, -w], [x, yt - 0.055, -w], [x, yt - 0.085, -w * 0.97], [x, yc, -w * 0.84], [x, yk, 0]]);
  }
  const band = (a, b, mat) => {                    // loft between profile points a and b, both sides
    const pos = [], idx = [];
    for (const sg of [1, -1]) {
      const base = pos.length / 3;
      st.forEach(P => { for (const q of [P[a], P[b]]) pos.push(q[0], q[1], q[2] * sg); });
      for (let i = 0; i < N; i++) { const j = base + i * 2; if (sg > 0) idx.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); else idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); laHull.add(m); return m;
  };
  band(0, 1, hullMats.lima); band(1, 2, hullMats.roxo); band(2, 3, hullMats.verde); band(3, 4, hullMats.verde);
  // flat ends (bow and transom) and a top plate under the deck
  for (const [P, mat] of [[st[0], hullMats.lima], [st[N], hullMats.preto]]) {
    const sh = new THREE.Shape(); sh.moveTo(P[0][2], P[0][1]); for (const k of [1, 2, 3, 4]) sh.lineTo(P[k][2], P[k][1]); for (const k of [3, 2, 1, 0]) sh.lineTo(-P[k][2], P[k][1]); sh.closePath();
    const cap = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat); cap.rotation.y = Math.PI / 2; cap.position.x = P[0][0]; laHull.add(cap);
  }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(xst - xbow, 0.6), hullMats.lima); top.rotation.x = -Math.PI / 2; top.position.set((xbow + xst) / 2, 0.228, 0); laHull.add(top);
  // black rub rail along the gunwale
  const rail = []; st.forEach(P => rail.push(V3(P[0][0], P[0][1] + 0.004, P[0][2])));
  for (const sg of [1, -1]) { const c = new THREE.CatmullRomCurve3(rail.map(v => V3(v.x, v.y, v.z * sg))); laHull.add(new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.012, 8, false), hullMats.preto)); }
  laHull.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
}
// the cart's wheels (GLB nodes Roda_*) hide while the hull is on
function laWheels(show) {
  for (const c of [carts.alta, carts.baixa]) c?.traverse(o => { if (/^Roda_/.test(o.name || '')) o.visible = show; });
}
function laWheel(r) {                                // a classic helm: wooden rim, 8 spokes with knobs, chrome hub
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.07, 10, 40), laMats.madeira));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, d = V3(Math.cos(a), Math.sin(a), 0);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.03, r * 0.03, r * 1.3, 8), laMats.madeira);
    sp.position.copy(d).multiplyScalar(r * 0.65); sp.quaternion.setFromUnitVectors(V3(0, 1, 0), d); g.add(sp);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(r * 0.08, 10, 8), laMats.madeira);
    kn.scale.set(1, 1.6, 1); kn.position.copy(d).multiplyScalar(r * 1.33); kn.quaternion.setFromUnitVectors(V3(0, 1, 0), d); g.add(kn);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.17, r * 0.17, r * 0.18, 18), laMats.cromo); hub.rotation.x = Math.PI / 2; g.add(hub);
  return g;
}
POSE_FN.lancha = (M, opt) => ({                     // seated astride like on a jet ski: leaning in, knees bent, feet on the basket floor
  pelvisY: opt.seatY + 0.05 * M.H, pelvisX: -0.03 * M.H, pitch: opt.cmd === 'alca' ? 20 : opt.cmd === 'bracos' ? -4 : 14,
  feet: s => ({ p: pv(opt.cmd === 'timao' ? 0.13 * M.H : 0.015 * M.H, M.ankle, s * M.hipW * 1.9), toe: s * 0.15 }),   // facing the handle: feet under the body, inside the basket
  knee: s => pv(1, 0.35, s * 0.45),
  hands: s => opt.cmd === 'bracos'
    ? { t: S => S.clone().add(pv(0.06 * M.H, (M.ua + M.fa) * 0.92, s * (M.ua + M.fa) * 0.38)), bend: pv(0, 0, s), shape: 'fist', palm: pv(1, 0, 0) }   // both arms up, celebrating
    : { t: () => opt.grip[s].clone(), bend: pv(-0.2, -1, s * 1.1), shape: 'grip', palm: opt.cmd === 'alca' ? pv(0, -1, 0) : pv(0, 0, -s) },
  head: { pitch: opt.cmd === 'bracos' ? 8 : -10 },
});
const laBarMats = { punho: new THREE.MeshStandardMaterial({ color: 0x1C1C1C, roughness: 0.75 }), verde: new THREE.MeshStandardMaterial({ color: 0x00A651, roughness: 0.35, metalness: 0.1 }) };
for (const m of Object.values(laBarMats)) m.userData.shared = true;
function lanchaBuild() {
  for (const o of [...laG.children]) laG.remove(o);
  const M = pMeasures(lancha.tipo), H = M.H, k = LA.k0 * lancha.tam / 100;
  const seatY = (LA.seat - LA.feet.y) / k;                                          // in the rider's own (unscaled) space
  const shY = seatY + 0.05 * H + M.torso;                                           // about the shoulders
  const grip = {};                                                                 // no saddle: the rider just sits at the basket's rim height
  if (lancha.cmd === 'bracos') {
    // facing the front of the cart (the platform, +X), sitting tall with both arms up
    const ch = buildChar(lancha.tipo, 'lancha', { grip, seatY, cmd: 'bracos' });
    ch.name = PTIPOS[lancha.tipo].nome + ' de braços para cima'; ch.scale.setScalar(k); ch.position.copy(LA.feet).setX(0.15); ch.userData.laPiloto = 1; laG.add(ch);
  } else if (lancha.cmd === 'alca') {
    // facing the cart's own handle (−X), both hands on its green grips: the handle is the handlebar
    const g = MODELOS.b2b.hand, P0 = LA.feet.clone().setX(0.23);                  // grip in cart space: x, y, ±z; rider a little back from the basket's rear wall
    for (const s of [1, -1]) grip[s] = pv(-(g.x - P0.x) / k - 0.02, (g.y - P0.y) / k + 0.01, s * g.z / k);
    const ch = buildChar(lancha.tipo, 'lancha', { grip, seatY, cmd: 'alca' });
    ch.name = PTIPOS[lancha.tipo].nome + ' pilotando'; ch.scale.setScalar(k); ch.position.copy(P0); ch.rotation.y = Math.PI; ch.userData.laPiloto = 1; laG.add(ch);
  } else {
    const a = 0.85, r = 0.12 * H, c = pv(0.25 * H, shY - 0.16 * H, 0);            // boat helm facing the platform, leaning back ~50°
    for (const s of [1, -1]) { const q = pv(0, r * 0.45, s * r * 0.89); grip[s] = c.clone().add(pv(q.y * Math.sin(a) - 0.012, q.y * Math.cos(a), q.z)); }
    const ctl = new THREE.Group(), wh = laWheel(r); wh.rotation.y = Math.PI / 2; ctl.add(wh); ctl.rotation.z = -a;
    const ch = buildChar(lancha.tipo, 'lancha', { grip, seatY, cmd: 'timao' });
    ch.name = PTIPOS[lancha.tipo].nome + ' pilotando'; ch.scale.setScalar(k); ch.position.copy(LA.feet); ch.userData.laPiloto = 1; laG.add(ch);
    ctl.scale.setScalar(k); ctl.position.copy(LA.feet).addScaledVector(c, k); laG.add(ctl);
    const top = ctl.position.clone(), bot = V3(0.4, 0.83, 0), d = top.clone().sub(bot);   // post down to the front rim of the basket
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, Math.max(0.02, d.length()), 12), laMats.poste);
    post.position.copy(bot).addScaledVector(d, 0.5); post.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); laG.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.12), laMats.poste); foot.position.copy(bot); laG.add(foot);
  }
  laG.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  thKey = '';
}
function lanchaProdutos() {                          // supermarket products on the platform, in front of the basket
  for (const o of [...laDeck.children]) laDeck.remove(o);
  laDeck.add(fillBasket({ x0: 0.47 - DX1, x1: -0.03, y0: DECK_TOP, yTop: DECK_TOP + 0.17, hw: () => DY - 0.025 }));
  thKey = '';
}
function setLancha(on) {
  lancha.on = on;
  if (on) {
    if (!laG.children.length) lanchaBuild();
    if (!laDeck.children.length) lanchaProdutos();
    if (state.caixas) setCaixas(false);              // the kraft boxes would sit where the products go
    if (state.modelo !== 'b2b' && state.modelo !== 'dois') document.querySelector('button[data-modelo="b2b"]').click();
    selectCart('b2b');
  }
  lanchaUI(); updModeloUI(); thKey = '';
}
// follow the platform's tilt and the cart's visibility every frame
(function laLoop() {
  laDeck.position.copy(deck.position); laDeck.rotation.copy(deck.rotation);
  const vis = lancha.on && shownKeys().includes('b2b'), hull = vis && lancha.casco;
  laG.visible = vis; laDeck.visible = vis && lancha.prod;
  for (const o of laG.children) if (o.userData.laPiloto && o.visible !== lancha.piloto) { o.visible = lancha.piloto; thKey = ''; }   // rider on/off
  const bowFront = lancha.cmd !== 'alca';
  if ((laHull.scale.x < 0) !== bowFront) { laHull.scale.x = bowFront ? -1 : 1; laHull.position.x = bowFront ? 1.215 : 0; }   // mirror about the cart's base: bow where the rider looks
  if (laHull.visible !== hull) { if (hull && !laHull.children.length) buildHull(); laHull.visible = hull; laWheels(!hull); thKey = ''; }
  requestAnimationFrame(laLoop);
})();
// controls in the B2B bar
{
  const row = document.createElement('span'); row.className = 'la-row';
  row.innerHTML = '<button id="la-on" aria-pressed="false" title="Personagem em pé na cesta pilotando o carrinho como uma lancha, com produtos na prancha">Lancha</button>'
    + '<select id="la-tipo" aria-label="Quem pilota a lancha">' + Object.entries(PTIPOS).map(([v, t]) => `<option value="${v}">${t.nome}</option>`).join('') + '</select>'
    + '<select id="la-cmd" aria-label="Comando da lancha"><option value="bracos">Braços para cima, virado para a frente</option><option value="alca">Mãos na alça do carrinho</option><option value="timao">Timão de lancha</option></select>'
    + '<button id="la-casco" aria-pressed="true" title="Carrinho estilizado sem rodas, com casco de jet ski embaixo">Casco de jet ski</button>'
    + '<label class="rng" id="la-tam" title="Tamanho do piloto · 100% = proporção da foto do jet ski · duplo clique volta a 100%">Piloto <input type="range" min="50" max="170" step="1" value="100"><output>100%</output></label>'
    + '<button id="la-piloto" aria-pressed="true" title="Mostrar ou tirar o personagem (desligado = só o carrinho-jet ski)">Com personagem</button>'
    + '<button id="la-semprod" aria-pressed="true" title="Mostrar ou tirar os produtos da prancha (desligado = só o personagem no jet ski)">Com produtos</button>'
    + '<button id="la-prod" title="Sortear outros produtos na prancha">Sortear produtos</button>';
  document.querySelector('#g-cart-b2b .c-centro').before(row);
  document.getElementById('la-on').addEventListener('click', () => setLancha(!lancha.on));
  document.getElementById('la-tipo').addEventListener('change', e => { lancha.tipo = e.target.value; lanchaBuild(); if (!lancha.on) setLancha(true); });
  document.getElementById('la-casco').addEventListener('click', () => { lancha.casco = !lancha.casco; if (!lancha.on) setLancha(true); lanchaUI(); });
  document.getElementById('la-cmd').addEventListener('change', e => { lancha.cmd = e.target.value; lanchaBuild(); if (!lancha.on) setLancha(true); });
  const tam = document.querySelector('#la-tam input');
  tam.addEventListener('input', () => { lancha.tam = +tam.value; document.querySelector('#la-tam output').textContent = tam.value + '%'; lanchaBuild(); });
  tam.addEventListener('dblclick', () => { tam.value = 100; tam.dispatchEvent(new Event('input')); });
  document.getElementById('la-prod').addEventListener('click', () => { lancha.prod = true; lanchaProdutos(); if (!lancha.on) setLancha(true); lanchaUI(); });
  document.getElementById('la-piloto').addEventListener('click', () => { lancha.piloto = !lancha.piloto; if (!lancha.on) setLancha(true); lanchaUI(); });
  document.getElementById('la-semprod').addEventListener('click', () => { lancha.prod = !lancha.prod; if (!lancha.on) setLancha(true); lanchaUI(); thKey = ''; });
}
function lanchaUI() {
  press(document.getElementById('la-on'), lancha.on);
  document.getElementById('la-tipo').value = lancha.tipo;
  document.getElementById('la-cmd').value = lancha.cmd;
  press(document.getElementById('la-casco'), lancha.casco);
  press(document.getElementById('la-semprod'), lancha.prod);
  press(document.getElementById('la-piloto'), lancha.piloto);
  document.querySelector('#la-tam input').value = lancha.tam; document.querySelector('#la-tam output').textContent = lancha.tam + '%';
  document.querySelector('.la-row').classList.toggle('off', !lancha.on);
}
function lanchaSnap() { return lancha ? [lancha.on ? 1 : 0, lancha.tipo, lancha.cmd, lancha.tam, lancha.casco ? 1 : 0, lancha.prod ? 1 : 0, lancha.piloto ? 1 : 0] : [0, 'homem', 'bracos', 100, 1, 1, 1]; }
function lanchaRestore(a) {
  if (!a || !lancha) return;
  let [on, tipo, cmd = 'bracos', tam = 100, casco = 1, prod = 1, piloto = 1] = a; if (cmd === 'guidao') cmd = 'alca';
  lancha.casco = !!casco; lancha.prod = !!prod; lancha.piloto = !!piloto;
  if (tipo !== lancha.tipo || cmd !== lancha.cmd || tam !== lancha.tam) { Object.assign(lancha, { tipo, cmd, tam }); lanchaBuild(); }
  if (!!on !== lancha.on) setLancha(!!on); else lanchaUI();
}
lanchaUI();
