// ---------- personagens: mannequins (adults and children) in dynamic poses, each one an object like the carts ----------
// Built from primitives (no downloaded models). Local frame of a character: X = forward, Y = up, Z = its right side,
// origin on the floor between the feet. Each character lives in its own rig (key p1, p2…) and is moved, turned,
// scaled, dragged, gizmo-controlled and undone exactly like the carts.
const PTIPOS = {
  homem:  { nome: 'Homem',          curto: 'Homem',   H: 1.78, hh: 0.13,  leg: 0.53, sh: 0.105, hip: 0.052, g: 1.0,  arm: 0.33, kid: false },
  mulher: { nome: 'Mulher',         curto: 'Mulher',  H: 1.65, hh: 0.13,  leg: 0.53, sh: 0.091, hip: 0.059, g: 0.9,  arm: 0.325, kid: false, coque: true },
  c8:     { nome: 'Criança 8 anos', curto: 'Cri. 8',  H: 1.28, hh: 0.155, leg: 0.49, sh: 0.094, hip: 0.05,  g: 1.04, arm: 0.315, kid: true },
  c4:     { nome: 'Criança 4 anos', curto: 'Cri. 4',  H: 1.03, hh: 0.18,  leg: 0.45, sh: 0.092, hip: 0.05,  g: 1.12, arm: 0.3,  kid: true },
};
const PPOSES = {
  pe:        'Em pé',
  andando:   'Andando',
  empurrando: 'Empurrando o carrinho',
  produto:   'Segurando produto',
  apontando: 'Apontando',
  pulando:   'Comemorando · pulando',
  correndo:  'Correndo',
  sentado:   'Sentado na base',
  acenando:  'Acenando',
  cruzados:  'Braços cruzados',
  cintura:   'Mãos na cintura · herói',
  pensando:  'Pensando · mão no queixo',
  olhacima:  'Olhando para cima',
  agachado:  'Agachado',
  selfie:    'Selfie com celular',
};
const PFILE = { homem: 'homem', mulher: 'mulher', c8: 'crianca-8', c4: 'crianca-4' };
const PFILE_POSE = { pe: 'em-pe', andando: 'andando', empurrando: 'empurrando', produto: 'segurando-produto', apontando: 'apontando', pulando: 'pulando', correndo: 'correndo', sentado: 'sentado', acenando: 'acenando', cruzados: 'bracos-cruzados', cintura: 'maos-na-cintura', pensando: 'pensando', olhacima: 'olhando-para-cima', agachado: 'agachado', selfie: 'selfie' };

const persRec = k => state.pers.find(p => p.k === k);
function persLabel(k) { const p = persRec(k); if (p && p.tipo === 'sacola' && p.pose === 'carteira') return 'Carteira escolar'; if (p && p.tipo === 'sacola' && isBanh(p.pose)) return 'Sacola Atacadão - ' + sacPoseName(p.pose).replace(' com gelo e bebidas', ''); if (p && p.tipo === 'sacola') return 'Sacola Atacadão · ' + sacPoseName(p.pose).toLowerCase(); return p ? PTIPOS[p.tipo].nome + ' · ' + PPOSES[p.pose].toLowerCase() : k; }
function persShort(k) { const p = persRec(k); return !p ? '' : p.tipo === 'sacola' ? (p.pose === 'carteira' ? 'Carteira' : isCaiq(p.pose) ? 'Sacola-barco' : isBanh(p.pose) ? 'Piscina' : 'Sacola') : PTIPOS[p.tipo].curto; }
function persFile(k) { const p = persRec(k); if (p && p.tipo === 'sacola' && p.pose === 'carteira') return 'carteira-escolar'; if (p && p.tipo === 'sacola' && isBanh(p.pose)) return isCaiq(p.pose) ? 'sacola-caiaque-' + banhDupla(p.pose).map(t => PFILE[t]).join('-') : 'sacola-banheira-' + banhDupla(p.pose).map(t => PFILE[t]).join('-') + '-gelo-bebidas'; if (p && p.tipo === 'sacola') return 'sacola-atacadao-' + (SALCAS[p.pose] ? p.pose.replace('_', '-') : 'alcas-personalizadas'); return p ? PFILE[p.tipo] + '-' + PFILE_POSE[p.pose] : k; }

// body measures in metres for a type
function pMeasures(tipo) {
  const T = PTIPOS[tipo], H = T.H;
  const ankle = 0.04 * H, hipY = T.leg * H, Lleg = hipY - ankle;
  const neck = (T.kid ? 0.032 : 0.045) * H, headH = T.hh * H;
  const shY = H - headH - neck, pelY = hipY + 0.02 * H;
  return {
    T, H, ankle, hipY, Lleg, thigh: 0.51 * Lleg, shin: 0.49 * Lleg,
    torso: shY - pelY, neck, headH, headR: headH / 2,
    shW: T.sh * H, hipW: T.hip * H,
    ua: 0.53 * T.arm * H, fa: 0.47 * T.arm * H, hand: (T.kid ? 0.098 : 0.105) * H, foot: (T.kid ? 0.155 : 0.15) * H,
    g: T.g,
  };
}

// ---- poses: where the pelvis, the feet and the hands go (character space), how the body leans ----
// hands are functions of the shoulder (S), the side (s = +1 right, -1 left) and the measures, so one pose fits every size
const pv = (x, y, z) => new THREE.Vector3(x, y, z);
const POSE_FN = {
  pe(M) {
    const reach = M.ua + M.fa;
    return {
      feet: s => ({ p: pv(0.0, M.ankle, s * M.hipW * 1.15), toe: s * 0.12 }),
      hands: s => ({ t: S => S.clone().add(pv(0.03 * M.H, -reach * 0.96, s * 0.035 * M.H)), bend: pv(-1, 0, 0), shape: 'relax' }),
    };
  },
  andando(M) {
    const st = 0.17 * M.H, reach = M.ua + M.fa;
    return {
      pitch: 4, twist: -6,
      feet: s => s < 0 ? { p: pv(st * 0.62, M.ankle, -M.hipW * 0.9), pitch: 0.22 }                  // left foot ahead, heel strike
                       : { p: pv(-st * 0.55, M.ankle + 0.045 * M.H, M.hipW * 0.9), pitch: -0.55, toe: 0.05 },  // right foot pushing off
      hands: s => ({ t: S => S.clone().add(pv(s > 0 ? 0.13 * M.H : -0.1 * M.H, -reach * 0.92, s * 0.03 * M.H)), bend: pv(s > 0 ? 1 : -1, 0.2, 0.15 * s), shape: 'relax' }),
      head: { pitch: -2 },
    };
  },
  empurrando(M, opt) {
    // hands on the handle (height and half-width of the cart it is pushing, or a standard handle)
    const hy = opt.handY || 0.99, hz = Math.min(opt.handZ || 0.22, M.shW * 1.6);
    const lean = 14, hx = 0.2 * M.H + Math.sin(lean * D2R) * M.torso;
    return {
      pitch: lean,
      feet: s => s > 0 ? { p: pv(0.07 * M.H, M.ankle, s * M.hipW), toe: 0.08 } : { p: pv(-0.13 * M.H, M.ankle + 0.03 * M.H, s * M.hipW), pitch: -0.42 },
      hands: s => ({ t: () => pv(hx, hy, s * hz), bend: pv(-0.35, -1, s * 0.5), shape: 'grip', palm: pv(0, -1, 0) }),
      handX: hx,
      head: { pitch: 8 },
    };
  },
  produto(M) {
    // a box held in front of the belly with both hands
    const bw = Math.min(0.34, M.shW * 2.1), bh = bw * 0.78, bd = bw * 0.45;
    const y = M.hipY + 0.45 * M.torso, x = 0.09 * M.H + bd / 2;
    return {
      pitch: -3,
      feet: s => ({ p: pv(s > 0 ? -0.02 * M.H : 0.03 * M.H, M.ankle, s * M.hipW * 1.25), toe: s * 0.15 }),
      hands: s => ({ t: () => pv(x, y, s * (bw / 2 + 0.012 * M.H)), bend: pv(-0.4, -1, s * 1.2), shape: 'grip', palm: pv(0, 0, -s) }),
      prop: { kind: 'caixa', w: bw, h: bh, d: bd, at: pv(x, y, 0) },
      head: { pitch: -8, yaw: 8 },
    };
  },
  apontando(M) {
    const reach = M.ua + M.fa;
    const dir = pv(0.85, 0.42, 0.32).normalize();
    return {
      roll: -3, twist: 10,
      feet: s => s > 0 ? { p: pv(0.06 * M.H, M.ankle, s * M.hipW * 1.4), toe: 0.25 } : { p: pv(-0.03 * M.H, M.ankle, s * M.hipW * 1.2), toe: -0.2 },
      hands: s => s > 0
        ? { t: S => S.clone().addScaledVector(dir, reach * 0.985), bend: pv(0, -1, 0.3), shape: 'point', palm: pv(0, -1, 0) }
        : { t: S => S.clone().add(pv(-0.02 * M.H, -0.25 * M.H, -0.075 * M.H)), bend: pv(-0.3, 0, -1), shape: 'fist', palm: pv(0, 0, 1) },   // hand on the hip
      head: { yaw: 22, pitch: 6 },
    };
  },
  pulando(M) {
    const reach = M.ua + M.fa, jump = 0.13 * M.H;
    return {
      pelvisY: M.hipY + 0.02 * M.H + jump - 0.035 * M.H,
      pitch: -6,
      feet: s => ({ p: pv(-0.1 * M.H, jump + M.ankle + 0.07 * M.H, s * M.hipW * 1.5), pitch: -0.75, toe: s * 0.1, air: true }),
      knee: () => pv(1, 0.2, 0),
      hands: s => ({ t: S => S.clone().add(pv(0.05 * M.H, reach * 0.93, s * reach * 0.36)), bend: pv(0, 0, s), shape: 'fist', palm: pv(1, 0, 0) }),
      head: { pitch: 18 },
    };
  },
  correndo(M) {
    const reach = M.ua + M.fa;
    return {
      pelvisY: M.hipY * 0.97 + 0.02 * M.H, pitch: 13, twist: -10,
      feet: s => s < 0 ? { p: pv(0.2 * M.H, M.ankle + 0.1 * M.H, -M.hipW), pitch: 0.15, air: true }              // left knee driven up
                       : { p: pv(-0.24 * M.H, M.ankle + 0.17 * M.H, M.hipW), pitch: -0.9, air: true },           // right leg kicking back
      knee: s => s < 0 ? pv(1, 0.4, 0) : pv(1, -0.2, 0),
      hands: s => s > 0
        ? { t: S => S.clone().add(pv(0.17 * M.H, -0.09 * M.H, -0.02 * M.H)), bend: pv(-0.2, -1, 0.3), shape: 'fist', palm: pv(0, 0, -1) }   // right arm forward
        : { t: S => S.clone().add(pv(-0.14 * M.H, -0.15 * M.H, -0.03 * M.H)), bend: pv(-1, 0.6, 0), shape: 'fist', palm: pv(0, 0, 1) },     // left arm back
      head: { pitch: -4 },
    };
  },
  sentado(M, opt) {
    // seated on the edge of the base (top at 0.19 m), feet on the floor in front
    const seat = opt.seatY ?? 0.19, py = seat + 0.055 * M.H;
    return {
      pelvisY: py, pelvisX: -0.02 * M.H, pitch: -4,
      feet: s => ({ p: pv(Math.min(0.32 * M.H, 0.7 * M.Lleg), M.ankle, s * M.hipW * 1.5), toe: s * 0.15, air: true }),
      knee: () => pv(1, 1.2, 0),
      hands: s => ({ t: (S, J) => J.knee[s].clone().add(pv(-0.03 * M.H, 0.035 * M.H, -s * 0.01 * M.H)), bend: pv(0, -0.3, s), shape: 'relax', palm: pv(0, -1, 0) }),
      head: { pitch: 4, yaw: -6 },
    };
  },
  // ---- presets from the Pinterest reference sheets ----
  acenando(M) {
    const reach = M.ua + M.fa;
    return {
      roll: 2, twist: 6,
      feet: s => ({ p: pv(s > 0 ? 0.02 * M.H : -0.02 * M.H, M.ankle, s * M.hipW * 1.2), toe: s * 0.15 }),
      hands: s => s > 0
        ? { t: S => S.clone().add(pv(0.04 * M.H, reach * 0.62, s * 0.17 * M.H)), bend: pv(0, -1, s * 0.6), shape: 'relax', palm: pv(1, 0, 0) }   // right hand up, palm to the front
        : { t: S => S.clone().add(pv(0.02 * M.H, -reach * 0.95, s * 0.035 * M.H)), bend: pv(-1, 0, 0), shape: 'relax' },
      head: { yaw: 6, pitch: 4 },
    };
  },
  cruzados(M) {
    return {
      pitch: -2,
      feet: s => ({ p: pv(0, M.ankle, s * M.hipW * 1.35), toe: s * 0.18 }),
      // each hand under the other arm, in front of the chest; the right forearm a little higher so they do not cross inside each other
      hands: s => ({ t: S => S.clone().add(pv((s > 0 ? 0.13 : 0.105) * M.H, (s > 0 ? -0.15 : -0.17) * M.H, -s * (M.shW + 0.045 * M.H))), bend: pv(-0.2, -1, s * 0.9), shape: 'fist', palm: pv(0, 0, -s) }),
      head: { pitch: 3 },
    };
  },
  cintura(M) {
    return {
      pitch: -3,
      feet: s => ({ p: pv(0, M.ankle, s * M.hipW * 1.9), toe: s * 0.22 }),
      hands: s => ({ t: S => S.clone().add(pv(-0.02 * M.H, -0.25 * M.H, s * 0.075 * M.H)), bend: pv(-0.3, 0, s), shape: 'fist', palm: pv(0, 0, -s) }),
      head: { pitch: 6 },
    };
  },
  pensando(M) {
    return {
      pitch: 2, twist: 4,
      feet: s => s > 0 ? { p: pv(0.03 * M.H, M.ankle, s * M.hipW * 1.1), toe: 0.1 } : { p: pv(-0.02 * M.H, M.ankle, s * M.hipW * 1.3), toe: -0.3 },
      hands: s => s > 0
        ? { t: S => S.clone().add(pv(0.11 * M.H, 0.06 * M.H, -s * 0.085 * M.H)), bend: pv(0.2, -1, 0.1), shape: 'fist', palm: pv(0, 0, -1) }      // right fist under the chin
        : { t: S => S.clone().add(pv(0.11 * M.H, -0.17 * M.H, -s * (M.shW + 0.03 * M.H))), bend: pv(-0.2, -1, -0.8), shape: 'relax', palm: pv(0, 1, 0) },   // left hand holds the right elbow
      head: { pitch: 10, yaw: -10 },
    };
  },
  olhacima(M) {
    return {
      pitch: -7,
      feet: s => ({ p: pv(s > 0 ? 0.04 * M.H : -0.02 * M.H, M.ankle, s * M.hipW * 1.2), toe: s * 0.15 }),
      hands: s => s > 0
        ? { t: S => S.clone().add(pv(0.085 * M.H, 0.125 * M.H, -s * 0.08 * M.H)), bend: pv(0.2, -0.3, s), shape: 'relax', palm: pv(0, -1, 0) }      // hand shading the eyes
        : { t: S => S.clone().add(pv(0.0, -(M.ua + M.fa) * 0.95, s * 0.04 * M.H)), bend: pv(-1, 0, 0), shape: 'relax' },
      head: { pitch: 34 },
    };
  },
  agachado(M) {
    return {
      pelvisY: M.hipY * 0.42, pelvisX: -0.08 * M.H, pitch: 32,
      feet: s => ({ p: pv(0.07 * M.H, M.ankle, s * M.hipW * 1.6), toe: s * 0.22 }),
      knee: s => pv(1, 0.5, s * 0.3),
      hands: s => ({ t: (S, J) => J.knee[s].clone().add(pv(0.025 * M.H, 0.03 * M.H, 0)), bend: pv(-0.3, -1, s * 0.6), shape: 'relax', palm: pv(0, -1, 0) }),
      head: { pitch: 14 },
    };
  },
  selfie(M) {
    const reach = M.ua + M.fa, shY = M.H - M.headH - M.neck - 0.012 * M.H;
    const dir = pv(0.85, 0.3, -0.1).normalize(), tgt = pv(0, shY, M.shW).addScaledVector(dir, reach * 0.9);
    return {
      twist: 8,
      feet: s => ({ p: pv(s > 0 ? 0.03 * M.H : -0.03 * M.H, M.ankle, s * M.hipW * 1.25), toe: s * 0.18 }),
      hands: s => s > 0
        ? { t: () => tgt.clone(), bend: pv(0, -1, 0.6), shape: 'grip', palm: pv(-1, 0, 0) }
        : { t: S => S.clone().add(pv(-0.02 * M.H, -0.25 * M.H, s * 0.075 * M.H)), bend: pv(-0.3, 0, s), shape: 'fist', palm: pv(0, 0, -s) },
      prop: { kind: 'celular', w: 0.075, h: 0.155, d: 0.01, at: tgt.clone().add(pv(0.01 * M.H, 0.03 * M.H, -0.012 * M.H)) },
      head: { pitch: 14, yaw: 12 },
    };
  },
};

// ---- geometry ----
const PG = {
  sph: new THREE.SphereGeometry(1, 24, 16),
  sphLo: new THREE.SphereGeometry(1, 16, 12),
};
const pCyl = new Map();
function taper(g, a, b, r1, r2, mat = bodyMat) {          // limb segment, thicker at a
  const len = a.distanceTo(b);
  const k = (r2 / r1).toFixed(2);
  if (!pCyl.has(k)) pCyl.set(k, new THREE.CylinderGeometry(+k, 1, 1, 18, 1, true));
  const m = new THREE.Mesh(pCyl.get(k), mat);
  m.scale.set(r1, Math.max(0.001, len), r1);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(Y_UP, b.clone().sub(a).normalize());
  g.add(m); return m;
}
function ellip(g, c, rx, ry, rz, basis, mat = bodyMat, geo = PG.sph) {   // ellipsoid oriented by a basis (x = forward, y = up, z = right)
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(c); m.scale.set(rx, ry, rz);
  if (basis) m.quaternion.setFromRotationMatrix(basis);
  g.add(m); return m;
}
const jnt = (g, p, r, mat = jointMat) => ellip(g, p, r, r, r, null, mat, PG.sphLo);
function frame(f, u) {                                       // orthonormal basis from forward + up
  const up = u.clone().normalize(), fw = f.clone().addScaledVector(up, -f.dot(up)).normalize(), r = new THREE.Vector3().crossVectors(fw, up).normalize();
  return { f: fw, u: up, r, m: new THREE.Matrix4().makeBasis(fw, up, r) };
}
const rotAxis = (v, axis, a) => v.clone().applyAxisAngle(axis, a);

// mitten-style hand: palm, fingers (relaxed, gripping, fist or pointing) and a thumb
function buildHand(g, wrist, along, palmHint, s, shape, M, fwdHint) {
  const L = M.hand, d = along.clone().normalize();
  let n = palmHint.clone().addScaledVector(d, -palmHint.dot(d));
  if (n.lengthSq() < 1e-6) n = new THREE.Vector3(0, 0, -s).addScaledVector(d, d.z * s);
  n.normalize();
  const w = new THREE.Vector3().crossVectors(d, n).normalize();
  const ts = w.dot(fwdHint) < 0 ? -1 : 1;                     // thumb on the side towards the front of the body
  const B = new THREE.Matrix4().makeBasis(d, n, w);
  const h = new THREE.Group(); h.position.copy(wrist); h.quaternion.setFromRotationMatrix(B);
  const th = 0.2 * L * M.g, wd = 0.42 * L * M.g;
  const add = (geo, x, y, z, rz = 0, mat = bodyMat) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; h.add(m); return m; };
  add(new RoundedBoxGeometry(0.5 * L, th, wd, 2, th * 0.45), 0.28 * L, 0, 0);
  if (shape === 'relax') add(new RoundedBoxGeometry(0.44 * L, th * 0.82, wd * 0.94, 2, th * 0.38), 0.68 * L, 0.03 * L, 0, 0.28);
  else if (shape === 'grip') add(new RoundedBoxGeometry(0.36 * L, th * 0.85, wd * 0.94, 2, th * 0.4), 0.6 * L, 0.12 * L, 0, 1.05);
  else {                                                     // fist / point: curled fingers
    add(new RoundedBoxGeometry(0.3 * L, 0.3 * L, wd * 0.96, 2, 0.1 * L), 0.55 * L, 0.06 * L, shape === 'point' ? -ts * 0.06 * L : 0);
    if (shape === 'point') {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.055 * L * M.g, 0.4 * L, 4, 10), bodyMat);
      f.rotation.z = -Math.PI / 2; f.position.set(0.82 * L, 0.0, ts * wd * 0.33); h.add(f);
    }
  }
  const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.065 * L * M.g, 0.26 * L, 4, 10), bodyMat);   // thumb
  t.position.set(0.34 * L, shape === 'relax' ? 0.06 * L : 0.1 * L, ts * wd * 0.52);
  t.rotation.set(ts * 0.5, 0, -Math.PI / 2 + (shape === 'relax' ? 0.5 : 0.9)); h.add(t);
  g.add(h);
}
// shoe: rounded box from heel to toe, turned by the character's yaw (toe-out) and pitch
function buildFoot(g, ankle, M, yaw, pitch) {
  const L = M.foot, hgt = M.ankle * 1.25, wd = 0.058 * M.H * (M.T.kid ? 1.05 : 1);
  const f = new THREE.Group(); f.position.copy(ankle); f.rotation.set(0, yaw, pitch, 'YZX');
  const sole = new THREE.Mesh(new RoundedBoxGeometry(L, hgt, wd, 3, hgt * 0.45), jointMat);
  sole.position.set(L * 0.26, -M.ankle * 0.45, 0); f.add(sole);
  const top = new THREE.Mesh(PG.sphLo, jointMat); top.scale.set(L * 0.3, hgt * 0.75, wd * 0.48); top.position.set(L * 0.05, -M.ankle * 0.1, 0); f.add(top);
  g.add(f);
}
function buildProp(g, pr, B, M) {
  const box = new THREE.Group();
  if (pr.kind === 'celular') {                              // phone: black body, screen facing the character
    box.add(mesh(new RoundedBoxGeometry(pr.d, pr.h, pr.w, 2, 0.004), pm(0x1b1d1c, 0.35), 0, 0, 0));
    box.add(mesh(new THREE.BoxGeometry(0.001, pr.h * 0.9, pr.w * 0.86), pm(0x2f6fc4, 0.2), -pr.d / 2 - 0.0006, 0, 0));
    box.position.copy(pr.at); box.quaternion.setFromRotationMatrix(B);
    g.add(box); return;
  }
  const c = PAL[(Math.random() * PAL.length) | 0];
  box.add(mesh(new RoundedBoxGeometry(pr.d, pr.h, pr.w, 2, 0.006), pm(c, 0.45), 0, 0, 0));
  box.add(mesh(new THREE.BoxGeometry(pr.d + 0.003, pr.h * 0.3, pr.w + 0.003), pm(0xF5F5F0, 0.5), 0, pr.h * 0.08, 0));
  box.position.copy(pr.at); box.quaternion.setFromRotationMatrix(B);
  g.add(box);
}

// the whole character in a pose; opt: handY / handZ (pushing), seatY (sitting)
function buildChar(tipo, pose, opt = {}) {
  const M = pMeasures(tipo), P = POSE_FN[pose](M, opt), g = new THREE.Group();
  g.name = 'Personagem ' + PTIPOS[tipo].nome + ' · ' + PPOSES[pose];
  const G = M.g, H = M.H;
  // feet first: the pelvis height comes from the leg reach when it is not set by the pose
  const feet = {}, knees = {};
  for (const s of [1, -1]) feet[s] = P.feet(s);
  const px = P.pelvisX ?? -0.01 * H;
  let py = P.pelvisY;
  if (py === undefined) {
    py = M.hipY + 0.02 * H;
    for (const s of [1, -1]) {
      const f = feet[s]; if (f.air) continue;
      const dx = f.p.x - px, dz = f.p.z - s * M.hipW;
      py = Math.min(py, f.p.y + 0.02 * H + Math.sqrt(Math.max(0, (0.992 * M.Lleg) ** 2 - dx * dx - dz * dz)));
    }
  }
  const pel = pv(px, py, 0);
  const pitch = (P.pitch || 0) * D2R, roll = (P.roll || 0) * D2R, twist = (P.twist || 0) * D2R;
  const up = pv(Math.sin(pitch), Math.cos(pitch), 0).applyAxisAngle(pv(1, 0, 0), roll);
  const Fp = frame(pv(1, 0, 0), pv(Math.sin(pitch * 0.4), Math.cos(pitch * 0.4), 0));       // pelvis leans a little
  const Fc = frame(rotAxis(pv(1, 0, 0), up, twist), up);                                       // chest: lean + twist
  const Fa = frame(rotAxis(pv(1, 0, 0), up, twist * 0.5), pv(0, 1, 0).lerp(up, 0.6));
  // ---- legs ----
  for (const s of [1, -1]) {
    const hip = pel.clone().add(pv(0, -0.02 * H, s * M.hipW));
    const kneeHint = P.knee ? P.knee(s) : pv(1, 0, 0);
    const [kn, an] = ik(hip, feet[s].p, M.thigh, M.shin, kneeHint);
    knees[s] = kn;
    taper(g, hip, kn, 0.05 * H * G, 0.034 * H * G);
    taper(g, kn, an, 0.034 * H * G, 0.022 * H * G);
    jnt(g, kn, 0.036 * H * G); jnt(g, an, 0.024 * H * G);
    jnt(g, hip, 0.047 * H * G, bodyMat);
    buildFoot(g, an, M, (feet[s].toe || 0) * -1, feet[s].pitch || 0);
  }
  // ---- torso: pelvis, belly, chest ----
  ellip(g, pel.clone().addScaledVector(Fp.u, -0.008 * H), 0.068 * H * G, 0.062 * H, M.hipW + 0.042 * H * G, Fp.m);
  ellip(g, pel.clone().addScaledVector(Fa.u, M.torso * 0.4), (M.T.kid ? 0.07 : 0.058) * H * G, 0.1 * H, (M.T.coque ? 0.068 : 0.074) * H * G, Fa.m);
  const chestC = pel.clone().addScaledVector(Fc.u, M.torso * 0.74);
  ellip(g, chestC, 0.066 * H * G, 0.118 * H, M.shW * 1.12, Fc.m);
  if (M.T.coque) for (const s of [1, -1]) ellip(g, chestC.clone().addScaledVector(Fc.f, 0.045 * H).addScaledVector(Fc.u, -0.01 * H).addScaledVector(Fc.r, s * 0.04 * H), 0.032 * H, 0.034 * H, 0.036 * H, Fc.m);
  const C = pel.clone().addScaledVector(Fc.u, M.torso);
  // ---- head ----
  const hy = (P.head?.yaw || 0) * D2R, hp = (P.head?.pitch || 0) * D2R;
  let hf = rotAxis(Fc.f, Fc.u, hy), hr = new THREE.Vector3().crossVectors(hf, Fc.u).normalize();
  let hu = rotAxis(Fc.u, hr, hp); hf = rotAxis(hf, hr, hp);
  const Fh = frame(hf, hu);
  const neckB = C.clone().addScaledVector(Fc.u, -0.01 * H);
  const neckT = neckB.clone().addScaledVector(Fh.u, M.neck * 1.05);
  taper(g, neckB, neckT, 0.03 * H * G, 0.026 * H * G);
  const hc = neckT.clone().addScaledVector(Fh.u, M.headR * 0.9).addScaledVector(Fh.f, 0.01 * H);
  const hk = M.T.kid ? 0.9 : 0.8;
  ellip(g, hc, M.headR * hk, M.headR, M.headR * hk * 0.86, Fh.m);
  ellip(g, hc.clone().addScaledVector(Fh.f, M.headR * hk * 0.9).addScaledVector(Fh.u, -M.headR * 0.12), M.headR * 0.13, M.headR * 0.2, M.headR * 0.1, Fh.m, bodyMat, PG.sphLo);   // nose: shows where it looks
  if (M.T.coque) ellip(g, hc.clone().addScaledVector(Fh.f, -M.headR * 0.85).addScaledVector(Fh.u, M.headR * 0.3), M.headR * 0.36, M.headR * 0.34, M.headR * 0.4, Fh.m, jointMat, PG.sphLo);
  // ---- arms ----
  const J = { knee: knees };
  for (const s of [1, -1]) {
    const S = C.clone().addScaledVector(Fc.r, s * M.shW).addScaledVector(Fc.u, -0.012 * H);
    const hd = P.hands(s), tgt = hd.t(S, J);
    const [el, wr] = ik(S, tgt, M.ua, M.fa, hd.bend.clone().normalize());
    jnt(g, S, 0.04 * H * G, bodyMat);
    taper(g, S, el, 0.031 * H * G, 0.025 * H * G);
    taper(g, el, wr, 0.025 * H * G, 0.018 * H * G);
    jnt(g, el, 0.027 * H * G); jnt(g, wr, 0.019 * H * G);
    buildHand(g, wr, wr.clone().sub(el), hd.palm || pv(0, 0, -s), s, hd.shape, M, Fc.f);
  }
  if (P.prop) buildProp(g, P.prop, Fc.m, M);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.handX = P.handX;
  return g;
}

// ---- characters as scene objects ----
let pSeq = 0;
function persRigNew(k) {
  const rig = new THREE.Group(), pivot = new THREE.Group();
  rig.name = 'Personagem ' + k + ' (posição)';
  rig.position.set(TARGET.x, 0, 0); pivot.position.set(-TARGET.x, 0, 0);
  rig.add(pivot); scene.add(rig);
  rigs[k] = { rig, pivot, view: '34' };
}
// pushing: hands at the handle of the nearest cart on screen (its height and scale); sitting: on the base's top
function persOpt(p) {
  const o = {}, sc = rigs[p.k].rig.scale.x;
  if (p.pose === 'empurrando') {
    const c = nearestCart(p.k);
    if (c) { const h = MODELOS[c].hand; o.handY = h.y * rigs[c].rig.scale.x / sc; o.handZ = Math.abs(h.z) * rigs[c].rig.scale.x / sc; }
  }
  if (p.pose === 'sentado' && rigs.base && shownKeys().includes('base')) o.seatY = (BASE_DIM.h1 + BASE_DIM.h2) * rigs.base.rig.scale.x / sc;
  if (p.pose === 'sentado' && p.seatY) o.seatY = p.seatY / sc;            // on a chair of a ready scene (Merchan)
  return o;
}
function nearestCart(k) {
  const ks = shownKeys().filter(q => q === 'b2b' || q === 'cesta');
  if (!ks.length) return null;
  const me = rigs[k].rig.position;
  return ks.sort((a, b) => rigs[a].rig.position.distanceTo(me) - rigs[b].rig.position.distanceTo(me))[0];
}
function persBuild(p) {
  const pv0 = rigs[p.k].pivot;
  for (const o of [...pv0.children]) { pv0.remove(o); o.traverse(q => { if (q.isMesh && q.geometry !== PG.sph && q.geometry !== PG.sphLo && ![...pCyl.values()].includes(q.geometry) && !q.geometry.userData.shared) q.geometry.dispose(); }); }
  const ch = p.tipo === 'sacola' ? buildSacola(p.pose) : buildChar(p.tipo, p.pose, persOpt(p));
  ch.position.set(TARGET.x, 0, 0);
  pv0.add(ch); p.uid = ch.uuid.slice(0, 8); p.handX = ch.userData.handX;
}
// snap a pusher behind the handle of the nearest cart, a sitter onto the edge of the base (facing the camera)
function persSnapTo(p) {
  const rig = rigs[p.k].rig, keep = ctlKey;
  if (p.pose === 'empurrando') {
    const c = nearestCart(p.k); if (!c) return false;
    const cr = rigs[c].rig, h = MODELOS[c].hand, yaw = cr.rotation.y;
    const fwd = pv(Math.cos(yaw), 0, -Math.sin(yaw));
    const handle = cr.position.clone().addScaledVector(fwd, (h.x - TARGET.x) * cr.scale.x);   // handle in world (the pivot sits -TARGET.x inside the rig)
    selectCart(p.k);
    placeCart(handle.x - fwd.x * p.handX * rig.scale.x, handle.z - fwd.z * p.handX * rig.scale.x, yaw);
    selectCart(keep); return true;
  }
  if (p.pose === 'sentado' && shownKeys().includes('base')) {
    const br = rigs.base.rig;
    const d = pv(camera.position.x - br.position.x, 0, camera.position.z - br.position.z);
    if (d.lengthSq() < 1e-6) d.set(1, 0, 0);
    d.normalize();
    const r = BASE_DIM.r2 * br.scale.x * 0.92 - 0.02 * rig.scale.x * PTIPOS[p.tipo].H;
    selectCart(p.k);
    placeCart(br.position.x + d.x * r, br.position.z + d.z * r, Math.atan2(-d.z, d.x));
    selectCart(keep); return true;
  }
  return false;
}
// home spot of a character: a row centred on the camera (behind the carts / base when there are any)
function persHome(k) {
  const i = state.pers.findIndex(p => p.k === k), n = state.pers.length;
  const others = shownKeys().filter(q => !isPers(q)).length;
  if (!others) return [(i - (n - 1) / 2) * 0.9, 0];
  return [(i % 4 - 1.5) * 0.9, 1.6 + Math.floor(i / 4) * 1.2];          // a row behind the carts / base, inside the picture
}

// ---- controller bar of a character ----
const pBarsAnchor = document.getElementById('g-cart-base');
const optHTML = (o, sel) => Object.entries(o).map(([v, t]) => `<option value="${v}"${v === sel ? ' selected' : ''}>${typeof t === 'string' ? t : t.nome}</option>`).join('');
function persBar(p) {
  const bar = document.createElement('div');
  bar.className = 'bar cartctl perctl'; bar.id = 'g-cart-' + p.k; bar.dataset.k = p.k;
  bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Personagem ' + p.k.slice(1));
  bar.innerHTML = `<span class="label">Personagem ${p.k.slice(1)}</span>
      <select class="p-tipo" aria-label="Tipo do personagem">${optHTML(PTIPOS, p.tipo)}</select>
      <select class="p-pose" aria-label="Pose do personagem">${optHTML(PPOSES, p.pose)}</select>
      <button class="p-snap" title="Encaixa as mãos na alça do carrinho mais perto, ou senta na borda da base">Encaixar</button>
      <select class="c-ang" aria-label="Ângulo do personagem"><option value="">Ângulo…</option><option value="frente">Frontal</option><option value="34">3/4 direita</option><option value="34e">3/4 esquerda</option><option value="lado">Lateral direita</option><option value="ladoe">Lateral esquerda</option><option value="t34">3/4 traseira dir.</option><option value="t34e">3/4 traseira esq.</option><option value="tras">Costas</option></select>
      <label class="rng" data-n="prof">Profundidade <input type="range" min="-3" max="15" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="lat">Lateral <input type="range" min="-6" max="6" step="0.05" value="0"><output></output></label>
      <label class="rng" data-n="giro">Giro <input type="range" min="-180" max="180" step="1" value="0"><output></output></label>
      <label class="rng" data-n="escala" title="Duplo clique volta a 100% (altura real)">Escala <input type="range" min="25" max="300" step="1" value="100"><output></output></label>
      <button class="c-centro">Centralizar</button>
      <button class="p-del" title="Tirar este personagem da cena">Remover</button>`;
  ([...document.querySelectorAll('.perctl')].pop() || pBarsAnchor).after(bar);
  const tipo = bar.querySelector('.p-tipo'), pose = bar.querySelector('.p-pose'), snapB = bar.querySelector('.p-snap');
  const showSnap = () => { snapB.hidden = !(p.pose === 'empurrando' || p.pose === 'sentado'); };
  showSnap();
  tipo.addEventListener('change', () => { p.tipo = tipo.value; persBuild(p); persSnapTo(p); selectCart(p.k); updModeloUI(); syncCart(); });
  pose.addEventListener('change', () => { p.pose = pose.value; showSnap(); persBuild(p); persSnapTo(p); selectCart(p.k); updModeloUI(); syncCart(); });
  snapB.addEventListener('click', () => { persBuild(p); persSnapTo(p); syncCart(); });
  bar.querySelector('.p-del').addEventListener('click', e => { e.stopPropagation(); persDel(p.k); });
  const esc = bar.querySelector('label[data-n="escala"] input');
  esc.addEventListener('change', () => { if (p.pose === 'empurrando' || p.pose === 'sentado') persBuild(p); });   // hands / seat follow the new size
  if (p.tipo === 'sacola') sacBarExtra(p, bar);
  wireCtl(p.k);
  p.bar = bar;
}
function persAdd(tipo, pose = 'pe', at) {
  if (state.pers.length >= 12) { document.getElementById('s-note').textContent = 'Máximo de 12 personagens e sacolas.'; return null; }
  let n = 1; while (rigs['p' + n]) n++;
  const p = { k: 'p' + n, tipo, pose, seq: ++pSeq };
  persRigNew(p.k);
  state.pers.push(p);
  persBuild(p); persBar(p);
  selectCart(p.k);
  if (at) { rigs[p.k].rig.scale.setScalar(at[3]); placeCart(at[0], at[1], at[2]); rigs[p.k].view = at[4] || '34'; }
  else { resetCart(); faceCart('34'); }
  updModeloUI(); syncCart(); sunFollow();
  return p;
}
function persDel(k) {
  const i = state.pers.findIndex(p => p.k === k); if (i < 0) return;
  const p = state.pers[i];
  state.pers.splice(i, 1);
  scene.remove(rigs[k].rig); delete rigs[k];
  p.bar?.remove();
  if (state.modelo === 'pers' && !state.pers.length && !state.comBase) { /* nothing left: keep the empty scene */ }
  if (ctlKey === k) selectCart(shownKeys()[0] || 'b2b');
  updModeloUI(); syncCart(); sunFollow();
}
document.querySelectorAll('button[data-addp]').forEach(b => b.addEventListener('click', () => persAdd(b.dataset.addp)));
// "Só personagens": with no character yet, start with a man
document.querySelector('button[data-modelo="pers"]').addEventListener('click', () => {
  if (presetOn()) { applyLock(true); for (const p of state.pers) { selectCart(p.k); resetCart(); faceCart(rigs[p.k].view); } }   // reframe for standing people
  if (!state.pers.length) persAdd('homem');
});

// ---- history (historico.js) ----
function persSnap() {
  return state.pers.map(p => { const r = rigs[p.k].rig; return [p.k, p.tipo, p.pose, +r.position.x.toFixed(4), +r.position.z.toFixed(4), +r.rotation.y.toFixed(4), +r.scale.x.toFixed(4), rigs[p.k].view]; });
}
function persRestore(list) {
  const keep = ctlKey, want = new Set(list.map(a => a[0]));
  for (const p of [...state.pers]) if (!want.has(p.k)) persDel(p.k);
  for (const [k, tipo, pose, x, z, ry, s, v] of list) {
    let p = persRec(k);
    if (!p) {
      p = { k, tipo, pose, seq: ++pSeq };
      persRigNew(k); state.pers.push(p); persBuild(p); persBar(p);
    } else if (p.tipo !== tipo || p.pose !== pose) {
      p.tipo = tipo; p.pose = pose; persBuild(p);
      p.bar.querySelector('.p-tipo').value = tipo; p.bar.querySelector('.p-pose').value = pose;
      p.bar.querySelector('.p-snap').hidden = !(pose === 'empurrando' || pose === 'sentado');
      p.sacSync?.();
    }
    const r = rigs[k].rig; r.scale.setScalar(s); r.position.x = x; r.position.z = z; r.rotation.y = ry; rigs[k].view = v;
  }
  state.pers.sort((a, b) => +a.k.slice(1) - +b.k.slice(1));
  selectCart(rigs[keep] && shownKeys().includes(keep) ? keep : (shownKeys()[0] || 'b2b'));
  updModeloUI(); sunFollow();
}
