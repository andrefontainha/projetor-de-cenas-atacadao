// ---------- three more store façades, built here from boxes and ribbed panels plus the GLB's own logo ----------
// F "Fachada Filmes" (ref. -3ss): long ribbed band, logo lying down, white trapezoid behind it; the lower part (cut
//   off in the reference) follows the vertical ones: orange lintel, dark glass opening, orange walls.
// Q "Fachada média quadrada" (ref. fachada_vertical 2ss) and S "Fachada pequena" (ref. fachada_vertical 2ssss): tall
//   ribbed fascia wrapping the corner, the A with its stripes on top of the word, white ribbed field to its right.
// Frame = the GLB's (front plane z = 23.59, like the big store), so the logo clones keep their coordinates.
const FACH_Z = 23.59;
const FACH = {
  // Predefinição "Fachada Filmes" (rascunho do André, 11/12/2026): fachada de 16,5 × 7 m, faixa de 2,95 m no topo.
  // Câmera recalculada pelos pontos de fuga do rascunho: lente 24 mm, 19,6° de giro para a direita, 12,4° olhando para cima,
  // câmera quase no chão (0,16 m), a 19,7 m do plano e junto à ponta esquerda. cam/alvo no sistema local (x centrado na fachada).
  F: { nome: 'Fachada Filmes', W: 30, dx: -6.75, D: 14, topo: 7, alt: 2.95, lente: 24, txs: [1.444, 1.097], cam: [-15.6, 0.16, 19.7], alvo: [-8.58, 4.76, 0] },   // faixa longa; dx = logo recuado para a ponta esquerda
  Q: { nome: 'Fachada média quadrada', W: 18, D: 18, topo: 9.6, alt: 3.42, vertical: true, lente: 30, cam: [-11, 5, 9], alvo: [-4.5, 9.4, 0] },
  S: { nome: 'Fachada pequena', W: 12, D: 12, topo: 8.4, alt: 3.42, vertical: true, lente: 30, cam: [-7.5, 4.2, 7.2], alvo: [-2.7, 8.2, 0] },
};
const fachTxSet = {};            // k → (sx, sy): estica o texto do logo da Filmes (referência do André)
const fachLogo = [];             // the GLB's logo meshes (hidden while a façade of this file is shown)
const fachMatCache = {};
// ribbed sheet: trapezoid ribs along x, from y0 to y1, sticking out towards +z
function fachRibs(len, y0, y1, amp = 0.07, p = 0.32) {
  const P = [];
  for (let x = -len / 2; x < len / 2 - 1e-6; x += p) {
    const xs = [x, x + 0.18 * p, x + 0.82 * p, x + p].map(v => Math.min(v, len / 2)), zs = [0, amp, amp, 0];
    for (let k = 0; k < 3; k++) {
      const [a, b, za, zb] = [xs[k], xs[k + 1], zs[k], zs[k + 1]]; if (b - a < 1e-6) continue;
      P.push(a, y0, za, b, y0, zb, b, y1, zb, a, y0, za, b, y1, zb, a, y1, za);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
  return g;
}
// orange ribs painted white inside a trapezoid: x between xl0 + kl·(y − yb) and xr0 + kr·(y − yb), above yMin
function fachFaixaMat(id, lar, bra, o) {
  if (fachMatCache[id]) return fachMatCache[id];
  const m = lar.clone(); m.name = 'ATC_Faixa_' + id;
  const br = (bra?.color || new THREE.Color(0xf4f4f2)).clone();
  m.onBeforeCompile = sh => {
    sh.uniforms.uBr = { value: br };
    sh.uniforms.uA = { value: new THREE.Vector4(o.yb, o.xl0, o.xr0, o.yMin ?? -1e3) };
    sh.uniforms.uK = { value: new THREE.Vector2(o.kl || 0, o.kr || 0) };
    sh.vertexShader = 'varying vec3 vFb;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFb = position;');
    sh.fragmentShader = 'varying vec3 vFb;\nuniform vec3 uBr;\nuniform vec4 uA;\nuniform vec2 uK;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n  { float d = vFb.y - uA.x;\n    if (vFb.y > uA.w && vFb.x > uA.y + uK.x * d && vFb.x < uA.z + uK.y * d) diffuseColor.rgb = uBr; }');
  };
  m.customProgramCacheKey = () => 'atc-fx-' + id;
  return (fachMatCache[id] = m);
}
const fachBox = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; return m; };
// logo copy with a white backing (a slightly bigger copy behind each piece, like the sign's white edge)
function fachLogoCopia(meshes, bra, mg = 0.13, dz = 0.2) {
  const g = new THREE.Group();
  for (const src of meshes) {
    const m = new THREE.Mesh(src.geometry, src.material); g.add(m);
    const geo = src.geometry.clone(); geo.computeBoundingBox();
    const bb = geo.boundingBox, c = bb.getCenter(new THREE.Vector3()), z = bb.getSize(new THREE.Vector3());
    geo.translate(-c.x, -c.y, -c.z); geo.scale(1 + mg / Math.max(z.x, 0.05), 1 + mg / Math.max(z.y, 0.05), 1); geo.translate(c.x, c.y, c.z - dz);
    g.add(new THREE.Mesh(geo, bra));
  }
  return g;
}
const fachBB = g => new THREE.Box3().setFromObject(g);
function fachadasMontar(s) {
  const mats = {};
  s.traverse(o => { if (o.isMesh && !Array.isArray(o.material)) mats[o.material.name] = mats[o.material.name] || o.material; });
  const lar = mats.ATC_Laranja, bra = mats.ATC_Branco, vid = mats.ATC_Vidro, tel = mats.ATC_Telha || lar;
  if (!lar) return;
  s.traverse(o => {                                   // the shared logo: orange "Blue" + green pieces, in front of the façade
    if (!o.isMesh || Array.isArray(o.material) || !/^(Blue|Atacadão-veerde)/.test(o.material.name)) return;
    o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.min.z > 23.5) fachLogo.push(o);
  });
  const ehTexto = o => o.geometry.boundingBox.min.x > -2.7;
  for (const [k, F] of Object.entries(FACH)) {
    const g = new THREE.Group(); g.name = 'loja_' + k; g.visible = false;
    const { W, D, topo, alt } = F, base = topo - alt, Z = FACH_Z;
    // logo
    let fx;
    if (!F.vertical) {
      const A0 = fachLogoCopia(fachLogo.filter(o => !ehTexto(o)), bra), T0 = fachLogoCopia(fachLogo.filter(ehTexto), bra, 0.34, 0.4);
      const bt0 = fachBB(T0), L = new THREE.Group(); L.add(A0, T0);
      fachTxSet[k] = (sx, sy) => { T0.scale.set(sx, sy, 1); T0.position.set(bt0.min.x * (1 - sx), bt0.min.y * (1 - sy), 0); };
      fachTxSet[k](...(F.txs || [1, 1]));
      L.position.z = 0.32; L.position.y = topo - 13.15; L.position.x = F.dx || 0; g.add(L);   // o logo do GLB nasce com o topo a 13,15 m
      fx = { yb: base, xl0: -7.3 + (F.dx || 0), kl: 0, xr0: 7.2 + (F.dx || 0), kr: 0 };   // campo branco com bordas retas, folga em volta do logo
    } else {
      const A = fachLogoCopia(fachLogo.filter(o => !ehTexto(o)), bra), T = fachLogoCopia(fachLogo.filter(ehTexto), bra);
      const ba = fachBB(A), bt = fachBB(T), aw = ba.max.x - ba.min.x, st = aw * 0.98 / (bt.max.x - bt.min.x);
      A.position.set(-W / 2 + 0.55 - ba.min.x, topo - 1.93 - ba.min.y, 0.32);
      T.scale.set(st, st, 1);
      T.position.set(-W / 2 + 0.7 - bt.min.x * st, topo - 1.98 - bt.max.y * st, 0.32);
      g.add(A, T);
      const aR = -W / 2 + 0.55 + aw;
      fx = { yb: topo - 2.75, xl0: aR - 0.45, kl: 0.2, xr0: 1e3, kr: 0, yMin: topo - 2.75 };
    }
    // fascia: front ribs (with the white field) and returns on both sides
    const lint = F.vertical ? Math.min(0.7, base * 0.1) : 0.12;                      // Filmes: verga fina, a faixa desce até o vidro
    const fr = new THREE.Mesh(fachRibs(W, F.vertical ? base : base - 0.4 + lint - 0.0, topo), fachFaixaMat(k, lar, bra, fx)); fr.position.z = Z; g.add(fr);
    for (const sg of [-1, 1]) {
      const sd = new THREE.Mesh(fachRibs(D, base, topo), lar); sd.rotation.y = sg * Math.PI / 2; sd.position.set(sg * W / 2, 0, Z - D / 2); g.add(sd);
    }
    g.add(fachBox(W, 0.25, D, tel, 0, topo - 0.6, Z - D / 2));                         // roof behind the parapet
    // lower part, as in the vertical references: walls, orange lintel, dark glass opening
    const vao = F.vertical ? base - lint : base - 0.4;
    const vw = W - (F.vertical ? 2.4 : 3.2), hv = vao - 0.15, dI = Math.min(D - 2, 10), lado = (W - 0.1 - vw) / 2;
    // building: solid behind the shop floor; above and beside the shop floor only walls, so the interior shows through the glass
    g.add(fachBox(W - 0.1, base, D - dI - 0.1, lar, 0, base / 2, Z - dI - (D - dI) / 2 - 0.02));
    g.add(fachBox(W - 0.1, base - hv, dI, lar, 0, hv + (base - hv) / 2, Z - dI / 2 - 0.02));
    for (const sg of [-1, 1]) g.add(fachBox(lado, hv, dI, lar, sg * (vw / 2 + lado / 2), hv / 2, Z - dI / 2 - 0.02));
    g.add(fachBox(W + 0.06, lint, 0.35, lar, 0, (F.vertical ? base : vao) - lint / 2 + (F.vertical ? 0 : lint), Z + 0.1));
    g.add(lojaInterior({ z0: Z - 0.04, x0: -vw / 2, x1: vw / 2, h: hv, d: dI - 0.1, teto: hv - 0.02,
      portas: F.vertical ? [vw * 0.12] : [-vw / 4, vw / 4], entradaY: hv - 0.55, zEntrada: Z + 0.32,
      luzes: [-vw / 4, vw / 4].map(x => [x, Math.min(hv, 7), Z + 4]) }));
    g.add(fachBox(vw, vao - 0.15, 0.06, vid, 0, (vao - 0.15) / 2, Z + 0.02));
    if (!F.vertical) for (let x = -vw / 2 + 3.5; x < vw / 2 - 2; x += 5.5) g.add(fachBox(0.8, vao, 0.8, lar, x, vao / 2, Z + 0.6));   // pillars in front of the long glass
    g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    s.add(g);
    lojaVar[k] = g;
    const b = fachBB(g); const z = b.getSize(new THREE.Vector3()); loja.dim[k] = [z.x, z.y, z.z];
  }
}
// how much further the camera must stand, for the crop W/H, to show what a 16:9 frame of the same lens shows
// (lens on the long side, like lens.js / grid.js: tan(half vertical) = 18 / (mm · max(a, 1)))
function fitK16x9(a) { const m = Math.max(a, 1); return Math.max(m / a, 0.5625 * m); }
// the camera stays "on the reference" until the user moves it: a new proportion then re-frames it
var fachNaRef = false;
controls.addEventListener('start', () => { fachNaRef = false; });
var fachOv = null;
function fachReframe() { if (fachNaRef && state.comLoja && FACH[loja.tam] && !grid.locked) fachAngulo(fachOv); }
// camera exactly as in each reference image (local frame → world), lens included
function fachAngulo(ov) {
  fachOv = ov || null;                                  // ov: cena pronta com câmera própria (cam, alvo, lente)
  const F = ov || FACH[loja.tam]; if (!FACH[loja.tam] || !lojaVar[loja.tam] || camLockNote()) return;
  if (grid.locked) setLock(false);
  tween = null;
  const s = lojaVar[loja.tam].parent; s.updateWorldMatrix(true, false);
  const p = s.localToWorld(new THREE.Vector3(F.cam[0], F.cam[1], FACH_Z + F.cam[2]));
  const t = s.localToWorld(new THREE.Vector3(F.alvo[0], F.alvo[1], FACH_Z + F.alvo[2]));
  window.lumiAcoes?.escolher_lente?.({ mm: F.lente });
  const k = ov ? (ov.k || 1) : fitK16x9(stage.clientWidth / Math.max(1, stage.clientHeight));   // cena pronta: distância própria (k)      // other proportions: same view, stepped back
  p.sub(t).multiplyScalar(k).add(t);
  controls.maxDistance = Math.max(controls.maxDistance, p.distanceTo(t) + 20);
  camera.position.copy(p); controls.target.copy(t); camera.lookAt(t); controls.update();
  fachNaRef = true;
}
// depuração: caixas (no quadro local da fachada, o mesmo das câmeras) de cada peça do logo
window.__fachTx = (k, sx, sy) => fachTxSet[k] && fachTxSet[k](sx, sy);
window.__fachDbg = function (k) {
  const g = lojaVar[k]; if (!g) return null; const s = g.parent; s.updateWorldMatrix(true, true); const out = [];
  g.traverse(o => { if (!o.isMesh || !o.material || /Branco|Laranja_Telha/.test(o.material.name || '') && false) return;
    const b = new THREE.Box3().setFromObject(o), a = s.worldToLocal(b.min.clone()), c = s.worldToLocal(b.max.clone());
    if (c.x - a.x > 0.05 && c.x - a.x < 40 && a.y > 3) out.push([o.name, o.material.name, [a.x, a.y, a.z - FACH_Z].map(v => +v.toFixed(2)), [c.x, c.y, c.z - FACH_Z].map(v => +v.toFixed(2))]); });
  return out;
};
