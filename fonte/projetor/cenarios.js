// ---------- 3D grid scenes (classroom, curved tunnel, radial floor, box room) ----------
// Real 3D lines in the scene (not a 2D overlay), so they bend with the Fisheye lens like the reference drawings,
// characters and carts stand inside them and cover them, and they go into the PNG. Each scene brings its own camera.
const CENAS = {
  sala:   { nome: 'Sala de aula', cor: 'preto', lens: 0, cam: [-4.2, 2.55, 3.3], alvo: [0.6, 0.45, -0.6] },
  tunel:  { nome: 'Túnel curvo', cor: 'preto', lens: 2, cam: [-5.6, 1.5, 0.35], alvo: [2, 1.25, -0.4] },
  radial: { nome: 'Piso radial · contra-plongée', cor: 'azul', lens: 0, cam: [-2.4, 0.28, 1.3], alvo: [0.3, 1.5, -0.2] },
  caixa:  { nome: 'Caixa · plongée', cor: 'laranja', lens: 0, cam: [2.9, 3.5, 2.6], alvo: [-0.4, 0, -0.5] },
  rua:    { nome: 'Rua · 1 ponto', cor: 'vermelho', alt: 'verde', lens: 4, cam: [-6.5, 1.6, 0], alvo: [20, 1.6, 0] },
  praca:  { nome: 'Praça · 2 e 3 pontos', cor: 'preto', alt: 'cinza', lens: 4, cam: [-6.5, 1.5, 4.2], alvo: [4, 2.6, -2.4] },
  ratinho:  { nome: 'Merchan - Ratinho · estúdio de TV', cor: 'laranja', lens: 5, cam: [-4.6, 1.2, -1.15], alvo: [0.9, 0.95, -1.15] },
  estudio:  { nome: 'Estúdio infinito', cor: 'laranja', lens: 8, cam: [-5.2, 1.45, 0.9], alvo: [0.6, 0.95, 0] },
  corredor: { nome: 'Corredor de vidro', cor: 'preto', alt: 'cinza', lens: 5, cam: [-6.2, 1.55, 0], alvo: [10, 1.35, 0] },
  quarto:   { nome: 'Quarto · linha do olho baixa', cor: 'preto', lens: 4, cam: [-3.4, 0.62, 2.1], alvo: [1, 0.95, -0.5] },
  campo:    { nome: 'Campo · storyboard', cor: 'preto', alt: 'verde', lens: 3, cam: [-3.4, 0.22, 1.1], alvo: [2, 1.45, 0] },
};
const CEN_CORES = { vermelho: 0xb8361f, preto: 0x1b1d1c, cinza: 0x8a908c, azul: 0x2f6fc4, laranja: 0xe2560f, verde: 0x00843b, branco: 0xffffff };
const cena = { tipo: 'nenhum', cor: 'modelo' };
try { Object.assign(cena, JSON.parse(localStorage.getItem('carrinho.cena3d') || '{}')); } catch (e) {}
const cena3d = new THREE.Group();
cena3d.position.set(TARGET.x, 0, 0);
scene.add(cena3d);
scene.userData.cena3d = cena3d;                       // telinhas hide it while they render each object alone

function cenaCor(alt) {
  const C = CENAS[cena.tipo] || {};
  const k = cena.cor === 'modelo' ? (alt && C.alt) || C.cor || 'preto' : cena.cor;
  if (isDark() && k === 'preto') return 0xC4CACE;     // black lines would vanish on the dark stage
  return CEN_CORES[k] ?? CEN_CORES.preto;
}
function buildCena() {
  for (const c of [...cena3d.children]) { cena3d.remove(c); c.geometry.dispose(); c.material.dispose(); }
  const t = cena.tipo;
  cena3d.visible = t in CENAS;
  if (!(t in CENAS)) return;
  const L = { fino: [], forte: [], chao: [], chaoF: [] };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const seg = (a, b, k = 'fino') => L[k].push(a.x, a.y, a.z, b.x, b.y, b.z);
  const poly = (pts, k = 'fino', closed = false) => { for (let i = 1; i < pts.length; i++) seg(pts[i - 1], pts[i], k); if (closed) seg(pts[pts.length - 1], pts[0], k); };
  // grid on a plane: p(u, v) → point; lines every step, strong every `maj` metres and on the border
  const plano = (p, u0, u1, v0, v1, su, sv = su, maj = 0) => {
    const forte = (x, a, b) => Math.abs(x - a) < 1e-6 || Math.abs(x - b) < 1e-6 || (maj && Math.abs(x / maj - Math.round(x / maj)) < 1e-6);
    for (let u = u0; u <= u1 + 1e-6; u += su) seg(p(u, v0), p(u, v1), forte(u, u0, u1) ? 'forte' : 'fino');
    for (let v = v0; v <= v1 + 1e-6; v += sv) seg(p(u0, v), p(u1, v), forte(v, v0, v1) ? 'forte' : 'fino');
  };
  const caixa = (x0, x1, y0, y1, z0, z1) => {           // box outline (desks, chairs)
    const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    poly(c.map(([x, z]) => V(x, y1, z)), 'forte', true);
    if (y0 !== y1) for (const [x, z] of c) seg(V(x, y0, z), V(x, y1, z), 'forte');
  };
  const ret = (pts, k = 'forte') => poly(pts, k, true);
  // building: box turned by yaw around its centre, floor lines and windows on every face
  const predio = (cx, cz, w, d, h, yaw = 0, jan = true) => {
    const c = Math.cos(yaw), sn = Math.sin(yaw);
    const P = (x, y, z) => V(cx + x * c + z * sn, y, cz - x * sn + z * c);
    const cs = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
    poly(cs.map(([x, z]) => P(x, 0, z)), 'forte', true); poly(cs.map(([x, z]) => P(x, h, z)), 'forte', true);
    for (const [x, z] of cs) seg(P(x, 0, z), P(x, h, z), 'forte');
    for (let i = 0; i < 4; i++) {
      const [ax, az] = cs[i], [bx, bz] = cs[(i + 1) % 4], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
      for (let y = 3.2; y < h - 0.5; y += 3.2) seg(P(ax, y, az), P(bx, y, bz));
      if (!jan) continue;
      const n = Math.floor(len / 2.6), m = (len - n * 2.6) / 2;
      for (let y = 1.1; y + 1.7 < h; y += 3.2) for (let j = 0; j < n; j++) {
        const t0 = m + j * 2.6 + 0.7, t1 = t0 + 1.2, p = t => [ax + ux * t, az + uz * t];
        const [x0, z0] = p(t0), [x1, z1] = p(t1);
        ret([P(x0, y, z0), P(x1, y, z1), P(x1, y + 1.7, z1), P(x0, y + 1.7, z0)], 'fino');
      }
    }
  };
  const arvore = (x, z, h = 4.5) => {
    seg(V(x, 0, z), V(x, h * 0.55, z), 'forte');
    for (const [a, b, l] of [[0.6, 0.3, 0.45], [2.4, 0.5, 0.4], [4.1, 0.4, 0.5], [5.4, 0.6, 0.35]]) {
      const y0 = h * b, dx = Math.cos(a) * h * l * 0.5, dz = Math.sin(a) * h * l * 0.5;
      seg(V(x, Math.min(y0, h * 0.55), z), V(x + dx, h * (0.55 + l * 0.6), z + dz));
    }
  };
  const poste = (x, z, h = 4.5) => { seg(V(x, 0, z), V(x, h, z), 'forte'); caixa(x - 0.18, x + 0.18, h, h + 0.5, z - 0.18, z + 0.18); };

  if (t === 'sala') {
    const X0 = -5.4, X1 = 5.4, Z0 = -4.2, Z1 = 4.2, H = 3;
    plano((u, v) => V(u, 0.002, v), X0, X1, Z0, Z1, 0.6);                                        // carpet tiles 60 cm
    plano((u, v) => V(u, H, v), X0, X1, Z0, Z1, 1.2, 0.6);                                       // ceiling panels 60 × 120
    for (const z of [-1.8, 1.8]) for (const x of [-3.6, -1.2, 1.2, 3.6]) ret([V(x - 0.6, H - 0.01, z - 0.15), V(x + 0.6, H - 0.01, z - 0.15), V(x + 0.6, H - 0.01, z + 0.15), V(x - 0.6, H - 0.01, z + 0.15)]);   // light fittings
    for (const [a, b] of [[V(X0, 0, Z0), V(X1, 0, Z0)], [V(X1, 0, Z0), V(X1, 0, Z1)], [V(X1, 0, Z1), V(X0, 0, Z1)], [V(X0, 0, Z1), V(X0, 0, Z0)]]) {
      seg(a, b, 'forte'); seg(a.clone().setY(H), b.clone().setY(H), 'forte'); seg(a, a.clone().setY(H), 'forte');
      seg(a.clone().setY(0.1), b.clone().setY(0.1)); seg(a.clone().setY(H - 0.35), b.clone().setY(H - 0.35));   // skirting and frieze
    }
    ret([V(X1, 0.9, -2.2), V(X1, 0.9, 2.2), V(X1, 2.1, 2.2), V(X1, 2.1, -2.2)]);                // blackboard on the front wall
    ret([V(X1, 0.95, -3.6), V(X1, 0.95, -2.6), V(X1, 1.9, -2.6), V(X1, 1.9, -3.6)]);            // notice board
    ret([V(3.2, 0, Z0), V(4.4, 0, Z0), V(4.4, 2.1, Z0), V(3.2, 2.1, Z0)]);                     // door
    for (const x of [-4.2, -1.4, 1.4]) ret([V(x, 1, Z0), V(x + 2.2, 1, Z0), V(x + 2.2, 2.4, Z0), V(x, 2.4, Z0)]);   // windows
    for (const x of [-4.2, -1.4, 1.4]) seg(V(x + 1.1, 1, Z0), V(x + 1.1, 2.4, Z0));
    caixa(4.1, 4.7, 0, 1.05, -0.5, 0.5);                                                        // teacher's lectern
    for (const x of [-3.8, -2.3, 2.3]) for (const z of [-2.8, -1.3, 1.3, 2.8]) {                // pupils' desks and chairs, centre kept free
      caixa(x - 0.3, x + 0.3, 0, 0.72, z - 0.25, z + 0.25);
      caixa(x - 0.8, x - 0.42, 0, 0.45, z - 0.2, z + 0.2);
      seg(V(x - 0.8, 0.45, z - 0.2), V(x - 0.82, 0.9, z - 0.2), 'forte'); seg(V(x - 0.8, 0.45, z + 0.2), V(x - 0.82, 0.9, z + 0.2), 'forte'); seg(V(x - 0.82, 0.9, z - 0.2), V(x - 0.82, 0.9, z + 0.2), 'forte');
    }
  } else if (t === 'tunel') {
    // centreline: straight from x = -7 to 0 (through the objects), then a 120° bend to the left, radius 7 m
    const Rc = 7, ang = 120 * D2R, Ls = 7, La = Rc * ang, w = 2.3, H = 3.2;
    const at = s => {                                   // centre point and the horizontal side vector at length s
      if (s <= Ls) return [V(-Ls + s, 0, 0), V(0, 0, 1)];
      const a = (s - Ls) / Rc;
      return [V(Rc * Math.sin(a), 0, -Rc + Rc * Math.cos(a)), V(Math.sin(a), 0, Math.cos(a))];
    };
    const prof = [];                                    // cross-section: flat floor, then a squarish vault
    for (let d = -w; d <= w + 1e-6; d += 0.5) prof.push([d, 0, 'chao']);
    for (let i = 0; i <= 16; i++) { const q = i / 16 * Math.PI, c = Math.cos(q), s = Math.sin(q); prof.push([w * Math.sign(c) * Math.abs(c) ** 0.6, H * Math.abs(s) ** 0.45, 'arco']); }
    const P = (s, d, y) => { const [c, n] = at(s); return c.addScaledVector(n, d).setY(y + 0.002); };
    const S = Ls + La;
    for (const [d, y, k] of prof) { const pts = []; for (let s = 0; s <= S + 1e-6; s += 0.25) pts.push(P(s, d, y)); poly(pts, Math.abs(Math.abs(d) - w) < 1e-6 && y === 0 ? 'forte' : 'fino'); }
    for (let s = 0; s <= S + 1e-6; s += 0.5) {
      const forte = Math.abs(s / 2 - Math.round(s / 2)) < 1e-6;
      seg(P(s, -w, 0), P(s, w, 0), forte ? 'forte' : 'fino');
      poly(prof.filter(p => p[2] === 'arco').map(([d, y]) => P(s, d, y)), forte ? 'forte' : 'fino');
    }
  } else if (t === 'radial') {
    const R = 14, RW = 9, HW = 6;
    for (let r = 0.5; r <= R + 1e-6; r += 0.5) {         // floor: rings every 50 cm, strong every 2 m
      const pts = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * 2 * Math.PI; pts.push(V(r * Math.cos(a), 0.002, r * Math.sin(a))); }
      poly(pts, Math.abs(r / 2 - Math.round(r / 2)) < 1e-6 ? 'forte' : 'fino');
    }
    for (let g = 0; g < 360; g += 10) { const a = g * D2R; seg(V(0.5 * Math.cos(a), 0.002, 0.5 * Math.sin(a)), V(R * Math.cos(a), 0.002, R * Math.sin(a)), g % 30 ? 'fino' : 'forte'); }
    for (let g = 0; g < 360; g += 10) { const a = g * D2R; seg(V(RW * Math.cos(a), 0, RW * Math.sin(a)), V(RW * Math.cos(a), HW, RW * Math.sin(a)), g % 30 ? 'fino' : 'forte'); }   // round wall
    for (let h = 1; h <= HW + 1e-6; h += 1) { const pts = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * 2 * Math.PI; pts.push(V(RW * Math.cos(a), h, RW * Math.sin(a))); } poly(pts, h % 2 ? 'fino' : 'forte'); }
  } else if (t === 'caixa') {
    const A = 3.5, H = 3.4;
    plano((u, v) => V(u, 0.002, v), -A, A, -A, A, 0.5, 0.5, 1);                                  // floor
    for (const s of [-1, 1]) {
      plano((u, h) => V(u, h, s * A), -A, A, 0, H, 0.5, 0.5, 1);                                 // walls
      plano((v, h) => V(s * A, h, v), -A, A, 0, H, 0.5, 0.5, 1);
    }
  } else if (t === 'rua') {
    // one-point street: road and pavements with a measuring grid and diagonals, buildings in rows on both sides
    const X0 = -12, X1 = 70, rw = 3.5, cal = 2.8;
    plano((u, v) => V(u, 0.002, v), X0, X1, -rw, rw, 1, 1, 4); L.chao.push(...L.fino.splice(0)); L.chaoF.push(...L.forte.splice(0));
    for (const s_ of [-1, 1]) {
      const z1 = s_ * rw, z2 = s_ * (rw + cal);
      seg(V(X0, 0, z1), V(X1, 0, z1), 'chaoF'); seg(V(X0, 0.15, z1), V(X1, 0.15, z1), 'chaoF'); seg(V(X0, 0.15, z2), V(X1, 0.15, z2), 'chaoF');
      for (let x = X0; x <= X1; x += 2) seg(V(x, 0.15, z1), V(x, 0.15, z2), 'chao');
      for (let x = X0; x < X1; x += 4) seg(V(x, 0.002, -rw * s_), V(x + 4, 0.002, rw * s_), 'chao');      // measuring diagonals
      let x = X0, i = 0;
      const H = [12, 18, 9, 21, 14, 10, 16, 12];
      while (x < X1) { const w = [9, 6, 11, 7][i % 4]; predio(x + w / 2, s_ * (rw + cal + 5), w, 10, H[(i + (s_ > 0 ? 3 : 0)) % H.length]); x += w; i++; }
    }
    for (let x = -4; x < X1; x += 8) arvore(x, rw + 1.2);
    for (let x = 0; x < X1; x += 12) poste(x, -rw - 0.5);
  } else if (t === 'praca') {
    // square: buildings turned at different angles (several vanishing points), lamp posts and a paved floor
    plano((u, v) => V(u, 0.002, v), -16, 22, -18, 16, 1, 1, 4); L.chao.push(...L.fino.splice(0)); L.chaoF.push(...L.forte.splice(0));
    predio(-4, -11, 12, 8, 15, 0.12);
    predio(10, -9, 10, 9, 12, -0.5);
    predio(15, 5, 9, 12, 18, 0.35);
    predio(3, -20, 14, 8, 24, 0);
    predio(-12, 2, 6, 10, 9, -0.25);
    for (const [x, z] of [[-1.5, 4], [3.5, -3.5], [7, 2.5], [-5, -3]]) poste(x, z);
  }
  else if (t === 'ratinho') {
    // TV studio for the merchandising (Programa do Ratinho reference): glossy black stage, LED wall behind,
    // small wooden bar table with bottles, a wooden chair and a folding director's chair. Solid props.
    plano((u, v) => V(u, 0.002, v), -3, 4.4, -6, 6, 1, 1, 0);
    const X = 0, M = (geo, cor, x, y, z, ry = 0, opt = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.7, ...opt })); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; cena3d.add(m); return m; };
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (r, h, s = 16) => new THREE.CylinderGeometry(r, r, h, s);
    const madeira = 0x8a5a33, clara = 0xb98552;
    // glossy black stage floor and LED wall (dark, with a warm block where the campaign KV plays)
    const piso = M(new THREE.PlaneGeometry(9, 14), 0x050506, 0, -0.006, 0, 0, { roughness: 0.12, metalness: 0.35 }); piso.rotation.x = -Math.PI / 2; piso.position.x = X + 0.6;
    M(B(0.08, 3.4, 12), 0x0d1a1c, X + 4.2, 1.95, 0, 0, { emissive: 0x0a1416, emissiveIntensity: 1 });
    M(B(0.05, 2.6, 4.2), 0xff8a1e, X + 4.15, 1.85, -2.9, 0, { emissive: 0xff7a10, emissiveIntensity: 0.55 });
    M(B(0.05, 0.05, 12), 0xffc23a, X + 4.14, 0.3, 0, 0, { emissive: 0xffb020, emissiveIntensity: 0.8 });
    M(B(0.05, 0.05, 12), 0xffc23a, X + 4.14, 3.6, 0, 0, { emissive: 0xffb020, emissiveIntensity: 0.8 });
    // bar table 0,60 × 0,60 m, top at 0,75 m, crossed legs
    const tx = X + 0.25, tz = -0.02;
    M(B(0.62, 0.035, 0.62), madeira, tx, 0.75, tz);
    for (const s of [-1, 1]) { const l = M(B(0.04, 0.8, 0.04), madeira, tx, 0.38, tz + s * 0.26); l.rotation.x = s * 0.18; const l2 = M(B(0.04, 0.8, 0.04), madeira, tx + 0.24 * s, 0.38, tz); l2.rotation.z = s * 0.18; }
    // bottles, a can and a glass on the table
    [[0.02, 0.10, 0x4a3a14], [0.0, 0.0, 0x6b5a20], [-0.02, -0.10, 0x1e5a24], [0.04, -0.2, 0x3a1810]].forEach(([dx, dz, c]) => { M(C(0.033, 0.2), c, tx + dx, 0.87, tz + dz, 0, { roughness: 0.2, transparent: true, opacity: 0.9 }); M(C(0.013, 0.07), c, tx + dx, 1.0, tz + dz); });
    M(C(0.033, 0.12), 0xf5c400, tx - 0.12, 0.83, tz + 0.18, 0, { metalness: 0.6, roughness: 0.3 });
    M(C(0.035, 0.1), 0xdfe8ea, tx - 0.15, 0.82, tz - 0.05, 0, { transparent: true, opacity: 0.4, roughness: 0.05 });
    // wooden chair behind the table (seat 0,46 m)
    const c1x = X + 0.62, c1z = -0.3;
    M(B(0.42, 0.04, 0.42), clara, c1x, 0.46, c1z);
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) M(B(0.035, 0.46, 0.035), madeira, c1x + a * 0.18, 0.23, c1z + b * 0.18);
    M(B(0.035, 0.45, 0.4), madeira, c1x + 0.2, 0.7, c1z); 
    // folding director's chair to the right (seat 0,42 m, cream cushion)
    const c2x = X + 0.55, c2z = 0.55;
    M(B(0.46, 0.06, 0.46), 0xeee3c8, c2x, 0.42, c2z);
    for (const s of [-1, 1]) { const a = M(B(0.035, 0.62, 0.035), clara, c2x, 0.28, c2z + s * 0.24); a.rotation.z = 0.55; const b = M(B(0.035, 0.62, 0.035), clara, c2x, 0.28, c2z + s * 0.24); b.rotation.z = -0.55; M(B(0.5, 0.03, 0.03), clara, c2x, 0.66, c2z + s * 0.24); }
    M(B(0.04, 0.32, 0.5), 0xeee3c8, c2x + 0.24, 0.72, c2z);
  }
  else if (t === 'estudio') {
    // seamless studio backdrop (cyclorama): floor, a 1.6 m curve and the back wall, like the coloured studio references
    const Z = 6, X0 = -6, XC = 2.6, R = 1.6, HW = 5.5, prof = [];
    for (let x = X0; x <= XC + 1e-6; x += 0.5) prof.push(V(x, 0.002, 0));
    for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push(V(XC + R * Math.sin(a), R - R * Math.cos(a), 0)); }
    for (let y = R + 0.5; y <= HW + 1e-6; y += 0.5) prof.push(V(XC + R, y, 0));
    for (let z = -Z; z <= Z + 1e-6; z += 0.5) poly(prof.map(p => p.clone().setZ(z)), Math.abs(z) === Z || Math.abs(z / 2 - Math.round(z / 2)) < 1e-6 ? 'forte' : 'fino');
    prof.forEach((p, i) => seg(p.clone().setZ(-Z), p.clone().setZ(Z), i % 4 === 0 || i === prof.length - 1 ? 'forte' : 'fino'));
  } else if (t === 'corredor') {
    // glass corridor seen down its axis: one vanishing point, panels every 2 m, light strips on the ceiling
    const X0 = -8, X1 = 30, w = 2.2, H = 3.2;
    plano((u, v) => V(u, 0.002, v), X0, X1, -w, w, 1, 1.1, 4);
    for (const s_ of [-1, 1]) {
      seg(V(X0, 0, s_ * w), V(X1, 0, s_ * w), 'forte'); seg(V(X0, H, s_ * w), V(X1, H, s_ * w), 'forte');
      seg(V(X0, 0.12, s_ * w), V(X1, 0.12, s_ * w)); seg(V(X0, H - 0.25, s_ * w), V(X1, H - 0.25, s_ * w));
      for (let x = X0; x <= X1 + 1e-6; x += 2) seg(V(x, 0, s_ * w), V(x, H, s_ * w), 'forte');
    }
    for (let x = X0; x <= X1 + 1e-6; x += 2) seg(V(x, H, -w), V(x, H, w));
    for (let x = X0 + 0.5; x < X1; x += 2) ret([V(x, H - 0.01, -0.3), V(x + 1, H - 0.01, -0.3), V(x + 1, H - 0.01, 0.3), V(x, H - 0.01, 0.3)]);
    ret([V(X1, 0, -w), V(X1, 0, w), V(X1, H, w), V(X1, H, -w)]);
    ret([V(X1, 0, -0.8), V(X1, 0, 0.8), V(X1, 2.3, 0.8), V(X1, 2.3, -0.8)]);                   // door at the end
  } else if (t === 'quarto') {
    // small bedroom seen from low eye level (manga reference): tiled floor, bed, window, shelf, ceiling joists
    const X0 = -4, X1 = 3.5, Z0 = -3, Z1 = 3, H = 2.7;
    plano((u, v) => V(u, 0.002, v), X0, X1, Z0, Z1, 0.5, 0.5, 1);
    for (const [a, b] of [[V(X0, 0, Z0), V(X1, 0, Z0)], [V(X1, 0, Z0), V(X1, 0, Z1)]]) { seg(a, b, 'forte'); seg(a.clone().setY(H), b.clone().setY(H), 'forte'); seg(a, a.clone().setY(H), 'forte'); }
    seg(V(X1, 0, Z1), V(X1, H, Z1), 'forte');
    for (let x = X0; x <= X1 + 1e-6; x += 0.75) seg(V(x, H, Z0), V(x, H, Z1));
    ret([V(X1, 0.9, -0.2), V(X1, 0.9, 1.9), V(X1, 2.3, 1.9), V(X1, 2.3, -0.2)]);                // window
    for (const z of [0.5, 1.2]) seg(V(X1, 0.9, z), V(X1, 2.3, z));
    for (let z = -0.2; z <= 1.9; z += 0.3) seg(V(X1, 0.9, z), V(X1, 1.1, z));                   // balcony bars
    caixa(-2.6, -0.6, 0, 0.45, -2.9, -1.9); caixa(-2.6, -2.3, 0.45, 0.9, -2.9, -1.9);            // bed with headboard
    caixa(1.8, 3.4, 0, 0.75, -2.95, -2.45); caixa(1.8, 3.4, 1.4, 1.45, -2.95, -2.65);            // desk and shelf
  } else if (t === 'campo') {
    // football pitch for storyboard shots from the grass: lines, centre circle, penalty box and goal
    plano((u, v) => V(u, 0.002, v), -20, 34, -16, 16, 2, 2, 8); L.chao.push(...L.fino.splice(0)); L.chaoF.push(...L.forte.splice(0));
    ret([V(-20, 0.004, -16), V(34, 0.004, -16), V(34, 0.004, 16), V(-20, 0.004, 16)]);
    seg(V(0, 0.004, -16), V(0, 0.004, 16), 'forte');
    const circ = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * 2 * Math.PI; circ.push(V(9.15 * Math.cos(a), 0.004, 9.15 * Math.sin(a))); } poly(circ, 'forte');
    ret([V(34, 0.004, -10), V(17.5, 0.004, -10), V(17.5, 0.004, 10), V(34, 0.004, 10)]);
    ret([V(34, 0.004, -3.66), V(34, 0.004, 3.66), V(34, 2.44, 3.66), V(34, 2.44, -3.66)]);       // goal
  }
  const col = cenaCor(), colA = cenaCor(true);
  for (const [k, op, c] of [['chao', 0.5, colA], ['chaoF', 0.95, colA], ['fino', 0.42, col], ['forte', 0.95, col]]) {
    if (!L[k].length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(L[k], 3));
    const m = new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false });
    const ls = new THREE.LineSegments(g, m);
    ls.renderOrder = -1; ls.frustumCulled = false;
    cena3d.add(ls);
  }
}
function cenaCamera() {                                  // the reference's own view: lens and camera position
  const C = CENAS[cena.tipo]; if (!C || camLockNote()) return;
  if (grid.locked) setLock(false);                       // Fisheye only works with the free camera
  setLens(C.lens, false);
  tween = null;
  const o = cena3d.position;
  camera.position.set(o.x + C.cam[0], C.cam[1], o.z + C.cam[2]);
  controls.target.set(o.x + C.alvo[0], C.alvo[1], o.z + C.alvo[2]);
  syncCenaUI();
  camera.lookAt(controls.target); controls.update();
}
function saveCena() { try { localStorage.setItem('carrinho.cena3d', JSON.stringify(cena)); } catch (e) {} }
const cenSel = document.getElementById('g-cen'), cenCor = document.getElementById('g-cencor'), cenCam = document.getElementById('g-cencam');
function syncCenaUI() {
  cenSel.value = cena.tipo in CENAS ? cena.tipo : 'nenhum';
  cenCor.value = cena.cor; cenCor.hidden = cenCam.hidden = !(cena.tipo in CENAS);
  controls.maxPolarAngle = grid.locked ? Math.PI : (cena.tipo in CENAS ? Math.PI * 0.85 : Math.PI * 0.6);   // radial scene looks up from the floor
}
cenSel.addEventListener('change', () => { cena.tipo = cenSel.value; buildCena(); syncCenaUI(); cenaCamera(); saveCena(); });
cenCor.addEventListener('change', () => { cena.cor = cenCor.value; buildCena(); saveCena(); });
cenCam.addEventListener('click', cenaCamera);
document.getElementById('t-dark').addEventListener('click', () => { if (cena.tipo in CENAS) buildCena(); });
buildCena(); syncCenaUI();
