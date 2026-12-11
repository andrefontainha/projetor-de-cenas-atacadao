// ---------- second cart, generic products, mannequin ----------
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const Y_UP = V3(0, 1, 0);
const extras = {};
const MODELOS = {
  b2b:   { tag: 'B2B', spec: 'Prancha 1,22 m articulada na frente · mola só atrás · alça 1,00 m · rodas Ø 200 mm', hand: { x: -0.105, y: 0.985, z: 0.22 } },
  dois:  { tag: 'B2B + Cesta', spec: 'Os dois carrinhos na cena · cada um com posição, ângulo e giro próprios', hand: null },
  barco: { tag: 'Barco de papel', spec: 'Barco de papel quadriculado · 3,60 m de comprimento · personagem opcional dentro, quase da altura da vela do meio', hand: null },
  pers:  { tag: 'Personagens', spec: 'Só personagens na cena · adultos e crianças em poses · mesmo controle dos carrinhos', hand: null },
  base:  { tag: 'Base 3D', spec: 'Base 3D para produtos · pódio em 2 níveis · Ø 1,20 m · altura 0,19 m · mesmo controle dos carrinhos', hand: null },
  cesta: { tag: 'Atacadista B2C', spec: 'Carrinho Atacadista - B2C · cesta entre-eixos longo 1,19 × 0,60 m · entre-eixos 0,86 m · alça 0,99 m · rodas Ø 125 mm', hand: { x: -0.085, y: 0.99, z: 0.24 } },
};

// rods (wires and tubes) as instanced cylinders
const UNIT_CYL = { 6: new THREE.CylinderGeometry(1, 1, 1, 6, 1), 12: new THREE.CylinderGeometry(1, 1, 1, 12, 1) };
const UNIT_SPH = new THREE.SphereGeometry(1, 12, 8);
function rodMesh(list, mat, radial) {
  const m = new THREE.InstancedMesh(UNIT_CYL[radial], mat, list.length);
  const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), mx = new THREE.Matrix4();
  list.forEach(([a, b, r], i) => {
    const d = b.clone().sub(a), len = d.length();
    q.setFromUnitVectors(Y_UP, d.normalize());
    p.copy(a).add(b).multiplyScalar(0.5); s.set(r, len, r);
    m.setMatrixAt(i, mx.compose(p, q, s));
  });
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function ballMesh(list, mat) {
  const m = new THREE.InstancedMesh(UNIT_SPH, mat, list.length);
  const mx = new THREE.Matrix4();
  list.forEach(([p, r], i) => m.setMatrixAt(i, mx.makeScale(r, r, r).setPosition(p)));
  m.castShadow = true;
  return m;
}
function findMat(root, name) {
  let found = null;
  root.traverse(o => { if (!found && o.isMesh && o.material && o.material.name === name) found = o.material; });
  return found;
}

// classic supermarket cart with a long wheelbase, rebuilt from the side, front and 3/4 photos (metres; x = length, handle at the back)
// side photo: rim slopes down from 0.91 m (rear) to 0.80 m (front); basket floor 0.42 m; wheelbase 0.90 m; handle 0.99 m
// front photo: basket ~0.60 m wide, much wider than the casters; lower frame and front casters set inward
const CESTA = { x0: 0.16, x1: 1.02, y0: 0.425, yTop: 0.84, hw: () => 0.265 };
function buildCesta(src) {
  const wireMat = findMat(src, 'Arame_galvanizado') || new THREE.MeshStandardMaterial({ color: 0xb9bfc4, metalness: 1, roughness: 0.33 });
  const tubeMat = findMat(src, 'Aco_galvanizado') || wireMat;
  const greenMat = findMat(src, 'Ponteira_verde_P347C') || new THREE.MeshStandardMaterial({ color: 0x009A44, roughness: 0.38 });
  const tireMat = findMat(src, 'Pneu_borracha') || new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.75 });
  const hubMat = findMat(src, 'Cubo_roda') || tireMat;
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xF4F4F2, roughness: 0.35 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0xEEF1F3, roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide, transparent: true, opacity: 0.6, depthWrite: false });
  const g = new THREE.Group(); g.name = 'Carrinho cesta';
  const wires = [], tubes = [], green = [], joints = [], gJoints = [];
  const W = (a, b, r = 0.0024) => wires.push([a, b, r]);
  const T = (a, b, r = 0.0115) => { tubes.push([a, b, r]); joints.push([a, r], [b, r]); };
  const G = (a, b, r = 0.0095) => { green.push([a, b, r]); gJoints.push([a, r], [b, r]); };
  const lv = (a, b, t) => a.clone().lerp(b, t);
  const poly = (pts, t) => { for (let i = 0; i < pts.length - 1; i++) T(pts[i], pts[i + 1], t); };

  // basket: rear wall leans back (it is the line of the handle posts), front wall almost vertical, top rim sloping down to the front
  const TR = -0.05, TF = 1.08, YTR = 0.91, YTF = 0.80, HT0 = 0.30, HT1 = 0.29;
  const BR = 0.13, BF = 1.05, YBR = 0.43, YBF = 0.41, HB0 = 0.28, HB1 = 0.272;
  const top = (t, s) => V3(lerp(TR, TF, t), lerp(YTR, YTF, t), s * lerp(HT0, HT1, t));
  const bot = (t, s) => V3(lerp(BR, BF, t), lerp(YBR, YBF, t), s * lerp(HB0, HB1, t));
  const nS = 34;
  for (let i = 0; i <= nS; i++) { const t = i / nS; for (const s of [-1, 1]) W(bot(t, s), top(t, s)); }
  // horizontal side/front bands (thicker, wrap the front like in the 3/4 photo) and a finer one at the rear
  for (const f of [0.18, 0.47, 0.76]) {
    for (const s of [-1, 1]) W(lv(bot(0, s), top(0, s), f), lv(bot(1, s), top(1, s), f), f === 0.18 ? 0.0028 : 0.0042);
    W(lv(bot(1, -1), top(1, -1), f), lv(bot(1, 1), top(1, 1), f), 0.0042);
    W(lv(bot(0, -1), top(0, -1), f), lv(bot(0, 1), top(0, 1), f), 0.003);
  }
  for (const [t, n] of [[0, 22], [1, 24]]) for (let i = 0; i <= n; i++) { const u = i / n; W(lv(bot(t, -1), bot(t, 1), u), lv(top(t, -1), top(t, 1), u)); }
  // floor mesh
  for (let k = 0; k <= 18; k++) { const z = lerp(-1, 1, k / 18); W(V3(BR, YBR, z * HB0), V3(BF, YBF, z * HB1)); }
  for (let i = 0; i <= nS; i++) W(bot(i / nS, -1), bot(i / nS, 1));
  T(bot(0, -1), bot(1, -1), 0.005); T(bot(0, 1), bot(1, 1), 0.005); T(bot(0, -1), bot(0, 1), 0.005); T(bot(1, -1), bot(1, 1), 0.005);
  // light plastic panel on the front end (3/4 photo)
  {
    const pa = lv(bot(1, -1), top(1, -1), 0.04), pb = lv(bot(1, 1), top(1, 1), 0.04), pc = lv(bot(1, 1), top(1, 1), 0.96), pd = lv(bot(1, -1), top(1, -1), 0.96);
    const geo3 = new THREE.BufferGeometry().setFromPoints([pa, pb, pc, pa, pc, pd].map(v => v.clone().add(V3(-0.008, 0, 0))));
    geo3.computeVertexNormals();
    const panel = new THREE.Mesh(geo3, panelMat); panel.castShadow = true; g.add(panel);
  }
  // green rim all round (the rear one is the lower green bar under the handle)
  const rim = [top(0, -1), top(1, -1), top(1, 1), top(0, 1)];
  for (let i = 0; i < 4; i++) G(rim[i], rim[(i + 1) % 4]);

  // handle posts: straight tubes from the handle down along the rear wall edge to the basket floor
  const HX = -0.085, HY = 0.99, HZ = 0.305;
  for (const s of [-1, 1]) {
    const h = V3(HX, HY, s * HZ), b0 = bot(0, s).add(V3(0, -0.01, s * 0.01));
    T(h, b0, 0.0105);
    T(h.clone().add(V3(0.015, -0.035, 0)), top(0, s), 0.007);
  }

  // chassis: rear vertical legs, rails under the basket, X struts seen from the side, two low side rails, sloped front frame
  const cz = x => lerp(0.25, 0.225, x);
  const xL = 0.07, yRail = 0.40, yCas = 0.165;
  for (const s of [-1, 1]) {
    const z = x => s * cz(x);
    poly([V3(0.42, yRail, z(0.42)), V3(xL + 0.04, yRail, z(xL)), V3(xL, yRail - 0.04, z(xL)), V3(xL, yCas, z(xL))]);       // under-basket rail + rear leg
    poly([V3(xL, yCas, z(xL)), V3(0.16, yCas - 0.01, z(0.16)), V3(0.48, yRail, z(0.48))]);                                 // rear low tube rising forward
    poly([V3(0.44, yRail, z(0.44)), V3(0.93, 0.165, z(0.93)), V3(1.0, 0.13, z(1.0))]);                                    // long diagonal down to the front
    T(V3(0.84, 0.25, z(0.84)), V3(1.0, 0.13, z(1.0)), 0.0105);                                                           // sloped front frame
    T(V3(0.16, 0.24, z(0.16)), V3(0.84, 0.25, z(0.84)), 0.0085);                                                         // upper low rail
    T(V3(xL, 0.155, z(xL)), V3(0.93, 0.155, z(0.93)), 0.0085);                                                           // lower low rail
    T(V3(0.16, 0.155, z(0.16)), V3(0.16, 0.24, z(0.16)), 0.0075);
    T(V3(0.9, YBF - 0.012, s * 0.26), V3(0.8, yRail, z(0.8)), 0.008);                                                    // front support of the basket
    T(V3(0.8, yRail, z(0.8)), V3(0.42, yRail, z(0.42)), 0.009);
  }
  for (const [x, y] of [[xL, yCas], [xL, yRail - 0.04], [1.0, 0.13], [0.84, 0.25], [0.6, yRail]]) T(V3(x, y, -cz(x)), V3(x, y, cz(x)), 0.0105);
  for (let k = 1; k <= 6; k++) { const z = lerp(-0.2, 0.2, k / 7); W(V3(0.16, 0.24, z), V3(0.84, 0.25, z), 0.003); }       // bottom tray wires
  for (const x of [0.36, 0.6]) W(V3(x, 0.243, -cz(x)), V3(x, 0.243, cz(x)), 0.004);

  g.add(rodMesh(wires, wireMat, 6), rodMesh(tubes, tubeMat, 12), rodMesh(green, greenMat, 12), ballMesh(joints, tubeMat), ballMesh(gJoints, greenMat));

  // handle: white bar with chunky green end pieces
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2 * HZ - 0.03, 20), whiteMat);
  bar.rotation.x = Math.PI / 2; bar.position.set(HX, HY, 0);
  g.add(bar);
  for (const s of [-1, 1]) {
    const cap = new RoundedBoxGeometry(0.05, 0.06, 0.05, 2, 0.012);
    const m = new THREE.Mesh(cap, greenMat);
    m.position.set(HX + 0.005, HY - 0.008, s * HZ); m.rotation.z = -0.35;
    m.castShadow = true; g.add(m);
  }

  // casters Ø 125 mm: rear wide apart under the legs, front ones set inward under the frame
  for (const [x, z] of [[xL, 0.235], [xL, -0.235], [0.93, 0.185], [0.93, -0.185]]) {
    const c = new THREE.Group(); c.position.set(x, 0, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.0625, 0.0625, 0.03, 28), tireMat);
    tire.rotation.x = Math.PI / 2; tire.position.set(-0.03, 0.0625, 0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.034, 20), hubMat);
    hub.rotation.x = Math.PI / 2; hub.position.copy(tire.position);
    c.add(tire, hub);
    for (const s of [-1, 1]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.004), tubeMat);
      plate.position.set(-0.018, 0.105, s * 0.021); plate.rotation.z = -0.25;
      c.add(plate);
    }
    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.008, 0.06), tubeMat);
    topPlate.position.set(0, 0.162, 0);
    c.add(topPlate);
    if (Math.abs(z) < 0.2) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 10), tubeMat); post.position.set(0, 0.175, 0); c.add(post); }
    c.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.add(c);
  }
  return g;
}

// generic products (no brands): boxes, packs, bottles, bags, produce
const PAL = [0xD62828, 0xF77F00, 0xFCBF49, 0x1D3557, 0x3A86FF, 0x2A9D8F, 0x6A4C93, 0xE63946, 0x2B9348, 0x8338EC, 0xFB5607, 0x0077B6];
const pick = a => a[Math.floor(Math.random() * a.length)];
const MATS = new Map();
function pm(hex, r = 0.55, extra = {}) {
  const key = hex + '|' + r + '|' + JSON.stringify(extra);
  if (!MATS.has(key)) MATS.set(key, new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: r, metalness: 0, ...extra }));
  return MATS.get(key);
}
function productMat() { return new THREE.MeshStandardMaterial({ color: new THREE.Color(pick(PAL)), roughness: 0.6 }); }
const GEO = new Map();
const geo = (key, make) => { if (!GEO.has(key)) GEO.set(key, make()); return GEO.get(key); };
function mesh(g, m, x, y, z) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
const ITEMS = {
  caixa() {             // cereal-style box with a white label band
    const g = new THREE.Group(), w = rnd(0.05, 0.08), h = rnd(0.18, 0.28), d = rnd(0.13, 0.19), c = pick(PAL);
    g.add(mesh(new THREE.BoxGeometry(d, h, w), pm(c, 0.5), 0, h / 2, 0));
    g.add(mesh(new THREE.BoxGeometry(d + 0.002, h * 0.28, w + 0.002), pm(0xF5F5F0, 0.5), 0, h * 0.56, 0));
    return g;
  },
  latas() {             // 2 x 3 pack of cans
    const g = new THREE.Group(), c = pick(PAL), r = 0.033, h = 0.122;
    const body = geo('lata', () => new THREE.CylinderGeometry(r, r, h, 18)), lid = geo('tampaLata', () => new THREE.CylinderGeometry(r * 0.92, r * 0.92, 0.004, 18));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const x = (i - 1) * 2 * r, z = (j - 0.5) * 2 * r;
      g.add(mesh(body, pm(c, 0.3, { metalness: 0.4 }), x, h / 2, z), mesh(lid, pm(0xD0D4D8, 0.25, { metalness: 1 }), x, h + 0.002, z));
    }
    return g;
  },
  garrafa() {           // PET bottle with label and cap
    const g = new THREE.Group(), c = pick(PAL);
    const prof = [[0, 0], [0.045, 0], [0.047, 0.012], [0.047, 0.2], [0.04, 0.24], [0.016, 0.285], [0.014, 0.3], [0, 0.3]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = geo('pet', () => new THREE.LatheGeometry(prof, 20));
    g.add(mesh(body, pm(pick([0xBFE3D0, 0xD9E8F5, 0x6B2E1F]), 0.15, { transparent: true, opacity: 0.75 }), 0, 0, 0));
    g.add(mesh(geo('rotulo', () => new THREE.CylinderGeometry(0.048, 0.048, 0.08, 20, 1, true)), pm(c, 0.5), 0, 0.12, 0));
    g.add(mesh(geo('tampa', () => new THREE.CylinderGeometry(0.016, 0.016, 0.02, 12)), pm(c, 0.4), 0, 0.31, 0));
    return g;
  },
  limpeza() {           // detergent / cleaner bottle
    const g = new THREE.Group(), c = pick(PAL), h = rnd(0.2, 0.26);
    g.add(mesh(new RoundedBoxGeometry(0.085, h, 0.06, 2, 0.012), pm(pick([0xFFFFFF, c, 0x3A86FF]), 0.35), 0, h / 2, 0));
    g.add(mesh(geo('tampaL', () => new THREE.CylinderGeometry(0.02, 0.022, 0.04, 14)), pm(c, 0.4), 0.015, h + 0.02, 0));
    return g;
  },
  pacote() {            // glossy snack / coffee bag
    const g = new THREE.Group(), w = rnd(0.13, 0.18), h = rnd(0.18, 0.24);
    const o = mesh(new RoundedBoxGeometry(w, h, 0.06, 3, 0.022), pm(pick(PAL), 0.3), 0, h / 2, 0);
    o.rotation.x = rnd(-0.25, 0.25);
    g.add(o);
    return g;
  },
  alface() {
    const g = new THREE.Group(), gg = geo('alface', () => {
      const s = new THREE.IcosahedronGeometry(0.085, 3), p = s.attributes.position;
      for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + 0.12 * Math.sin(v.x * 90) * Math.cos(v.y * 80) * Math.sin(v.z * 70)); p.setXYZ(i, v.x, v.y * 0.85, v.z); }
      s.computeVertexNormals(); return s;
    });
    g.add(mesh(gg, pm(0x5DAA3A, 0.8), 0, 0.075, 0));
    return g;
  },
  bananas() {
    const g = new THREE.Group();
    const curve = new THREE.QuadraticBezierCurve3(V3(-0.09, 0.0, 0), V3(0, 0.05, 0), V3(0.09, 0.0, 0));
    const tube = geo('banana', () => new THREE.TubeGeometry(curve, 16, 0.017, 8, false));
    for (let i = 0; i < 4; i++) { const b = mesh(tube, pm(0xF2C94C, 0.6), 0, 0.02 + i * 0.006, (i - 1.5) * 0.03); b.rotation.x = (i - 1.5) * 0.15; g.add(b); }
    return g;
  },
  pote() {
    const g = new THREE.Group();
    g.add(mesh(geo('pote', () => new THREE.CylinderGeometry(0.04, 0.04, 0.1, 18)), pm(pick([0x5A3825, 0xC0392B, 0xE9C46A]), 0.2), 0, 0.05, 0));
    g.add(mesh(geo('tampaP', () => new THREE.CylinderGeometry(0.041, 0.041, 0.02, 18)), pm(pick(PAL), 0.4), 0, 0.11, 0));
    return g;
  },
  leite() {             // carton
    const g = new THREE.Group();
    g.add(mesh(geo('leite', () => new THREE.BoxGeometry(0.07, 0.2, 0.07)), pm(0xF7F7F5, 0.5), 0, 0.1, 0));
    g.add(mesh(geo('faixaLeite', () => new THREE.BoxGeometry(0.072, 0.06, 0.072)), pm(pick([0x0077B6, 0xD62828, 0x2B9348]), 0.5), 0, 0.15, 0));
    return g;
  },
  fardo() {             // big soft pack (paper towel / rice bags)
    const g = new THREE.Group(), w = rnd(0.2, 0.26), h = rnd(0.16, 0.22);
    g.add(mesh(new RoundedBoxGeometry(w, h, 0.12, 3, 0.03), pm(0xF2F2EE, 0.6), 0, h / 2, 0));
    g.add(mesh(new THREE.BoxGeometry(w + 0.002, h * 0.35, 0.124), pm(pick([0x0077B6, 0x1D3557, 0x2A9D8F]), 0.5), 0, h * 0.5, 0));
    return g;
  },
};
const BASE_ITEMS = ['caixa', 'caixa', 'latas', 'garrafa', 'limpeza', 'pote', 'leite', 'fardo', 'pacote'];
const TOP_ITEMS = ['pacote', 'alface', 'bananas', 'caixa', 'pacote', 'garrafa'];
// fill a basket volume cell by cell, stacking a few items per cell up to (or a little above) the rim
function fillBasket(region) {
  const grp = new THREE.Group(); grp.name = 'Produtos';
  const box = new THREE.Box3(), size = new THREE.Vector3();
  const cx = 0.135, cz = 0.13;
  const nx = Math.max(1, Math.floor((region.x1 - region.x0) / cx));
  const stepX = (region.x1 - region.x0) / nx;
  for (let i = 0; i < nx; i++) {
    const xa = region.x0 + i * stepX, xb = xa + stepX, hw = Math.min(region.hw(xa), region.hw(xb));
    const nz = Math.max(1, Math.floor((2 * hw) / cz)), stepZ = (2 * hw) / nz;
    for (let j = 0; j < nz; j++) {
      const x = (xa + xb) / 2, z = -hw + (j + 0.5) * stepZ;
      let y = region.y0;
      const lim = region.yTop + rnd(-0.06, 0.1);
      for (let n = 0; n < 4 && y < lim; n++) {
        const kind = y > region.yTop - 0.12 ? pick(TOP_ITEMS) : pick(BASE_ITEMS);
        const it = ITEMS[kind]();
        it.rotation.y = (Math.random() < 0.5 ? 0 : Math.PI / 2) + rnd(-0.15, 0.15);
        box.setFromObject(it); box.getSize(size);
        const sc = Math.min(1, (stepX - 0.008) / size.x, (stepZ - 0.008) / size.z);
        it.scale.setScalar(sc);
        it.position.set(x + rnd(-0.005, 0.005), y, z + rnd(-0.005, 0.005));
        grp.add(it);
        y += size.y * sc + 0.002;
      }
    }
  }
  return grp;
}
function refillProducts() {
  for (const k of ['b2bProd', 'cestaProd', 'baseProd']) if (extras[k]) { extras[k].parent?.remove(extras[k]); extras[k] = null; }
  extras.b2bProd = fillBasket({ x0: 0.012, x1: 0.395, y0: 0.418, yTop: 0.83, hw: () => 0.245 });
  extras.cestaProd = fillBasket(CESTA);
  rigs.b2b.pivot.add(extras.b2bProd); rigs.cesta.pivot.add(extras.cestaProd);
  // products on top of the podium: a round area, one or two layers
  const r = BASE_DIM.r2 - 0.05, cx = TARGET.x;
  extras.baseProd = fillBasket({ x0: cx - r * 0.86, x1: cx + r * 0.86, y0: BASE_DIM.h1 + BASE_DIM.h2, yTop: BASE_DIM.h1 + BASE_DIM.h2 + 0.16, hw: x => Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx))) });
  rigs.base.pivot.add(extras.baseProd);
  applyVis();
}
// ---------- 3D base (podium): two glossy discs with rounded edges, centred on the cart's spot ----------
const BASE_DIM = { r1: 0.6, h1: 0.1, r2: 0.47, h2: 0.09, e: 0.022 };
const baseMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0xC8281E), roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 });
function buildBase() {
  const { r1, h1, r2, h2, e } = BASE_DIM, pts = [];
  const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0) * i / 6; pts.push(new THREE.Vector2(cx + e * Math.cos(a), cy + e * Math.sin(a))); } };
  pts.push(new THREE.Vector2(0, 0));
  arc(r1 - e, e, -Math.PI / 2, 0);                  // bottom outer edge
  arc(r1 - e, h1 - e, 0, Math.PI / 2);              // top outer edge of the lower disc
  arc(r2 + e, h1 + e, -Math.PI / 2, -Math.PI);      // inner fillet where the two discs meet
  arc(r2 - e, h1 + h2 - e, 0, Math.PI / 2);         // top edge of the upper disc
  pts.push(new THREE.Vector2(0, h1 + h2));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 128), baseMat);
  m.castShadow = true; m.receiveShadow = true;
  const g = new THREE.Group(); g.name = 'Base 3D'; g.add(m);
  g.position.set(TARGET.x, 0, 0);
  return g;
}

// mannequin pushing the cart (scale reference only)
const bodyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0xBFC4C1), roughness: 0.72 });
const jointMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x8E9592), roughness: 0.6 });
function limb(g, a, b, r, mat = bodyMat) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 4, 14), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(Y_UP, b.clone().sub(a).normalize());
  g.add(m); return m;
}
function ball(g, p, r, mat = jointMat, sc = [1, 1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat); m.position.copy(p); m.scale.set(...sc); g.add(m); return m; }
function ik(root, target, l1, l2, bend) {
  const d = target.clone().sub(root), dist = Math.min(d.length(), (l1 + l2) * 0.999), dir = d.normalize();
  const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const perp = bend.clone().sub(dir.clone().multiplyScalar(bend.dot(dir))).normalize();
  return [root.clone().addScaledVector(dir, x).addScaledVector(perp, h), root.clone().addScaledVector(dir, dist)];
}
function buildPerson(Hm, hand) {
  const g = new THREE.Group(); g.name = 'Personagem';
  const k = Hm, lean = 14 * Math.PI / 180;
  const thigh = 0.245 * k, shin = 0.24 * k, ankleY = 0.045 * k, ua = 0.175 * k, fa = 0.2 * k, torsoLen = 0.285 * k;
  const px = hand.x - 0.2 * k - Math.sin(lean) * torsoLen;
  const feet = [V3(px + 0.1 * k, ankleY, 0.055 * k), V3(px - 0.13 * k, ankleY + 0.035 * k, -0.055 * k)];
  let py = 0.53 * k;
  for (const f of feet) py = Math.min(py, f.y + Math.sqrt(Math.max(0, (0.985 * (thigh + shin)) ** 2 - (f.x - px) ** 2)));
  const pelvis = V3(px, py, 0), up = V3(Math.sin(lean), Math.cos(lean), 0);
  const shoulderC = pelvis.clone().addScaledVector(up, torsoLen);
  const neck = pelvis.clone().addScaledVector(up, torsoLen * 1.08);
  const head = neck.clone().add(V3(Math.sin(lean * 0.4), Math.cos(lean * 0.4), 0).multiplyScalar(0.085 * k));
  // torso and pelvis
  const torso = limb(g, pelvis.clone().addScaledVector(up, 0.06 * k), shoulderC.clone().addScaledVector(up, -0.06 * k), 0.075 * k);
  torso.scale.set(1, 1, 1.4);
  ball(g, pelvis, 0.075 * k, bodyMat, [1, 0.8, 1.35]);
  limb(g, shoulderC, head, 0.027 * k);
  ball(g, head, 0.062 * k, bodyMat, [1, 1.15, 0.95]);
  // arms to the handle
  for (const s of [1, -1]) {
    const S = shoulderC.clone().add(V3(0, -0.015 * k, s * 0.115 * k));
    const Tg = V3(hand.x, hand.y, s * hand.z);
    const [el, end] = ik(S, Tg, ua, fa, V3(-0.35, -1, s * 0.5));
    ball(g, S, 0.036 * k);
    limb(g, S, el, 0.03 * k); ball(g, el, 0.026 * k);
    limb(g, el, end, 0.025 * k); ball(g, end, 0.03 * k, bodyMat, [1.2, 1, 1]);
  }
  // legs mid-stride
  feet.forEach((f, i) => {
    const s = i === 0 ? 1 : -1;
    const hip = pelvis.clone().add(V3(0, -0.02 * k, s * 0.055 * k));
    const [knee, ankle] = ik(hip, f, thigh, shin, V3(1, 0, 0));
    limb(g, hip, knee, 0.045 * k); ball(g, knee, 0.036 * k);
    limb(g, knee, ankle, 0.034 * k); ball(g, ankle, 0.028 * k);
    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.15 * k, 0.045 * k, 0.055 * k, 2, 0.012 * k), jointMat);
    foot.position.copy(ankle).add(V3(0.04 * k, -0.022 * k, 0));
    if (i === 1) { foot.rotation.z = -0.32; foot.position.y += 0.004 * k; }
    g.add(foot);
  });
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function refreshPerson() {
  // one mannequin per cart on screen, each inside its cart's pivot (follows its position, turn and scale)
  for (const p of extras.persons || []) { p.parent?.remove(p); p.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
  extras.persons = []; extras.person = null;
  if (!state.pessoa) return;
  const keys = shownKeys().filter(k => MODELOS[k] && MODELOS[k].hand);
  for (const mk of keys) {
    const p = buildPerson(state.pessoa, MODELOS[mk].hand);
    rigs[mk].pivot.add(p); extras.persons.push(p);
  }
  extras.person = extras.persons[0];
}

function applyVis() {
  const ks = shownKeys(), ces = ks.includes('cesta'), b2b = ks.includes('b2b');
  if (carts.alta) { carts.alta.visible = b2b && state.mola === 'alta'; carts.baixa.visible = b2b && state.mola === 'baixa'; }
  deck.visible = b2b && state.caixas;
  if (extras.b2bProd) extras.b2bProd.visible = b2b && state.caixas;
  if (extras.cesta) extras.cesta.visible = ces;
  if (extras.cestaProd) extras.cestaProd.visible = ces && state.caixas;
  const bs = ks.includes('base');
  if (extras.base) extras.base.visible = bs;
  if (extras.baseProd) extras.baseProd.visible = bs && state.caixas;
  if (extras.barco) extras.barco.visible = ks.includes('barco');
  if (extras.loja) extras.loja.visible = ks.includes('loja');
}
function setModelo(m) {
  state.modelo = m;
  document.querySelectorAll('button[data-modelo]').forEach(b => press(b, b.dataset.modelo === m));
  updModeloUI();
  document.getElementById('g-mola').hidden = m === 'cesta' || m === 'base' || m === 'pers' || m === 'barco';
  document.querySelector('.bar[aria-label="Personagem"]').hidden = m === 'base' || m === 'pers' || m === 'barco';
  applyVis();
  selectCart(shownKeys().includes(ctlKey) ? ctlKey : shownKeys()[0]);
  resetAll(); refreshPerson();
}
document.querySelectorAll('button[data-modelo]').forEach(b => b.addEventListener('click', () => setModelo(b.dataset.modelo)));
// title, spec line and which controller bars show, from the objects on screen
function updModeloUI() {
  const m = state.modelo, ks = shownKeys(), plus = ks.includes('base') && m !== 'base', np = state.pers.length, boat = ks.includes('barco') && m !== 'barco';
  const ns = state.pers.filter(p => p.tipo === 'sacola' && p.pose !== 'carteira').length, no = state.pers.filter(p => p.tipo === 'sacola' && p.pose === 'carteira').length, nc = np - ns - no;
  const pTag = (nc && m !== 'pers' ? ' + ' + nc + (nc > 1 ? ' personagens' : ' personagem') : '') + (ns ? ' + ' + ns + (ns > 1 ? ' sacolas' : ' sacola') : '') + (no ? ' + ' + no + (no > 1 ? ' carteiras' : ' carteira') : '');
  document.getElementById('h1-tag').textContent = MODELOS[m].tag + (plus ? ' + Base 3D' : '') + (boat ? ' + Barco' : '') + pTag + (state.comLoja ? ' + Loja ' + loja.tam : '');
  document.querySelector('.spec').textContent = MODELOS[m].spec + (plus ? ' · com a base 3D para produtos' : '') + (boat ? ' · com o barco de papel' : '') + (state.comLoja ? ' · na frente da loja Atacadão ' + LOJAS[loja.tam].toLowerCase() : '') + (np ? ' · ' + state.pers.map(p => persLabel(p.k)).join(', ') : '');
  for (const k of ['b2b', 'cesta', 'base', 'barco', 'loja']) document.getElementById('g-cart-' + k).hidden = !ks.includes(k);
  const mlj = document.getElementById('m-loja'); if (mlj) press(mlj, !!state.comLoja);
  const mbc = document.getElementById('m-barco'); press(mbc, !!state.comBarco); mbc.disabled = m === 'barco';
  const mb = document.getElementById('m-base');
  press(mb, !!state.comBase); mb.disabled = m === 'base';
}
// "+ Base 3D": the base joins the cart(s) on screen without moving them
function setComBase(on) {
  state.comBase = on;
  applyVis(); updModeloUI();
  if (on && state.modelo !== 'base') { selectCart('base'); resetCart(); if (presetOn()) faceCart(cartView); }
  else if (!shownKeys().includes(ctlKey)) selectCart(shownKeys()[0]);
  selectCart(ctlKey); sunFollow();
}
document.getElementById('m-base').addEventListener('click', () => setComBase(!state.comBase));
document.querySelectorAll('button[data-pessoa]').forEach(b => b.addEventListener('click', () => {
  state.pessoa = +b.dataset.pessoa;
  document.querySelectorAll('button[data-pessoa]').forEach(x => press(x, x === b));
  refreshPerson();
  const v = document.querySelector('button[data-view][aria-pressed="true"]');
  if (v && !grid.locked) v.click();                     // reframe so the person fits
  else if (grid.locked) applyLock(true);
}));
function initExtras() {
  extras.cesta = buildCesta(carts.alta);
  rigs.b2b.pivot.add(carts.alta, carts.baixa, deck);                 // everything that moves with each cart
  rigs.cesta.pivot.add(extras.cesta);
  extras.base = buildBase(); rigs.base.pivot.add(extras.base);
  refillProducts();
  setModelo(state.modelo);
}

