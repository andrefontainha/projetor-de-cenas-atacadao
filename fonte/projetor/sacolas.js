// ---------- sacolas Atacadão: reusable laminated bag with orange webbing handles, an object like the characters ----------
// Lives in the characters' list (state.pers, keys p1, p2…) with tipo 'sacola', so it gets the same bar, telinha, X,
// dragging, scroll, gizmo, undo / redo and PNG. Its "pose" is the position of the handles.
// Local frame: X = front face (logo side), Y = up, Z = width. Size from the photos: 48 × 42 × 18 cm.
const SAC = { W: 0.476, H: 0.42, D: 0.18, ax: 0.092, alca: 0.19, fita: 0.032 };
const SALCAS = {                                   // [front handle, back handle] angles: 0 = straight up, + = falls outward
  juntas:    { nome: 'Alças levantadas juntas', a: [-24, -24] },
  em_pe:     { nome: 'Alças em pé', a: [0, 0] },
  abertas:   { nome: 'Alças abertas para fora', a: [55, 55] },
  abaixadas: { nome: 'Alças abaixadas (caídas)', a: [168, 168] },
  uma:       { nome: 'Uma levantada, outra caída', a: [0, 168] },
  dentro:    { nome: 'Alças caídas para dentro', a: [-62, -98] },
};
const isSac = k => persRec(k)?.tipo === 'sacola';
function sacAngles(pose) {
  if (isBanh(pose)) return SALCAS.abaixadas.a;
  if (SALCAS[pose]) return SALCAS[pose].a;
  const m = /^custom:(-?\d+):(-?\d+)$/.exec(pose || '');
  return m ? [+m[1], +m[2]] : SALCAS.juntas.a;
}
function sacPoseName(pose) { if (pose === 'carteira') return 'Carteira escolar'; if (isBanh(pose)) return (isCaiq(pose) ? 'Barco · ' : 'Piscina com gelo e bebidas · ') + banhDupla(pose).map(t => PTIPOS[t].nome).join(' e '); if (SALCAS[pose]) return SALCAS[pose].nome; const [f, t] = sacAngles(pose); return `Alças ${f}° / ${t}°`; }

// textures from André's photos (sacola_tex.js); data: URIs work inside sandboxed viewers
const sacTexLoader = new THREE.TextureLoader();
const sacTex = {};
for (const [k, src] of Object.entries(SAC_TEX)) {
  const t = sacTexLoader.load(src, () => { thKey = ''; });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  sacTex[k] = t;
}
const sacMats = {
  frente: new THREE.MeshStandardMaterial({ map: sacTex.frente, roughness: 0.42, metalness: 0 }),
  lado:   new THREE.MeshStandardMaterial({ map: sacTex.lado, roughness: 0.42, metalness: 0 }),
  dentro: new THREE.MeshStandardMaterial({ color: 0xF1F0EC, roughness: 0.55, metalness: 0, side: THREE.DoubleSide }),
  fundo:  new THREE.MeshStandardMaterial({ color: 0xEDEDEA, roughness: 0.5, metalness: 0 }),
  alca:   new THREE.MeshStandardMaterial({ color: 0xFF5A14, roughness: 0.7, metalness: 0, side: THREE.DoubleSide }),
};

// one wall: a plane w × h; the side gussets fold inward at the middle toward the top, like the photos
function sacWall(w, h, mat, gusset) {
  const g = new THREE.PlaneGeometry(w, h, gusset ? 2 : 1, gusset ? 10 : 1);
  if (gusset) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), t = Math.max(0, (y + h / 2) / h);   // rounding can give -1e-17: a negative ** 2.2 is NaN
      if (Math.abs(x) < 1e-6) p.setZ(i, -0.05 * t ** 2.2);            // centre crease pulled in
    }
    g.computeVertexNormals();
  }
  return new THREE.Mesh(g, mat);
}
// flat webbing strap along a centre line; its flat face looks along `n`
function sacStrap(pts, n, w = SAC.fita) {
  const pos = [], idx = [];
  for (let i = 0; i < pts.length; i++) {
    const t = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize();
    const b = new THREE.Vector3().crossVectors(n, t).normalize().multiplyScalar(w / 2);
    const a = pts[i].clone().add(b), c = pts[i].clone().sub(b);
    pos.push(a.x, a.y, a.z, c.x, c.y, c.z);
    if (i) { const j = i * 2; idx.push(j - 2, j - 1, j, j - 1, j + 1, j); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, sacMats.alca);
}
function buildSacola(pose) {
  if (isCart(pose)) return buildCarteira();
  if (isCaiq(pose)) return buildCaiaque(pose);
  if (isBanh(pose)) return buildBanheira(pose);
  const g = new THREE.Group(), { W, H, D, ax, alca } = SAC;
  g.name = 'Sacola Atacadão · ' + sacPoseName(pose);
  const add = (m, x, y, z, ry) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  // outside: front with the logo, back with the same print, two gussets
  add(sacWall(W, H, sacMats.frente), D / 2, H / 2, 0, Math.PI / 2);
  add(sacWall(W, H, sacMats.frente), -D / 2, H / 2, 0, -Math.PI / 2);
  add(sacWall(D, H, sacMats.lado, true), 0, H / 2, W / 2, 0);
  add(sacWall(D, H, sacMats.lado, true), 0, H / 2, -W / 2, Math.PI);
  // inside: white laminate, and the bottom
  const inner = 0.003;
  add(sacWall(W - 0.006, H - 0.004, sacMats.dentro), D / 2 - inner, H / 2, 0, -Math.PI / 2);
  add(sacWall(W - 0.006, H - 0.004, sacMats.dentro), -D / 2 + inner, H / 2, 0, Math.PI / 2);
  add(sacWall(D - 0.006, H - 0.004, sacMats.dentro, true), 0, H / 2, W / 2 - inner, 0);         // same crease as the outside
  add(sacWall(D - 0.006, H - 0.004, sacMats.dentro, true), 0, H / 2, -W / 2 + inner, Math.PI);
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(D, W), sacMats.fundo); fundo.rotation.x = -Math.PI / 2; fundo.position.y = 0.004; g.add(fundo);
  const base = new THREE.Mesh(new THREE.PlaneGeometry(D, W), sacMats.fundo); base.rotation.x = Math.PI / 2; base.position.y = 0.001; g.add(base);
  // handles: each one turns around the line through its two stitched ends (along Z, at the top of its wall)
  const ang = sacAngles(pose);
  for (const [s, a] of [[1, ang[0]], [-1, ang[1]]]) {
    const r = a * D2R, x0 = s * (D / 2 - 0.006);
    const up = new THREE.Vector3(s * Math.sin(r), Math.cos(r), 0);                   // the loop's "up" direction
    const n = new THREE.Vector3(s * Math.cos(r), -Math.sin(r), 0);                    // flat face of the strap
    const lift = a > 100 ? 0.012 : 0;                                                  // fallen outside: clear the wall
    const pts = [];
    const N = 28;
    for (const z of [-ax, ax]) {                                                       // stitched tab inside the wall
      const st = [new THREE.Vector3(x0, H - 0.055, z), new THREE.Vector3(x0, H, z)];
      g.add(sacStrap(st, new THREE.Vector3(s, 0, 0)));
    }
    for (let i = 0; i <= N; i++) {
      const t = i / N, q = Math.PI * t;
      const z = -ax * Math.cos(q) * (1 - 0.32 * Math.sin(q));
      const v = alca * Math.sin(q) ** 0.75;
      pts.push(new THREE.Vector3(x0, H, z).addScaledVector(up, v).addScaledVector(n, lift * Math.sin(q)));
    }
    g.add(sacStrap(pts, n));
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.geometry.userData.sac = true; } });
  g.userData.handX = 0;
  return g;
}
// controller bar of a bag: handles menu plus two fine sliders, the rest like a character
function sacBarExtra(p, bar) {
  if (isCart(p.pose)) return cartBarExtra(p, bar);
  if (isBanh(p.pose)) return banhBarExtra(p, bar);
  const lb = bar.querySelector('.label'); lb.textContent = 'Sacola Atacadão ' + p.k.slice(1);
  bar.setAttribute('aria-label', 'Sacola Atacadão ' + p.k.slice(1));
  bar.classList.add('sacctl');
  bar.querySelector('.p-tipo').hidden = true;
  const sel = bar.querySelector('.p-pose');
  sel.setAttribute('aria-label', 'Alças da sacola');
  sel.innerHTML = Object.entries(SALCAS).map(([v, o]) => `<option value="${v}">${o.nome}</option>`).join('') + '<option value="custom" disabled>Personalizado</option>';
  sel.value = SALCAS[p.pose] ? p.pose : 'custom';
  bar.querySelector('.p-snap').hidden = true;
  bar.querySelector('.p-del').title = 'Tirar esta sacola da cena';
  const mk = (n, label, i) => {
    const l = document.createElement('label'); l.className = 'rng'; l.dataset.alca = i;
    l.innerHTML = `${label} <input type="range" min="-100" max="175" step="1"><output></output>`;
    const inp = l.querySelector('input'), out = l.querySelector('output');
    const sync = () => { inp.value = sacAngles(p.pose)[i]; out.textContent = inp.value + '°'; };
    inp.addEventListener('input', () => {
      const a = sacAngles(p.pose).slice(); a[i] = +inp.value; out.textContent = inp.value + '°';
      const named = Object.entries(SALCAS).find(([, o]) => o.a[0] === a[0] && o.a[1] === a[1]);
      p.pose = named ? named[0] : `custom:${a[0]}:${a[1]}`;
      sel.value = named ? named[0] : 'custom';
      persBuild(p); updModeloUI();
    });
    l.sync = sync; sync();
    return l;
  };
  const lf = mk('f', 'Alça da frente', 0), lt = mk('t', 'Alça de trás', 1);
  bar.querySelector('.p-pose').after(lf, lt);
  sel.addEventListener('change', () => { lf.sync(); lt.sync(); });
  p.sacSync = () => { sel.value = SALCAS[p.pose] ? p.pose : 'custom'; lf.sync(); lt.sync(); };
  const esc = bar.querySelector('label[data-n="escala"]'); if (esc) esc.title = 'Duplo clique volta a 100% (48 × 42 × 18 cm)';
}
document.querySelectorAll('button[data-adds]').forEach(b => b.addEventListener('click', () => persAdd('sacola', b.dataset.adds)));

// ---------- sacola-banheira: a giant Atacadão bag full of ice and drinks, two people inside like a hot tub ----------
// pose 'banheira:<tipo>:<tipo>' (left / right person as seen from the front). The bag is the same model at 3.2×
// (1,52 × 1,34 × 0,58 m) with the handles fallen outside; the people sit on a hidden bench, shoulders just above
// the rim, one arm over the side of the bag and the other raising a drink toward the other person.
const isBanh = pose => /^(banheira|caiaque)/.test(pose || '');   // a giant bag with two people in it
const isCaiq = pose => /^caiaque/.test(pose || '');
const BANH_DUPLAS = { 'homem:mulher': 'Homem e mulher', 'homem:homem': 'Dois homens', 'mulher:mulher': 'Duas mulheres', 'homem:c8': 'Homem e criança (8 anos)', 'mulher:c8': 'Mulher e criança (8 anos)' };
function banhDupla(pose) { const m = /^(?:banheira|caiaque):(\w+):(\w+)$/.exec(pose || ''); return m && PTIPOS[m[1]] && PTIPOS[m[2]] ? [m[1], m[2]] : ['homem', 'mulher']; }
const BANH = { F: 3.2 };
const banhMats = {
  gelo:   new THREE.MeshPhysicalMaterial({ color: 0xE4F6FF, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.82 }),
  agua:   new THREE.MeshPhysicalMaterial({ color: 0xBFE6F7, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.9 }),
  cerv:   new THREE.MeshPhysicalMaterial({ color: 0x5A2A08, roughness: 0.1, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 }),
  tampa:  new THREE.MeshStandardMaterial({ color: 0xD9B44A, roughness: 0.3, metalness: 0.9 }),
  rotC:   new THREE.MeshStandardMaterial({ color: 0xF4EEDB, roughness: 0.5 }),
  aluT:   new THREE.MeshStandardMaterial({ color: 0xC9CDD1, roughness: 0.28, metalness: 0.95 }),
  pet:    new THREE.MeshPhysicalMaterial({ color: 0xD8F0FF, roughness: 0.05, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.55 }),
  petT:   new THREE.MeshStandardMaterial({ color: 0x1E6FD9, roughness: 0.4 }),
  petR:   new THREE.MeshStandardMaterial({ color: 0x2C8BE8, roughness: 0.45 }),
};
const banhLata = [0xD0102A, 0xFF7A00, 0x1F8A3B, 0xE8E8E8].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.75 }));
for (const m of Object.values(banhMats)) m.userData.shared = true;
// drinks, standing on their own base (y = 0), about real size
function banhBebida(kind, i = 0) {
  const g = new THREE.Group(), add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; };
  if (kind === 'cerveja') {           // long neck, amber glass, cream label, gold cap
    add(new THREE.CylinderGeometry(0.031, 0.031, 0.15, 20), banhMats.cerv, 0.075);
    add(new THREE.CylinderGeometry(0.0315, 0.0315, 0.06, 20), banhMats.rotC, 0.07);
    add(new THREE.CylinderGeometry(0.013, 0.031, 0.06, 20), banhMats.cerv, 0.18);
    add(new THREE.CylinderGeometry(0.0125, 0.013, 0.06, 16), banhMats.cerv, 0.24);
    add(new THREE.CylinderGeometry(0.0145, 0.0145, 0.012, 16), banhMats.tampa, 0.276);
  } else if (kind === 'lata') {       // soda can
    add(new THREE.CylinderGeometry(0.033, 0.033, 0.11, 24), banhLata[i % banhLata.length], 0.061);
    add(new THREE.CylinderGeometry(0.028, 0.033, 0.008, 24), banhMats.aluT, 0.12);
    add(new THREE.CylinderGeometry(0.028, 0.028, 0.006, 24), banhMats.aluT, 0.003);
  } else {                            // water: clear PET, blue cap and label
    add(new THREE.CylinderGeometry(0.034, 0.034, 0.17, 20), banhMats.pet, 0.085);
    add(new THREE.CylinderGeometry(0.0345, 0.0345, 0.06, 20), banhMats.petR, 0.09);
    add(new THREE.CylinderGeometry(0.014, 0.034, 0.05, 20), banhMats.pet, 0.195);
    add(new THREE.CylinderGeometry(0.0155, 0.0155, 0.02, 16), banhMats.petT, 0.23);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
// the person in the tub: seated on a bench, knees up under the ice, leaning back a little
POSE_FN.banheira = (M, opt) => {
  const seat = opt.seatY, py = seat + 0.055 * M.H, side = opt.side;
  return {
    pelvisY: py, pelvisX: 0, pitch: -6,
    feet: s => ({ p: pv(0.13 * M.H, Math.max(0.08, seat - 0.4 * M.H), s * M.hipW * 1.3), toe: s * 0.1, air: true }),   // legs down under the ice, inside the bag
    knee: () => pv(1, 0.2, 0),
    hands: s => s === side
      ? { t: () => pv(0.02 * M.H, opt.rimY + 0.025, s * opt.rimZ), bend: pv(-0.3, -0.4, s), shape: 'relax', palm: pv(0, -1, 0) }   // arm over the side of the bag
      : { t: S => (opt.hold = S.clone().add(pv(0.17 * M.H, 0.06 * M.H, s * 0.05 * M.H))), bend: pv(-0.2, -1, s * 0.6), shape: 'grip', palm: pv(0, 0, -s) },   // a drink raised in a toast
    head: { pitch: 2, yaw: -side * 16 },
  };
};
function buildBanheira(pose) {
  const g = new THREE.Group(), F = BANH.F, W = SAC.W * F, H = SAC.H * F, D = SAC.D * F;
  g.name = 'Sacola-banheira Atacadão · ' + sacPoseName(pose);
  const bag = buildSacola('abaixadas'); bag.scale.setScalar(F); g.add(bag);
  // ice: a slightly mounded surface just under the rim, cubes on top, drinks stuck in it
  const iceY = H - 0.03;                            // heaped a little above the rim in the middle
  const surf = new THREE.PlaneGeometry(D - 0.03, W - 0.03, 12, 24);
  { const p = surf.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.07 * Math.cos(x / D * Math.PI) * Math.cos(y / W * Math.PI) + 0.008 * Math.sin(i * 12.9898)); } surf.computeVertexNormals(); }
  const agua = new THREE.Mesh(surf, banhMats.agua); agua.rotation.x = -Math.PI / 2; agua.position.y = iceY; agua.receiveShadow = true; g.add(agua);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cubeGeo = new RoundedBoxGeometry(0.055, 0.045, 0.05, 2, 0.01);
  const N = 260, cubes = new THREE.InstancedMesh(cubeGeo, banhMats.gelo, N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const x = (rnd() - 0.5) * (D - 0.09), z = (rnd() - 0.5) * (W - 0.09);
    const y = iceY + 0.065 * Math.cos(x / D * Math.PI) * Math.cos(z / W * Math.PI) + rnd() * 0.035 - 0.005;
    e.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3); q.setFromEuler(e); const k = 0.75 + rnd() * 0.6; sc.set(k, k, k);
    m4.compose(new THREE.Vector3(x, y, z), q, sc); cubes.setMatrixAt(i, m4);
  }
  cubes.castShadow = true; cubes.receiveShadow = true; g.add(cubes);
  // drinks around the edges and between the two people: [kind, x (back → front), z (left → right), tilt]
  const B = [['cerveja', 0.18, -0.02, 0.25], ['lata', 0.2, 0.12, 0.3], ['agua', 0.17, -0.16, 0.2], ['lata', -0.2, 0.03, 0.35], ['cerveja', 0.0, 0.0, 0.15],
    ['agua', -0.18, -0.06, 0.3], ['lata', 0.15, 0.58, 0.4], ['cerveja', -0.15, 0.62, 0.3], ['agua', 0.12, -0.6, 0.35], ['lata', -0.12, -0.63, 0.25],
    ['lata', 0.2, 0.36, 0.45], ['cerveja', 0.21, -0.38, 0.4], ['lata', 0.22, -0.26, 0.5], ['agua', 0.2, 0.26, 0.3]];
  B.forEach(([kind, x, z, tilt], i) => {
    const b = banhBebida(kind, i), a = rnd() * 6.3;
    b.position.set(x, iceY + 0.04 * Math.cos(x / D * Math.PI) * Math.cos(z / W * Math.PI) - (kind === 'lata' ? 0.04 : 0.09), z);
    b.rotation.set(Math.sin(a) * tilt, rnd() * 6.3, Math.cos(a) * tilt);
    g.add(b);
  });
  // the two people, facing the front of the bag (logo side), backs near the back wall
  const tipos = banhDupla(pose);
  tipos.forEach((t, i) => {
    const side = i === 0 ? -1 : 1, M = pMeasures(t), zc = side * W * 0.24;
    const opt = { seatY: H + 0.2 - (0.055 * M.H + M.torso), side, rimY: H, rimZ: W / 2 - Math.abs(zc) + 0.02 };
    const ch = buildChar(t, 'banheira', opt);
    ch.name = PTIPOS[t].nome + ' na sacola-banheira';
    ch.position.set(-D / 2 + 0.15, 0, zc);
    g.add(ch);
    if (opt.hold) {                                 // the drink in the raised hand
      const b = banhBebida(i === 0 ? 'cerveja' : 'lata', 0);
      b.position.copy(opt.hold).add(pv(0.035, -0.06, 0)).add(ch.position);
      b.rotation.z = -0.15;
      g.add(b);
    }
  });
  g.traverse(o => { if (o.isMesh && o.geometry !== cubeGeo) o.geometry.userData.sac = true; });
  g.userData.handX = 0;
  return g;
}
function banhBarExtra(p, bar) {
  const pre = isCaiq(p.pose) ? 'caiaque' : 'banheira';
  const lb = bar.querySelector('.label'); lb.textContent = (pre === 'caiaque' ? 'Sacola Atacadão - Barco ' : 'Sacola Atacadão - Piscina ') + p.k.slice(1);
  bar.setAttribute('aria-label', (pre === 'caiaque' ? 'Sacola Atacadão - Barco ' : 'Sacola Atacadão - Piscina ') + p.k.slice(1));
  bar.classList.add('sacctl');
  bar.querySelector('.p-tipo').hidden = true; bar.querySelector('.p-snap').hidden = true;
  const sel = bar.querySelector('.p-pose');
  sel.setAttribute('aria-label', pre === 'caiaque' ? 'Quem está na Sacola Atacadão - Barco' : 'Quem está na Sacola Atacadão - Piscina');
  sel.innerHTML = Object.entries(BANH_DUPLAS).map(([v, n]) => `<option value="${pre}:${v}">${n}</option>`).join('');
  sel.value = pre + ':' + banhDupla(p.pose).join(':');
  bar.querySelector('.p-del').title = pre === 'caiaque' ? 'Tirar a Sacola Atacadão - Barco da cena' : 'Tirar a Sacola Atacadão - Piscina da cena';
  const esc = bar.querySelector('label[data-n="escala"]'); if (esc) esc.title = pre === 'caiaque' ? 'Duplo clique volta a 100% (caiaque de 2,1 m, pessoas em tamanho real)' : 'Duplo clique volta a 100% (sacola de 1,52 × 1,34 m, pessoas em tamanho real)';
  p.sacSync = () => { sel.value = pre + ':' + banhDupla(p.pose).join(':'); };
}

// ---------- sacola-caiaque: the bag stretched into a long, low kayak, two people paddling one behind the other ----------
// pose 'caiaque:<front>:<back>'. Same bag model scaled evenly 4.4× so it keeps the bag's own shape (0,79 wide, 1,85 high, 2,1 m long), the logo
// faces run along the sides, the fallen handles hang like grab loops. Each person sits on the bottom, legs forward,
// holding a double-bladed paddle across the chest, tilted so one blade dips (the two paddle out of step).
const caiMats = {
  remo:  new THREE.MeshStandardMaterial({ color: 0x2B2B2B, roughness: 0.35, metalness: 0.6 }),
  pa:    new THREE.MeshStandardMaterial({ color: 0xFF6B00, roughness: 0.4, metalness: 0, side: THREE.DoubleSide }),
  pa2:   new THREE.MeshStandardMaterial({ color: 0x009A44, roughness: 0.4, metalness: 0, side: THREE.DoubleSide }),
  banco: new THREE.MeshStandardMaterial({ color: 0x3A3A3A, roughness: 0.8 }),
};
for (const m of Object.values(caiMats)) m.userData.shared = true;
// a double-bladed paddle along its local Z, centred on the origin
function caiRemo(len, mat) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 14), caiMats.remo); shaft.rotation.x = Math.PI / 2; g.add(shaft);
  for (const s of [1, -1]) {
    const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), mat);
    bl.scale.set(0.09, 0.008, 0.24); bl.position.z = s * (len / 2 + 0.17); bl.rotation.z = s * 0.5; g.add(bl);   // blades feathered
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.08, 10), caiMats.remo); neck.rotation.x = Math.PI / 2; neck.position.z = s * (len / 2 - 0.02); g.add(neck);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
POSE_FN.caiaque = (M, opt) => {
  const seat = opt.seatY, py = seat + 0.055 * M.H;
  return {
    pelvisY: py, pelvisX: 0, pitch: 4,
    feet: s => ({ p: pv(0.26 * M.H, seat + 0.03, s * M.hipW * 1.5), toe: s * 0.1, air: true }),   // legs forward, knees a little up
    knee: () => pv(0.3, 1, 0),
    hands: s => ({ t: () => opt.grip[s].clone(), bend: pv(-0.2, -1, s * 0.8), shape: 'grip', palm: pv(0, 0, -s) }),
    head: { pitch: -2, yaw: opt.yaw || 0 },
  };
};
function buildCaiaque(pose) {
  const g = new THREE.Group(), SX = 4.4, SY = 4.4, SZ = 4.4;   // even scale: looks exactly like the bag, not squashed
  const Wd = SAC.D * SX, H = SAC.H * SY, L = SAC.W * SZ;
  g.name = 'Sacola-caiaque Atacadão · ' + sacPoseName(pose);
  const bag = buildSacola('abaixadas'); bag.scale.set(SX, SY, SZ); g.add(bag);
  const tipos = banhDupla(pose);
  tipos.forEach((t, i) => {
    const M = pMeasures(t), zc = i === 0 ? L * 0.15 : -L * 0.25;      // first = front (toward +Z), second behind
    const seat = Math.max(0.16, H - (0.055 * M.H + M.torso) + 0.24);   // raised seat: shoulders ~24 cm above the rim of the tall bag
    const bench = new THREE.Mesh(new THREE.BoxGeometry(Wd * 0.8, seat - 0.004, 0.3), caiMats.banco); bench.position.set(0, seat / 2, zc - 0.05); g.add(bench);
    const sy = seat + 0.055 * M.H + M.torso;                         // shoulder height
    const tilt = (i === 0 ? 1 : -1) * 0.38, hw = 0.3, gx = 0.26 * M.H, gy = sy - 0.1 * M.H;
    const grip = { 1: pv(gx, gy + Math.sin(tilt) * hw, hw), [-1]: pv(gx, gy - Math.sin(tilt) * hw, -hw) };   // char space: +Z = its right
    const ch = buildChar(t, 'caiaque', { seatY: seat, grip, yaw: i === 0 ? 0 : 6 });
    ch.name = PTIPOS[t].nome + ' no caiaque';
    ch.rotation.y = -Math.PI / 2;                                      // faces +Z: the kayak's bow
    ch.position.set(0, 0, zc - 0.1);
    g.add(ch);
    const remo = caiRemo(1.6, i === 0 ? caiMats.pa : caiMats.pa2);
    remo.position.set(gx, gy, 0); remo.rotation.x = -tilt;            // through both grips, in char space
    const holder = new THREE.Group(); holder.add(remo); holder.rotation.y = -Math.PI / 2; holder.position.copy(ch.position); g.add(holder);
  });
  g.traverse(o => { if (o.isMesh) o.geometry.userData.sac = true; });
  g.userData.handX = 0;
  return g;
}

// ---------- carteira escolar: single school desk from André's photo, an object like the bags ----------
// pose 'carteira'. White laminate top with a yellow rounded edge band, grey steel frame: on each side two upright
// rectangular tubes on a sled foot with black caps, a rail under the top, a back cross plate and a wire book rack.
// Local frame like the bag: X = front (where the student sits), Y = up, Z = width. Size: 60 × 45 cm top, 76 cm high.
const isCart = pose => pose === 'carteira';
const CART = { W: 0.6, D: 0.45, H: 0.03 + 0.73 * 0.5, tampo: 0.022, F: 3 };   // legs 50% shorter than the real 76 cm desk, then the whole desk 3× (1,80 × 1,35 m top, 1,19 m high)
const cartMats = {
  tampo: new THREE.MeshStandardMaterial({ color: 0xF1F1EE, roughness: 0.42, metalness: 0 }),
  borda: new THREE.MeshPhysicalMaterial({ color: 0xF3C300, roughness: 0.3, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
  aco:   new THREE.MeshStandardMaterial({ color: 0xA7ABAF, roughness: 0.32, metalness: 0.75 }),
  preto: new THREE.MeshStandardMaterial({ color: 0x1D1D1D, roughness: 0.7 }),
};
for (const m of Object.values(cartMats)) m.userData.shared = true;
function buildCarteira() {
  const g = new THREE.Group(), { W, D, H, tampo } = CART;
  g.name = 'Carteira escolar';
  const box = (w, h, d, mat, x, y, z, r = 0.004) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)), mat); m.position.set(x, y, z); g.add(m); return m; };
  // top: yellow edge band all round, white laminate on top
  box(D, 0.03, W, cartMats.borda, 0, H - 0.015, 0, 0.012);
  box(D - 0.012, tampo, W - 0.012, cartMats.tampo, 0, H - tampo / 2 + 0.002, 0, 0.008);
  for (const s of [1, -1]) {
    const z = s * (W / 2 - 0.055);
    box(D - 0.08, 0.03, 0.03, cartMats.aco, 0, H - 0.045, z);                       // rail under the top
    for (const x of [-0.045, 0.045]) box(0.05, H - 0.09, 0.03, cartMats.aco, x, (H - 0.06) / 2 + 0.03, z);   // two upright tubes
    box(D - 0.02, 0.035, 0.045, cartMats.aco, 0, 0.0225, z, 0.01);                // sled foot
    for (const e of [1, -1]) box(0.04, 0.042, 0.05, cartMats.preto, e * (D / 2 - 0.02), 0.021, z, 0.012);   // black end caps
  }
  box(0.012, 0.075, W - 0.11, cartMats.aco, -0.07, H - 0.135, 0, 0.003);           // cross plate between the two sides
  // wire book rack hung under the top, open to the front
  const rack = new THREE.Group(), ry = H - 0.12, x0 = -0.065, x1 = D / 2 - 0.05, rz = W / 2 - 0.08, rr = 0.0045;
  const wire = pts => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, rr, 6), cartMats.aco); rack.add(m); };
  wire([V3(x0, ry, -rz), V3(x1, ry, -rz), V3(x1, ry, rz), V3(x0, ry, rz)]);              // outer frame
  for (let i = 0; i < 6; i++) {                                                     // wavy cross wires
    const z = -rz + (i + 0.5) * (2 * rz / 6), p = [];
    for (let j = 0; j <= 12; j++) { const t = j / 12; p.push(V3(x0 + (x1 - x0) * t, ry + 0.018 * Math.sin(t * Math.PI * 3), z + 0.02 * Math.sin(t * Math.PI * 2))); }
    wire(p);
  }
  g.add(rack);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.geometry.userData.sac = true; } });
  const out = new THREE.Group(); out.name = g.name; g.name = 'Carteira (peças)'; g.scale.setScalar(CART.F); out.add(g);
  out.userData.handX = 0;
  return out;
}
function cartBarExtra(p, bar) {
  const lb = bar.querySelector('.label'); lb.textContent = 'Carteira escolar ' + p.k.slice(1);
  bar.setAttribute('aria-label', 'Carteira escolar ' + p.k.slice(1));
  bar.classList.add('sacctl');
  for (const s of ['.p-tipo', '.p-snap', '.p-pose']) { const e = bar.querySelector(s); if (e) e.hidden = true; }
  bar.querySelector('.p-del').title = 'Tirar esta carteira da cena';
  const esc = bar.querySelector('label[data-n="escala"]'); if (esc) esc.title = 'Duplo clique volta a 100% (tampo 1,80 × 1,35 m, 1,19 m de altura)';
  p.sacSync = () => {};
}
