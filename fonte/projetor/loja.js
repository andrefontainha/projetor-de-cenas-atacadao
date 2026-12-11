// ---------- loja Atacadão: the store façade in three widths (from Loja_3D_Atacadao.html), an object like the boat ----------
// One GLB holds loja_G (58 m, 10 pillars), loja_M (46 m, 8) and loja_P (34 m, 6) plus one shared sign.
// "+ Loja Atacadão" puts it behind the objects at real size; its bar has the width menu and the usual controls.
// Local frame like the others: the shop front looks along +X (the GLB's +Z), centred, standing on the floor.
const LOJAS = { G: 'Grande · 58 m · 10 pilares', M: 'Média · 46 m · 8 pilares', P: 'Pequena · 34 m · 6 pilares', F: 'Fachada Filmes', Q: 'Fachada média quadrada', S: 'Fachada pequena' };   // F/Q/S: fachadas.js
const loja = { tam: 'G', dim: {} };
const LOJA_REC = {          // material recipes of the original page (clearcoat / specular from Blender darken in three.js)
  'ATC_Laranja':  { metal: 0.04, rough: 0.38, cc: 0.08, ccr: 0.32, env: 0.80 },
  'ATC_Branco':   { metal: 0.04, rough: 0.40, cc: 0.10, ccr: 0.34, env: 0.92 },
  'ATC_Telha':    { metal: 0.42, rough: 0.30, cc: 0.18, ccr: 0.34, env: 1.25 },
  'ATC_Parede':   { metal: 0.00, rough: 0.60, cc: 0.08, ccr: 0.50, env: 0.90 },
  'ATC_Soffit':   { metal: 0.00, rough: 0.78, env: 0.70 },
  'ATC_Caixilho': { metal: 0.88, rough: 0.28, env: 1.35 },
  'ATC_Concreto': { metal: 0.00, rough: 0.93, env: 0.55 },
  'ATC_Amarelo':  { metal: 0.05, rough: 0.46, cc: 0.25, ccr: 0.30, env: 0.90 },
  'ATC_Preto':    { metal: 0.05, rough: 0.46, cc: 0.25, ccr: 0.30, env: 0.90 },
  'ATC_Vidro':    { cor: 0x5f7f88, metal: 0.00, rough: 0.04, cc: 0.60, ccr: 0.02, env: 0.90, opac: 0.16 },   // see-through: the interior shows
  'ATC_Luz':      { metal: 0.00, rough: 0.50, env: 0.30, emissivo: 0xfff4de, forca: 1.5 },
  'Blue':         { cor: 0xff671f, metal: 0.04, rough: 0.28, cc: 0.30, ccr: 0.10, env: 0.85 },
  'VERDE':        { cor: 0x009a44, metal: 0.04, rough: 0.30, cc: 0.30, ccr: 0.10, env: 0.85 },
};
const lojaMatCache = new Map();
function lojaMat(m) {
  if (!m) return m;
  if (lojaMatCache.has(m)) return lojaMatCache.get(m);
  const r = LOJA_REC[(m.name || '').startsWith('Atacadão-veerde') ? 'VERDE' : m.name];
  if (!r) { lojaMatCache.set(m, m); return m; }
  const n = new THREE.MeshPhysicalMaterial({
    color: r.cor !== undefined ? new THREE.Color(r.cor) : m.color.clone(),
    metalness: r.metal, roughness: r.rough, clearcoat: r.cc || 0, clearcoatRoughness: r.ccr ?? 0.2, envMapIntensity: r.env ?? 1,
  });
  n.name = m.name;
  if (r.opac !== undefined) { n.transparent = true; n.opacity = r.opac; n.depthWrite = false; }
  if (r.emissivo) { n.emissive = new THREE.Color(r.emissivo); n.emissiveIntensity = r.forca || 1; n.toneMapped = false; }
  lojaMatCache.set(m, n);
  return n;
}
// Front fascia: in the real stores the white panel behind the logo is a full-height slice of the orange band with both
// edges leaning like the italic logo (a parallelogram), not a strip that stops above an orange line. Both primitives of
// testeira_frente share one material that paints white inside that parallelogram (GLB units, front face z ≈ 23.59).
const FAIXA = { y0: 11.65, xl: -7.74, xr: 7.63, incl: 0.25 };   // centre height, left/right edge at that height, dx per dy
let faixaMat = null;
function faixaMaterial(laranja, branco) {
  if (faixaMat) return faixaMat;
  const m = laranja.clone(); m.name = 'ATC_Faixa';
  const br = (branco?.color || new THREE.Color(0xf4f4f2)).clone();
  m.onBeforeCompile = sh => {
    sh.uniforms.uBranco = { value: br };
    sh.uniforms.uFaixa = { value: new THREE.Vector4(FAIXA.y0, FAIXA.xl, FAIXA.xr, FAIXA.incl) };
    sh.vertexShader = 'varying vec3 vFa;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFa = position;');
    sh.fragmentShader = 'varying vec3 vFa;\nuniform vec3 uBranco;\nuniform vec4 uFaixa;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n  { float d = (vFa.y - uFaixa.x) * uFaixa.w;\n    if (vFa.z > 23.4 && vFa.x > uFaixa.y + d && vFa.x < uFaixa.z + d) diffuseColor.rgb = uBranco; }');
  };
  m.customProgramCacheKey = () => 'atc-faixa';
  return (faixaMat = m);
}
const lojaRoot = new THREE.Group();            // turned so the shop front looks along +X
lojaRoot.name = 'Loja Atacadão';
lojaRoot.rotation.y = Math.PI / 2;
lojaRoot.position.set(TARGET.x, 0, 0);
lojaRoot.visible = false;                      // until "+ Loja Atacadão"
rigs.loja.pivot.add(lojaRoot);
extras.loja = lojaRoot;
const lojaVar = {}; let lojaSign = null;
{
  const bin = atob(LOJA_GLB); const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  loader.parse(u8.buffer, '', g => {
    const s = g.scene;
    s.traverse(o => {
      if (!o.isMesh) return;
      o.material = Array.isArray(o.material) ? o.material.map(lojaMat) : lojaMat(o.material);
      o.castShadow = false;                  // a 58 m façade would stretch the sun's shadow box and blur the small objects
      o.receiveShadow = true;
    });
    // the front fascia (orange + white primitives of every width) gets the parallelogram material
    let lar = null, bra = null;
    s.traverse(o => { if (o.isMesh && !Array.isArray(o.material)) { if (o.material.name === 'ATC_Laranja') lar = lar || o.material; if (o.material.name === 'ATC_Branco') bra = bra || o.material; } });
    if (lar) s.traverse(o => {
      if (!o.isMesh || Array.isArray(o.material) || !/^ATC_(Laranja|Branco)$/.test(o.material.name)) return;
      o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox;
      if (bb.max.z > 23.5 && bb.max.z < 23.7 && bb.min.y > 10 && bb.max.y < 13.3) o.material = faixaMaterial(lar, bra);
    });
    s.traverse(o => {
      const m = /^loja_([GMP])$/.exec(o.name || '');
      if (m) lojaVar[m[1]] = o;
      else if (/^Asset[ _]1/.test(o.name || '') && o.isMesh) lojaSign = o;
    });
    // centre on the floor: x / z centre of the largest width, its lowest point on y = 0
    const bb = new THREE.Box3().setFromObject(s);
    s.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    lojaRoot.add(s);
    fachadasMontar(s);
    for (const t of ['G', 'M', 'P']) {                 // shop floor seen through the glass (interior.js)
      const v = lojaVar[t]; if (!v) continue;
      let vx = null; const portas = [];
      v.traverse(o => {
        if (!o.isMesh) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox;
        if (/^vidro/.test(o.name)) vx = b;
        if (/^porta_v/.test(o.name)) portas.push((b.min.x + b.max.x) / 2);
      });
      if (!vx) continue;
      const luzes = [0, 1, 2, 3].map(i => [vx.min.x + (vx.max.x - vx.min.x) * (i + 0.5) / 4, 8.8, 7]);   // under the canopy
      v.add(lojaInterior({ z0: -0.25, x0: vx.min.x, x1: vx.max.x, h: vx.max.y, d: 14, teto: 7.6, portas, entradaY: 7.25, zEntrada: 0.45, luzes }));
    }
    for (const t of Object.keys(LOJAS)) {
      if (!lojaVar[t] || FACH[t]) continue;
      const b = new THREE.Box3().expandByObject(lojaVar[t]); if (lojaSign) b.expandByObject(lojaSign);
      const z = b.getSize(new THREE.Vector3()); loja.dim[t] = [z.x, z.y, z.z];
    }
    setLojaTam(loja.tam);
    thKey = '';
  }, e => { console.error(e); });
}
function setLojaTam(t) {
  if (!LOJAS[t]) return;
  loja.tam = t;
  for (const [k, o] of Object.entries(lojaVar)) o.visible = k === t;
  for (const m of fachLogo) m.visible = !FACH[t];                // the shared horizontal sign belongs to G/M/P
  const ref = document.getElementById('lj-ref'); if (ref) ref.hidden = !FACH[t];
  if (FACH[t] && state.comLoja) setTimeout(fachAngulo, 0);      // a façade comes in the angle of its reference image
  const sel = document.getElementById('lj-tam'); if (sel && sel.value !== t) sel.value = t;
  updModeloUI(); lojaBtns(); thKey = '';
}
function lojaBtns() { document.querySelectorAll('button[data-loja]').forEach(b => press(b, !!state.comLoja && b.dataset.loja === loja.tam)); }
// size buttons in the Modelo bar: turn the store on with that width (click the lit one again to take it away)
document.querySelectorAll('button[data-loja]').forEach(b => b.addEventListener('click', () => {
  const t = b.dataset.loja;
  if (state.comLoja && loja.tam === t) { setComLoja(false); return; }
  setLojaTam(t);
  if (!state.comLoja) setComLoja(true);
  lojaBtns();
}));
const lojaDepth = () => (loja.dim[loja.tam] || [58, 16, 24])[2];
// "+ Loja Atacadão": the store stands behind what is on screen, its front ~6 m behind the objects
function setComLoja(on) {
  state.comLoja = on;
  applyVis(); updModeloUI();
  controls.maxDistance = on ? 220 : 30;
  camera.far = on ? 800 : 50; camera.near = on ? 0.08 : 0.05; camera.updateProjectionMatrix();   // the façade is far: see all of it
  if (on) { selectCart('loja'); resetCart(); faceCart('frente'); setTimeout(lojaEnquadrar, 0); }
  else {
    if (!shownKeys().includes(ctlKey)) selectCart(shownKeys()[0] || 'b2b');
    // the camera was framing the far façade: bring it back to the objects, same angle, within the new far plane
    const d = camera.position.distanceTo(controls.target);
    if (d > 12 || controls.target.distanceTo(TARGET) > 6) {
      const dir = camera.position.clone().sub(controls.target).normalize();
      controls.target.copy(TARGET);
      camera.position.copy(TARGET).addScaledVector(dir, Math.min(d, 6));
      if (camera.position.y < 0.3) camera.position.y = 0.3;
      controls.update();
    }
  }
  selectCart(ctlKey); sunFollow(); syncCart(); lojaBtns();
  if (on) { const bar = document.getElementById('g-cart-loja'); bar.classList.remove('fold'); bar.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
}
document.getElementById('m-loja').addEventListener('click', () => setComLoja(!state.comLoja));
document.getElementById('lj-tam').addEventListener('change', e => setLojaTam(e.target.value));
const lojaSnap = () => [state.comLoja ? 1 : 0, loja.tam];
function lojaRestore(a) {
  if (!a) return;
  if (!!a[0] !== !!state.comLoja) setComLoja(!!a[0]);
  if (a[1] !== loja.tam) setLojaTam(a[1]);
}
// "Enquadrar loja": camera in front of the store, the whole façade in the picture, the objects in the foreground
// centre of the store in the world (the "Loja Atacadão" grid preset aims here)
function lojaCentro() { const r = rigs.loja.rig, H = (loja.dim[loja.tam] || [58, 16, 24])[1] * r.scale.x; return r.position.clone().setY(H * 0.4); }
function lojaEnquadrar() {
  if (!state.comLoja || camLockNote()) return;
  if (FACH[loja.tam]) { fachAngulo(); return; }
  if (grid.locked) setLock(false);
  tween = null;
  const r = rigs.loja.rig, sc = r.scale.x, [W, H, D] = (loja.dim[loja.tam] || [58, 16, 24]).map(v => v * sc);
  const fr = new THREE.Vector3(Math.cos(r.rotation.y), 0, -Math.sin(r.rotation.y));   // the shop front's direction
  const c = r.position.clone().setY(H * 0.42);
  camera.updateProjectionMatrix();
  const vf = camera.fov * D2R / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  const dist = Math.max(W / 2 / Math.tan(hf), H / 2 / Math.tan(vf)) * 1.08 + D / 2;
  camera.position.copy(c).addScaledVector(fr, dist).setY(Math.max(1.6, H * 0.3));
  controls.target.copy(c);
  camera.lookAt(c); controls.update();
}
document.getElementById('lj-ver').addEventListener('click', lojaEnquadrar);
document.getElementById('lj-ref').addEventListener('click', fachAngulo);
// nudge buttons: hold to move the store in small steps (the 58 m range makes the sliders jumpy); speed grows while held
{
  const STEP = { lat: 0.25, prof: 0.25, giro: 1 };
  let hold = null;
  const nudge = (n, sg, mult) => {
    const inp = cIn('loja', n);
    let v = +inp.value + sg * STEP[n] * mult;
    if (n === 'giro') v = ((v + 180) % 360 + 360) % 360 - 180;
    inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const bar = document.getElementById('g-cart-loja');
  bar.addEventListener('pointerdown', e => {
    const b = e.target.closest('button[data-lj]'); if (!b) return;
    e.preventDefault(); b.setPointerCapture(e.pointerId);
    selectCart('loja');
    const [n, sg] = b.dataset.lj.split(':'); const t0 = performance.now();
    nudge(n, +sg, 1);
    clearInterval(hold);
    hold = setInterval(() => nudge(n, +sg, Math.min(8, 1 + (performance.now() - t0) / 400)), 50);
  });
  const stop = () => { if (hold) { clearInterval(hold); hold = null; cIn('loja', 'prof').dispatchEvent(new Event('change')); } };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) bar.addEventListener(ev, stop);
  bar.querySelector('.lj-drag').addEventListener('click', () => { selectCart('loja'); setCamLock(!grid.camLock); });
}
